import { choose, startRun, viewScene } from "./engine";
import type { Condition, Effects, MissionGraph, RunContext, RunState } from "./types";

export interface GraphReport {
  ok: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    scenes: number;
    decisionPoints: number;
    evidence: number;
    endings: string[];
    reachableEndings: string[];
    statesExplored: number;
  };
}

function evidenceIn(fx?: Effects): string[] {
  return fx?.grantEvidence ?? [];
}
function evidenceInCond(c?: Condition): string[] {
  return [...(c?.evidence ?? []), ...(c?.notEvidence ?? [])];
}

/** Contexts used for exhaustive exploration: with and without a check-in, with and without history. */
const EXPLORE_CONTEXTS: RunContext[] = [
  { checkedIn: false, completedMissions: 0, triumphs: 0 },
  { checkedIn: true, completedMissions: 0, triumphs: 0 },
  { checkedIn: false, completedMissions: 99, triumphs: 99 },
  { checkedIn: true, completedMissions: 99, triumphs: 99 },
];

function stateKey(s: RunState): string {
  const trust = Object.entries(s.trust).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify([s.scene, s.flags, [...s.evidence].sort(), trust, s.score]);
}

/**
 * Structural validation plus an exhaustive walk of every playable path.
 * Guarantees: no dangling links, no dead ends, every scene and ending reachable,
 * and every reachable state can still make progress.
 */
export function validateGraph(
  g: MissionGraph,
  opts: { minEvidence?: number; minDecisions?: number; maxStates?: number; fieldEvidenceId?: string | null } = {},
): GraphReport {
  const { minEvidence = 5, minDecisions = 3, maxStates = 50_000 } = opts;
  const errors: string[] = [];
  const warnings: string[] = [];
  const scenes = Object.values(g.scenes);
  const known = new Set(g.evidenceIds);

  if (!g.scenes[g.startScene]) errors.push(`Start scene "${g.startScene}" does not exist.`);

  const endings: string[] = [];
  let decisionPoints = 0;
  const granted = new Set<string>();

  for (const scene of scenes) {
    const refs = [...evidenceIn(scene.onEnter)];
    evidenceIn(scene.onEnter).forEach((e) => granted.add(e));
    if (scene.kind === "ending") {
      if (!scene.ending) errors.push(`Ending scene "${scene.key}" has no ending definition.`);
      else endings.push(scene.ending.key);
      if (scene.choices?.length || scene.routes?.length) errors.push(`Ending scene "${scene.key}" must not have exits.`);
    } else {
      const hasChoices = !!scene.choices?.length;
      const hasRoutes = !!scene.routes?.length;
      if (!hasChoices && !hasRoutes) errors.push(`Scene "${scene.key}" is a dead end (no choices or routes).`);
      if (hasChoices && hasRoutes) errors.push(`Scene "${scene.key}" has both choices and routes; use one.`);
      if ((scene.choices?.length ?? 0) >= 2) decisionPoints++;
      const keys = new Set<string>();
      for (const c of scene.choices ?? []) {
        if (keys.has(c.key)) errors.push(`Scene "${scene.key}" has duplicate choice key "${c.key}".`);
        keys.add(c.key);
        if (!g.scenes[c.next]) errors.push(`Choice "${scene.key}.${c.key}" points to missing scene "${c.next}".`);
        refs.push(...evidenceIn(c.effects), ...evidenceInCond(c.requires));
        evidenceIn(c.effects).forEach((e) => granted.add(e));
      }
      if (hasChoices && scene.choices!.every((c) => c.requires)) {
        warnings.push(`Every choice in "${scene.key}" is conditional; exploration will confirm none can strand the player.`);
      }
      for (const r of scene.routes ?? []) {
        if (!g.scenes[r.next]) errors.push(`Route in "${scene.key}" points to missing scene "${r.next}".`);
        refs.push(...evidenceInCond(r.requires));
      }
      if (hasRoutes && scene.routes![scene.routes!.length - 1].requires) {
        errors.push(`Routes in "${scene.key}" need an unconditional fallback as the last route.`);
      }
    }
    for (const v of scene.variants ?? []) refs.push(...evidenceInCond(v.requires));
    for (const e of refs) if (!known.has(e)) errors.push(`Scene "${scene.key}" references unknown evidence "${e}".`);
  }

  if (new Set(endings).size !== endings.length) errors.push("Ending keys must be unique.");
  if (endings.length === 0) errors.push("Mission has no ending.");
  if (g.evidenceIds.length < minEvidence) errors.push(`Mission needs at least ${minEvidence} clues (has ${g.evidenceIds.length}).`);
  if (decisionPoints < minDecisions) errors.push(`Mission needs at least ${minDecisions} decision points (has ${decisionPoints}).`);
  for (const e of g.evidenceIds) {
    if (!granted.has(e) && e !== opts.fieldEvidenceId) warnings.push(`Evidence "${e}" is never granted by a scene.`);
  }

  const reachedScenes = new Set<string>();
  const reachedEndings = new Set<string>();
  let explored = 0;

  if (errors.length === 0) {
    outer: for (const ctx of EXPLORE_CONTEXTS) {
      const carriedSets = opts.fieldEvidenceId && ctx.checkedIn ? [[opts.fieldEvidenceId]] : [[]];
      for (const carried of carriedSets) {
        const seen = new Set<string>();
        const stack: RunState[] = [startRun(g, carried).state];
        while (stack.length) {
          const s = stack.pop()!;
          const key = stateKey(s);
          if (seen.has(key)) continue;
          seen.add(key);
          explored++;
          if (explored > maxStates) {
            warnings.push(`Exploration stopped after ${maxStates} states; graph may be too large to verify fully.`);
            break outer;
          }
          reachedScenes.add(s.scene);
          if (s.endingKey) {
            reachedEndings.add(s.endingKey);
            continue;
          }
          const open = viewScene(g, s, ctx).choices.filter((c) => !c.locked);
          if (open.length === 0) {
            errors.push(`Player can get stuck in scene "${s.scene}" (all choices locked) via path ${s.path.map((p) => p.choice).join(" > ")}.`);
            continue;
          }
          for (const c of open) {
            try {
              stack.push(choose(g, s, c.key, ctx).state);
            } catch (err) {
              errors.push(`Scene "${s.scene}" choice "${c.key}" fails: ${(err as Error).message}`);
            }
          }
        }
      }
    }
    for (const scene of scenes) if (!reachedScenes.has(scene.key)) errors.push(`Scene "${scene.key}" is unreachable.`);
    for (const e of endings) if (!reachedEndings.has(e)) errors.push(`Ending "${e}" is unreachable.`);
  }

  return {
    ok: errors.length === 0,
    errors: [...new Set(errors)],
    warnings: [...new Set(warnings)],
    stats: {
      scenes: scenes.length,
      decisionPoints,
      evidence: g.evidenceIds.length,
      endings,
      reachableEndings: [...reachedEndings],
      statesExplored: explored,
    },
  };
}
