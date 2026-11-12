import {
  CONTINUE_KEY,
  CONTINUE_LABEL,
  EngineError,
  type ChoiceView,
  type Condition,
  type Effects,
  type MissionGraph,
  type RunContext,
  type RunState,
  type SceneDef,
  type SceneView,
} from "./types";

export const DEFAULT_CONTEXT: RunContext = { checkedIn: false, completedMissions: 0, triumphs: 0 };

export function meets(cond: Condition | undefined, s: RunState, ctx: RunContext): boolean {
  if (!cond) return true;
  if (cond.flags && !cond.flags.every((f) => s.flags.includes(f))) return false;
  if (cond.notFlags && cond.notFlags.some((f) => s.flags.includes(f))) return false;
  if (cond.evidence && !cond.evidence.every((e) => s.evidence.includes(e))) return false;
  if (cond.notEvidence && cond.notEvidence.some((e) => s.evidence.includes(e))) return false;
  if (cond.minTrust) {
    for (const [id, min] of Object.entries(cond.minTrust)) if ((s.trust[id] ?? 0) < min) return false;
  }
  if (cond.maxTrust) {
    for (const [id, max] of Object.entries(cond.maxTrust)) if ((s.trust[id] ?? 0) > max) return false;
  }
  if (cond.minScore !== undefined && s.score < cond.minScore) return false;
  if (cond.checkedIn !== undefined && ctx.checkedIn !== cond.checkedIn) return false;
  if (cond.minCompleted !== undefined && ctx.completedMissions < cond.minCompleted) return false;
  if (cond.minTriumphs !== undefined && ctx.triumphs < cond.minTriumphs) return false;
  return true;
}

/** Returns a new state with effects applied, plus the evidence newly gained. */
export function applyEffects(s: RunState, fx: Effects | undefined): { state: RunState; gained: string[] } {
  if (!fx) return { state: s, gained: [] };
  const flags = new Set(s.flags);
  fx.setFlags?.forEach((f) => flags.add(f));
  fx.clearFlags?.forEach((f) => flags.delete(f));
  const gained = (fx.grantEvidence ?? []).filter((e) => !s.evidence.includes(e));
  const trust = { ...s.trust };
  for (const [id, delta] of Object.entries(fx.trust ?? {})) trust[id] = (trust[id] ?? 0) + delta;
  return {
    state: {
      ...s,
      flags: [...flags].sort(),
      evidence: [...s.evidence, ...gained],
      trust,
      score: s.score + (fx.score ?? 0),
    },
    gained,
  };
}

function sceneOf(g: MissionGraph, key: string): SceneDef {
  const scene = g.scenes[key];
  if (!scene) throw new EngineError("unknown_scene", `Scene "${key}" does not exist in mission "${g.id}"`);
  return scene;
}

function enter(g: MissionGraph, s: RunState, key: string): { state: RunState; gained: string[] } {
  const scene = sceneOf(g, key);
  const moved: RunState = {
    ...s,
    scene: key,
    visited: s.visited.includes(key) ? s.visited : [...s.visited, key],
  };
  const { state, gained } = applyEffects(moved, scene.onEnter);
  if (scene.kind === "ending" && scene.ending) return { state: { ...state, endingKey: scene.ending.key }, gained };
  return { state, gained };
}

/** Starts a run. `carried` is evidence the player already holds (e.g. a field note from a check-in). */
export function startRun(g: MissionGraph, carried: string[] = []): { state: RunState; gained: string[] } {
  const initial: RunState = {
    scene: g.startScene,
    flags: [],
    evidence: carried.filter((e) => g.evidenceIds.includes(e)),
    trust: {},
    score: 0,
    visited: [],
    path: [],
  };
  return enter(g, initial, g.startScene);
}

export function viewScene(g: MissionGraph, s: RunState, ctx: RunContext): SceneView {
  const scene = sceneOf(g, s.scene);
  const variant = scene.variants?.find((v) => meets(v.requires, s, ctx));
  let choices: ChoiceView[] = [];
  if (scene.kind !== "ending") {
    if (scene.choices?.length) {
      choices = scene.choices.map((c) => {
        const locked = !meets(c.requires, s, ctx);
        return { key: c.key, label: c.label, locked, lockedHint: locked ? c.lockedHint : undefined };
      });
    } else if (scene.routes?.length) {
      choices = [{ key: CONTINUE_KEY, label: CONTINUE_LABEL, locked: false }];
    }
  }
  return {
    key: scene.key,
    kind: scene.kind,
    title: scene.title,
    body: variant?.body ?? scene.body,
    characterId: scene.characterId,
    choices,
    ending: scene.ending,
  };
}

export function choose(
  g: MissionGraph,
  s: RunState,
  choiceKey: string,
  ctx: RunContext,
): { state: RunState; gained: string[]; ended: boolean } {
  const scene = sceneOf(g, s.scene);
  if (scene.kind === "ending" || s.endingKey) throw new EngineError("run_ended");

  let afterChoice = s;
  let gained: string[] = [];
  let next: string;

  if (scene.choices?.length) {
    const choice = scene.choices.find((c) => c.key === choiceKey);
    if (!choice) throw new EngineError("unknown_choice", `Choice "${choiceKey}" is not offered in scene "${scene.key}"`);
    if (!meets(choice.requires, s, ctx)) throw new EngineError("choice_locked");
    const applied = applyEffects(s, choice.effects);
    afterChoice = applied.state;
    gained = applied.gained;
    next = choice.next;
  } else {
    if (choiceKey !== CONTINUE_KEY) throw new EngineError("unknown_choice");
    const route = scene.routes?.find((r) => meets(r.requires, s, ctx));
    if (!route) throw new EngineError("no_route", `No route matches in scene "${scene.key}"`);
    next = route.next;
  }

  const withPath: RunState = { ...afterChoice, path: [...afterChoice.path, { scene: scene.key, choice: choiceKey }] };
  const entered = enter(g, withPath, next);
  return {
    state: entered.state,
    gained: [...gained, ...entered.gained],
    ended: entered.state.endingKey !== undefined,
  };
}

/** Adds evidence acquired outside the scene flow (e.g. an on-site field note) to an active run. */
export function grantExternalEvidence(g: MissionGraph, s: RunState, evidenceId: string): RunState {
  if (!g.evidenceIds.includes(evidenceId) || s.evidence.includes(evidenceId)) return s;
  return { ...s, evidence: [...s.evidence, evidenceId] };
}
