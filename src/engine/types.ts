/**
 * Story engine types. The engine is pure and deterministic: the same graph,
 * state, context and choice always produce the same next state.
 */

export type Locale = "tr" | "en";
export type L = { tr: string; en: string };

/** A condition over the run state and the player's wider context. All listed parts must hold. */
export interface Condition {
  flags?: string[];
  notFlags?: string[];
  evidence?: string[];
  notEvidence?: string[];
  minTrust?: Record<string, number>;
  maxTrust?: Record<string, number>;
  minScore?: number;
  /** Player has checked in (GPS, QR or manual) at the mission's location. */
  checkedIn?: boolean;
  /** Player has completed at least this many other missions. */
  minCompleted?: number;
  /** Player has reached at least this many "triumph" endings across missions. */
  minTriumphs?: number;
}

export interface Effects {
  setFlags?: string[];
  clearFlags?: string[];
  grantEvidence?: string[];
  trust?: Record<string, number>;
  score?: number;
}

export interface ChoiceDef {
  key: string;
  label: L;
  requires?: Condition;
  /** Shown when the choice is locked, so the player knows what is missing. */
  lockedHint?: L;
  effects?: Effects;
  next: string;
}

export interface RouteDef {
  requires?: Condition;
  next: string;
}

export type SceneKind = "narrative" | "dialogue" | "decision" | "ending";
export type EndingTone = "triumph" | "bittersweet" | "shadow";

export interface SceneDef {
  key: string;
  kind: SceneKind;
  title: L;
  body: L;
  /** Alternative bodies; the first whose condition holds replaces `body`. */
  variants?: { requires: Condition; body: L }[];
  characterId?: string;
  /** A nudge the character may give when asked for help. Never the answer. */
  hint?: L;
  onEnter?: Effects;
  choices?: ChoiceDef[];
  /** Conditional auto-routes, evaluated in order when the player continues. */
  routes?: RouteDef[];
  ending?: { key: string; tone: EndingTone; title: L };
}

export interface MissionGraph {
  id: string;
  startScene: string;
  scenes: Record<string, SceneDef>;
  evidenceIds: string[];
}

export interface RunState {
  scene: string;
  flags: string[];
  evidence: string[];
  trust: Record<string, number>;
  score: number;
  visited: string[];
  path: { scene: string; choice: string }[];
  endingKey?: string;
}

export interface RunContext {
  checkedIn: boolean;
  completedMissions: number;
  triumphs: number;
}

export interface ChoiceView {
  key: string;
  label: L;
  locked: boolean;
  lockedHint?: L;
}

export interface SceneView {
  key: string;
  kind: SceneKind;
  title: L;
  body: L;
  characterId?: string;
  choices: ChoiceView[];
  ending?: { key: string; tone: EndingTone; title: L };
}

export type EngineErrorCode =
  | "unknown_scene"
  | "unknown_choice"
  | "choice_locked"
  | "run_ended"
  | "no_route";

export class EngineError extends Error {
  constructor(public code: EngineErrorCode, message?: string) {
    super(message ?? code);
    this.name = "EngineError";
  }
}

export const CONTINUE_KEY = "continue";
export const CONTINUE_LABEL: L = { tr: "Devam et", en: "Continue" };
