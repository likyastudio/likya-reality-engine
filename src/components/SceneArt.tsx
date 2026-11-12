import type { ReactNode } from "react";

/**
 * Original, procedurally drawn scenery. No photographs or third-party artwork are used,
 * so there is nothing to license and nothing to load from the network.
 */

type Palette = { skyTop: string; skyMid: string; skyLow: string; orb: string; sea: string };

const PALETTES: Record<string, Palette> = {
  dusk: { skyTop: "#071226", skyMid: "#143a5c", skyLow: "#c98a52", orb: "#f0dcae", sea: "#0d3a4d" },
  night: { skyTop: "#040b17", skyMid: "#0d1f38", skyLow: "#15304f", orb: "#e3c888", sea: "#0a2433" },
  noon: { skyTop: "#0b2a47", skyMid: "#1a5d7a", skyLow: "#3fb8b4", orb: "#f5ecd9", sea: "#0f5560" },
  mist: { skyTop: "#0b1a2c", skyMid: "#2a4a5e", skyLow: "#7d9aa3", orb: "#e9eef0", sea: "#1b3a45" },
};

const MOTIF_PALETTE: Record<string, keyof typeof PALETTES> = {
  gate: "dusk",
  oldtown: "night",
  harbor: "noon",
  minaret: "dusk",
  theatre: "dusk",
  columns: "noon",
  mountain: "mist",
  temple: "dusk",
  forest: "noon",
  coast: "noon",
  museum: "night",
  waterfall: "noon",
  compass: "night",
};

const INK = "#040b17";
const INK_SOFT = "#0a1a2e";

function stars(seed: number, count: number): ReactNode[] {
  const out: ReactNode[] = [];
  let s = seed * 9301 + 49297;
  const rand = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
  for (let i = 0; i < count; i++) {
    const x = rand() * 800;
    const y = rand() * 210;
    const r = 0.5 + rand() * 1.1;
    out.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill="#f5ecd9" opacity={(0.25 + rand() * 0.6).toFixed(2)} />);
  }
  return out;
}

function column(x: number, top: number, bottom: number, w = 16): ReactNode {
  return (
    <g key={`c${x}`}>
      <rect x={x - w / 2 - 4} y={top - 8} width={w + 8} height={8} />
      <rect x={x - w / 2} y={top} width={w} height={bottom - top} />
      <rect x={x - w / 2 - 4} y={bottom - 6} width={w + 8} height={6} />
    </g>
  );
}

function motifShapes(motif: string): ReactNode {
  switch (motif) {
    case "gate":
      return (
        <g fill={INK}>
          <path d="M150 330V150h500v180h-60v-95a45 45 0 0 0-90 0v95h-55v-95a45 45 0 0 0-90 0v95h-55v-95a45 45 0 0 0-90 0v95z" />
          <rect x="135" y="132" width="530" height="22" />
          <rect x="60" y="120" width="80" height="210" />
          <rect x="660" y="96" width="84" height="234" />
          <path d="M660 96h84v-14h-12v8h-12v-8h-12v8h-12v-8h-12v8h-12v-8h-12z" />
        </g>
      );
    case "oldtown":
      return (
        <g fill={INK}>
          <path d="M0 330V250l60-36 60 36v-50l70-40 70 40v70l50-30 50 30v-90l80-46 80 46v70l60-34 60 34v-40l80-44 80 44v120z" />
          <g fill="#e3c888" opacity="0.75">
            <rect x="88" y="262" width="10" height="16" />
            <rect x="214" y="216" width="10" height="16" />
            <rect x="432" y="200" width="10" height="16" />
            <rect x="476" y="236" width="10" height="16" />
            <rect x="648" y="246" width="10" height="16" />
            <rect x="716" y="226" width="10" height="16" />
          </g>
          <rect x="356" y="70" width="18" height="150" />
          <path d="M350 70h30l-15-34z" />
        </g>
      );
    case "harbor":
      return (
        <g fill={INK}>
          <path d="M0 240h220v-40h40v40h160l30 30H0z" />
          <path d="M0 240V140h36v-16h20v16h30v-16h20v16h30v100z" />
          <path d="M520 300l-20-34h170l-26 34z" />
          <rect x="582" y="170" width="5" height="98" />
          <path d="M590 176l62 80h-62z" opacity="0.85" />
          <path d="M300 312l-14-22h110l-18 22z" />
          <rect x="336" y="238" width="4" height="54" />
        </g>
      );
    case "minaret":
      return (
        <g fill={INK}>
          <path d="M0 330V262h250v-38a70 70 0 0 1 140 0v38h410v68z" />
          <rect x="512" y="250" width="66" height="80" />
          <path d="M520 250V110h50v140z" />
          <g stroke={INK_SOFT} strokeWidth="3">
            <path d="M530 112v138M540 112v138M550 112v138M560 112v138" />
          </g>
          <rect x="512" y="100" width="66" height="12" />
          <rect x="528" y="62" width="34" height="40" />
          <path d="M524 62h42l-21-40z" />
        </g>
      );
    case "theatre":
      return (
        <g fill={INK}>
          <path d="M70 330V120h660v210z" />
          <g fill="#143a5c" opacity="0.9">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <path key={i} d={`M${112 + i * 66} 220v-34a22 22 0 0 1 44 0v34z`} />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <rect key={`w${i}`} x={122 + i * 66} y="142" width="24" height="22" />
            ))}
          </g>
          <rect x="54" y="108" width="692" height="14" />
          <path d="M0 330c120-40 680-40 800 0z" />
        </g>
      );
    case "columns":
      return (
        <g fill={INK}>
          {[90, 190, 290, 510, 610, 710].map((x, i) => column(x, 150 + (i % 3) * 14, 318))}
          <path d="M340 318v-96a60 60 0 0 1 120 0v96h-26v-92a34 34 0 0 0-68 0v92z" />
          <ellipse cx="366" cy="170" rx="34" ry="64" />
          <ellipse cx="434" cy="170" rx="34" ry="64" />
          <rect x="0" y="316" width="800" height="14" />
        </g>
      );
    case "mountain":
      return (
        <g>
          <path d="M0 330l130-150 80 70 120-170 110 130 90-90 120 150 150-110v170z" fill={INK_SOFT} />
          <path d="M0 330l180-90 120 50 150-110 130 100 220-60v110z" fill={INK} />
          <path d="M250 330c40-52 260-52 300 0z" fill={INK_SOFT} />
          <g stroke={INK} strokeWidth="4" fill="none" opacity="0.9">
            <path d="M276 324c38-34 210-34 248 0M300 312c34-24 166-24 200 0M324 300c28-16 124-16 152 0" />
          </g>
          <rect x="0" y="150" width="800" height="70" fill="#e9eef0" opacity="0.1" />
        </g>
      );
    case "temple":
      return (
        <g fill={INK}>
          {[330, 392, 454, 516, 578].map((x) => column(x, 128, 300, 18))}
          <rect x="304" y="108" width="300" height="16" />
          <path d="M304 108h170l-20-22H304z" />
          <rect x="290" y="300" width="330" height="12" />
          <path d="M0 330v-22l250-10 60 14h490v18z" />
        </g>
      );
    case "forest":
      return (
        <g fill={INK}>
          {[40, 130, 230, 600, 690, 770].map((x, i) => (
            <path key={x} d={`M${x} 330v-${60 + (i % 3) * 14}l-${44} 0 ${30}-${50}h-${20}l${28}-${50}h-${14}l${20}-${46} ${20} ${46}h-${14}l${28} ${50}h-${20}l${30} ${50}h-${44}v${60 + (i % 3) * 14}z`} />
          ))}
          <path d="M300 330v-70h30v-30h40v30h60v-50h40v50h40v70z" />
          <path d="M0 330c200-26 600-26 800 0z" />
        </g>
      );
    case "museum":
      return (
        <g fill={INK}>
          <path d="M150 330V190h500v140z" />
          <path d="M130 190h540l-270-90z" />
          <g fill="#143a5c">
            {[200, 270, 340, 410, 480, 550].map((x) => (
              <rect key={x} x={x} y="210" width="34" height="104" />
            ))}
          </g>
          <rect x="120" y="318" width="560" height="12" />
        </g>
      );
    case "waterfall":
      return (
        <g>
          <path d="M0 330V170h330v160z" fill={INK} />
          <path d="M470 330V190h330v140z" fill={INK} />
          <path d="M330 170h140v160H330z" fill="#f5ecd9" opacity="0.2" />
          <g stroke="#f5ecd9" strokeWidth="5" opacity="0.5" strokeLinecap="round">
            <path d="M352 176v140M378 176v150M404 176v140M430 176v150M452 176v140" />
          </g>
          <ellipse cx="400" cy="328" rx="130" ry="14" fill="#f5ecd9" opacity="0.22" />
        </g>
      );
    case "compass":
      return (
        <g>
          <circle cx="400" cy="190" r="120" fill="none" stroke="#e3c888" strokeWidth="3" opacity="0.8" />
          <circle cx="400" cy="190" r="92" fill="none" stroke="#e3c888" strokeWidth="1.5" opacity="0.6" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
            const x1 = 400 + Math.cos(a) * 30;
            const y1 = 190 + Math.sin(a) * 30;
            const x2 = 400 + Math.cos(a) * 120;
            const y2 = 190 + Math.sin(a) * 120;
            return <path key={i} d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke="#e3c888" strokeWidth="2" opacity="0.75" />;
          })}
          <circle cx="400" cy="190" r="26" fill="#f0dcae" opacity="0.9" />
          <path d="M0 330c200-30 600-30 800 0z" fill={INK} />
        </g>
      );
    case "coast":
    default:
      return (
        <g fill={INK}>
          <path d="M0 330V230c70-40 140-30 200 6 50 30 90 34 130 20l40 74z" />
          <path d="M560 330l50-80c50-30 110-36 190-10v90z" />
          {[610, 670, 730].map((x) => column(x, 196, 262, 10))}
        </g>
      );
  }
}

export function SceneArt({
  motif,
  seed = 1,
  className = "",
  rounded = true,
  label,
}: {
  motif: string;
  seed?: number;
  className?: string;
  rounded?: boolean;
  /** Accessible description; omit when the art is decorative. */
  label?: string;
}) {
  const p = PALETTES[MOTIF_PALETTE[motif] ?? "noon"];
  const id = `art-${motif}-${seed}`;
  const night = MOTIF_PALETTE[motif] === "night" || MOTIF_PALETTE[motif] === "dusk";
  return (
    <svg
      viewBox="0 0 800 400"
      preserveAspectRatio="xMidYMid slice"
      className={`${rounded ? "rounded-2xl" : ""} ${className}`}
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.55" stopColor={p.skyMid} />
          <stop offset="1" stopColor={p.skyLow} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.orb} stopOpacity="0.9" />
          <stop offset="0.35" stopColor={p.orb} stopOpacity="0.25" />
          <stop offset="1" stopColor={p.orb} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sea} />
          <stop offset="1" stopColor="#040b17" />
        </linearGradient>
      </defs>
      <rect width="800" height="400" fill={`url(#${id}-sky)`} />
      {night && <g className="animate-twinkle">{stars(seed, 46)}</g>}
      <circle cx={620 - (seed % 5) * 60} cy={motif === "temple" ? 250 : 110 + (seed % 3) * 18} r="150" fill={`url(#${id}-glow)`} />
      <circle cx={620 - (seed % 5) * 60} cy={motif === "temple" ? 250 : 110 + (seed % 3) * 18} r="26" fill={p.orb} opacity="0.92" />
      <rect y="318" width="800" height="82" fill={`url(#${id}-sea)`} />
      <g stroke="#f5ecd9" strokeOpacity="0.16" strokeWidth="2" fill="none" className="animate-drift">
        <path d="M-20 346c60-10 100 10 160 0s100-10 160 0 100 10 160 0 100-10 160 0 100 10 200 0" />
        <path d="M-20 368c60-10 100 10 160 0s100-10 160 0 100 10 160 0 100-10 160 0 100 10 200 0" />
      </g>
      {motifShapes(motif)}
    </svg>
  );
}
