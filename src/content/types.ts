import type { ChoiceDef, L, SceneDef } from "@/engine/types";
import { CONTINUE_KEY, CONTINUE_LABEL } from "@/engine/types";
import type { EvidenceKind } from "@/db/schema";

export const t = (tr: string, en: string): L => ({ tr, en });

/** A single "continue" exit. */
export const go = (next: string, label: L = CONTINUE_LABEL): ChoiceDef[] => [{ key: CONTINUE_KEY, label, next }];

export interface EvidenceDef {
  id: string;
  name: L;
  description: L;
  kind: EvidenceKind;
  factId?: string;
}

export interface EvidenceLinkDef {
  a: string;
  b: string;
  relation: L;
}

export interface MissionDef {
  id: string;
  chapter: number;
  title: L;
  synopsis: L;
  /** Fictional premise; always shown to players labelled as fiction. */
  premise: L;
  locationId: string;
  characterIds: string[];
  difficulty: 1 | 2 | 3;
  durationMin: number;
  startScene: string;
  fieldEvidenceId: string;
  requiresCompleted?: number;
  scenes: SceneDef[];
  evidence: EvidenceDef[];
  links: EvidenceLinkDef[];
}

/** Standard wording for the on-site clue every mission offers. */
export const FIELD_LOCK_HINT = t(
  "Saha notu gerekir: konumda check-in yap (GPS, QR ya da elle onay).",
  "Needs the field note: check in at the location (GPS, QR or manual confirmation).",
);
