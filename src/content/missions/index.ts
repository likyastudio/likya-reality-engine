import type { MissionGraph } from "@/engine/types";
import type { MissionDef } from "../types";
import { m01 } from "./m01";
import { m02 } from "./m02";
import { m03 } from "./m03";
import { m04 } from "./m04";
import { m05 } from "./m05";
import { m06 } from "./m06";
import { m07 } from "./m07";
import { m08 } from "./m08";
import { m09 } from "./m09";
import { m10 } from "./m10";

export const missionDefs: MissionDef[] = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10];

export function toGraph(def: MissionDef): MissionGraph {
  return {
    id: def.id,
    startScene: def.startScene,
    scenes: Object.fromEntries(def.scenes.map((s) => [s.key, s])),
    evidenceIds: def.evidence.map((e) => e.id),
  };
}
