"use client";

import { ANTALYA_BOUNDS } from "./provider";
import type { MapPoint } from "./MapView";

const W = 800;
const H = 520;

const project = (lat: number, lng: number) => ({
  x: ((lng - ANTALYA_BOUNDS.west) / (ANTALYA_BOUNDS.east - ANTALYA_BOUNDS.west)) * W,
  y: ((ANTALYA_BOUNDS.north - lat) / (ANTALYA_BOUNDS.north - ANTALYA_BOUNDS.south)) * H,
});

/** A coarse outline of the Gulf of Antalya coast, west shore first, then east along the bay. */
const COAST: [number, number][] = [
  [36.3, 30.47],
  [36.4, 30.48],
  [36.52, 30.56],
  [36.6, 30.58],
  [36.72, 30.58],
  [36.84, 30.6],
  [36.885, 30.7],
  [36.85, 30.79],
  [36.845, 30.92],
  [36.85, 31.05],
  [36.8, 31.25],
  [36.765, 31.39],
  [36.72, 31.52],
];

/**
 * Schematic map drawn from the same coordinates as the real one. It needs no tiles,
 * no key and no network, so exploration keeps working offline or when a map provider fails.
 */
export function FallbackMap({
  points,
  selectedId,
  onSelect,
  line,
  userPos,
  caption,
}: {
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  line?: { lat: number; lng: number }[];
  userPos?: { lat: number; lng: number } | null;
  caption: string;
}) {
  const coast = COAST.map(([lat, lng]) => project(lat, lng));
  const sea = `M${coast.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}L${W} ${H}L0 ${H}L0 ${coast[0].y.toFixed(1)}Z`;
  const linePath = line?.length ? `M${line.map((p) => project(p.lat, p.lng)).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}` : null;
  const me = userPos ? project(userPos.lat, userPos.lng) : null;

  return (
    <figure className="h-full w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full rounded-2xl" role="group" aria-label={caption} data-testid="fallback-map">
        <defs>
          <linearGradient id="fm-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#15304f" />
            <stop offset="1" stopColor="#0d1f38" />
          </linearGradient>
          <linearGradient id="fm-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f6f72" />
            <stop offset="1" stopColor="#081425" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#fm-land)" />
        <path d={sea} fill="url(#fm-sea)" />
        <path d={`M${coast.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}`} fill="none" stroke="#e3c888" strokeOpacity="0.6" strokeWidth="2" />
        <g stroke="#f5ecd9" strokeOpacity="0.07">
          {[1, 2, 3, 4, 5].map((i) => (
            <path key={`v${i}`} d={`M${(W / 6) * i} 0V${H}`} />
          ))}
          {[1, 2, 3].map((i) => (
            <path key={`h${i}`} d={`M0 ${(H / 4) * i}H${W}`} />
          ))}
        </g>
        {linePath && <path d={linePath} fill="none" stroke="#3fd0c9" strokeWidth="3" strokeDasharray="8 7" strokeLinecap="round" />}
        {me && me.x >= 0 && me.x <= W && me.y >= 0 && me.y <= H && (
          <g>
            <circle cx={me.x} cy={me.y} r="14" fill="#3fd0c9" opacity="0.25" />
            <circle cx={me.x} cy={me.y} r="6" fill="#3fd0c9" stroke="#040b17" strokeWidth="2" />
          </g>
        )}
        {points.map((p) => {
          const { x, y } = project(p.lat, p.lng);
          const active = p.id === selectedId;
          return (
            <g
              key={p.id}
              role="button"
              tabIndex={0}
              aria-label={p.label}
              aria-pressed={active}
              className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-turq-300"
              onClick={() => onSelect(p.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(p.id);
                }
              }}
            >
              <circle cx={x} cy={y} r="20" fill="transparent" stroke="transparent" strokeWidth="2" />
              <circle cx={x} cy={y} r={active ? 10 : 7} fill={active ? "#3fd0c9" : "#e3c888"} stroke="#040b17" strokeWidth="2" />
              {p.visited && <circle cx={x} cy={y} r={active ? 15 : 12} fill="none" stroke="#3fd0c9" strokeWidth="1.5" />}
              {active && (
                <text x={x} y={y - 18} textAnchor="middle" fontSize="15" fontWeight="700" fill="#f5ecd9" stroke="#040b17" strokeWidth="4" paintOrder="stroke">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
