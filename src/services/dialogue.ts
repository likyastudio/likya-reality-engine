import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { generateReply } from "@/ai";
import { getDb } from "@/db/client";
import { characters, dialogueMessages, playerEvidence, playerMissions } from "@/db/schema";
import type { Locale } from "@/engine/types";
import { newId, type User } from "@/lib/auth";
import { HttpError } from "@/lib/http";
import { recordEvent } from "./analytics";
import { loadMission } from "./missions";

const KEEP_PER_MISSION = 60;

export interface DialogueLine {
  id: string;
  characterId: string;
  speaker: "player" | "character";
  body: string;
  createdAt: number;
}

export async function getDialogue(user: User, missionId: string): Promise<DialogueLine[]> {
  const rows = await getDb()
    .select()
    .from(dialogueMessages)
    .where(and(eq(dialogueMessages.userId, user.id), eq(dialogueMessages.missionId, missionId)))
    .orderBy(desc(dialogueMessages.createdAt))
    .limit(30);
  return rows.reverse().map((r) => ({ id: r.id, characterId: r.characterId, speaker: r.speaker, body: r.body, createdAt: r.createdAt }));
}

export async function clearDialogue(user: User): Promise<void> {
  await getDb().delete(dialogueMessages).where(eq(dialogueMessages.userId, user.id));
}

/**
 * Lets the player talk to the character of the current scene. The reply is built
 * only from canonical state (scene, held clues, unlocked topics) and never changes it.
 */
export async function askCharacter(
  user: User,
  missionId: string,
  message: string,
  locale: Locale,
): Promise<{ reply: DialogueLine; provider: string }> {
  const loaded = await loadMission(missionId);
  if (!loaded || loaded.mission.status !== "published") throw new HttpError(404, "mission_not_found", "Mission not found.");
  const db = getDb();
  const [run] = await db
    .select()
    .from(playerMissions)
    .where(and(eq(playerMissions.userId, user.id), eq(playerMissions.missionId, missionId), inArray(playerMissions.status, ["active", "completed"])))
    .orderBy(desc(playerMissions.attempt))
    .limit(1);
  if (!run) throw new HttpError(409, "no_active_run", "Start the mission first.");

  const scene = loaded.graph.scenes[run.state.scene];
  if (!scene) throw new HttpError(409, "run_outdated", "This mission was updated. Please restart it.");
  const characterId = scene.characterId ?? loaded.mission.characterIds[0];
  if (!characterId) throw new HttpError(409, "no_character", "There is no one to talk to here.");
  const [character] = await db.select().from(characters).where(eq(characters.id, characterId)).limit(1);
  if (!character) throw new HttpError(409, "no_character", "There is no one to talk to here.");

  // Topics can depend on clues from earlier missions, so use everything in the journal plus this run.
  const journal = await db.select({ id: playerEvidence.evidenceId }).from(playerEvidence).where(eq(playerEvidence.userId, user.id));
  const heldIds = new Set([...journal.map((j) => j.id), ...run.state.evidence]);
  const inRun = new Set(run.state.evidence);

  const history = await db
    .select()
    .from(dialogueMessages)
    .where(and(eq(dialogueMessages.userId, user.id), eq(dialogueMessages.missionId, missionId), eq(dialogueMessages.characterId, characterId)))
    .orderBy(desc(dialogueMessages.createdAt))
    .limit(6);

  const result = await generateReply({
    locale,
    character: {
      id: character.id,
      name: character.name,
      persona: character.persona,
      voice: character.voice,
      boundaries: character.boundaries,
      topics: character.topics,
      deflections: character.deflections,
    },
    mission: { id: loaded.mission.id, title: loaded.mission.title, premise: loaded.mission.premise },
    scene: { title: scene.title, body: scene.body, hint: scene.kind === "ending" ? undefined : scene.hint },
    heldEvidence: [
      ...loaded.evidenceRows.filter((e) => inRun.has(e.id)).map((e) => ({ id: e.id, name: e.name, description: e.description })),
      // Earlier-mission clues are passed by id only; they unlock topics but add no text to the prompt.
      ...[...heldIds].filter((id) => !inRun.has(id)).map((id) => ({ id, name: { tr: "", en: "" }, description: { tr: "", en: "" } })),
    ].filter((e, _i, all) => e.name.tr !== "" || !all.some((o) => o.id === e.id && o.name.tr !== "")),
    history: history.reverse().map((h) => ({ speaker: h.speaker, body: h.body })),
    message,
  });

  const now = Date.now();
  const reply: DialogueLine = { id: newId(), characterId, speaker: "character", body: result.text, createdAt: now + 1 };
  await db.insert(dialogueMessages).values([
    { id: newId(), userId: user.id, missionId, characterId, speaker: "player", body: message, provider: null, createdAt: now },
    { id: reply.id, userId: user.id, missionId, characterId, speaker: "character", body: reply.body, provider: result.provider, createdAt: reply.createdAt },
  ]);

  // Keep only the most recent lines per mission: less stored, nothing lost for play.
  const all = await db
    .select({ id: dialogueMessages.id })
    .from(dialogueMessages)
    .where(and(eq(dialogueMessages.userId, user.id), eq(dialogueMessages.missionId, missionId)))
    .orderBy(asc(dialogueMessages.createdAt));
  if (all.length > KEEP_PER_MISSION) {
    await db.delete(dialogueMessages).where(inArray(dialogueMessages.id, all.slice(0, all.length - KEEP_PER_MISSION).map((r) => r.id)));
  }

  await recordEvent(user, "dialogue", { missionId });
  return { reply, provider: result.provider };
}
