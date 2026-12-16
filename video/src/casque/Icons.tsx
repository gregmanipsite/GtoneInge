import { C } from "./theme";

// Line icons drawn with pathLength=1, so `draw` (0..1) traces them on.
const stroke = (draw: number, color: string, width = 7) => ({
  fill: "none",
  stroke: color,
  strokeWidth: width,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  pathLength: 1,
  strokeDasharray: 1,
  strokeDashoffset: 1 - draw,
});

export const Headphones: React.FC<{ size: number; draw: number; color?: string; pulse?: [number, number] }> = ({
  size,
  draw,
  color = C.white,
  pulse = [0, 0],
}) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ overflow: "visible" }}>
    <path d="M24 76 V62 a36 36 0 0 1 72 0 V76" {...stroke(draw, color)} />
    {[
      { x: 12, p: pulse[0] },
      { x: 82, p: pulse[1] },
    ].map(({ x, p }, i) => (
      <g key={i} transform={`translate(${x + 13} 86) scale(${1 + p * 0.25}) translate(${-x - 13} -86)`}>
        <rect x={x} y={64} width={26} height={44} rx={11} fill={p > 0.05 ? C.accent : color} opacity={draw} />
        {p > 0.05 && <circle cx={x + 13} cy={86} r={22 + p * 26} fill="none" stroke={C.accent} strokeWidth={3} opacity={1 - p} />}
      </g>
    ))}
  </svg>
);

export const Mic: React.FC<{ size: number; draw: number; color?: string }> = ({ size, draw, color = C.white }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ overflow: "visible" }}>
    <path d="M60 8 a18 18 0 0 1 18 18 v26 a18 18 0 0 1 -36 0 v-26 a18 18 0 0 1 18 -18 z" {...stroke(draw, color)} />
    <path d="M48 30 H72 M48 42 H72" {...stroke(draw, color, 5)} />
    <path d="M30 50 v4 a30 30 0 0 0 60 0 v-4" {...stroke(draw, color)} />
    <path d="M60 86 V104 M42 106 H78" {...stroke(draw, color)} />
  </svg>
);

/** Polar plot of a cardioid pickup pattern, front facing up. */
export const Cardioid: React.FC<{ size: number; draw: number }> = ({ size, draw }) => {
  const R = 50;
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const r = (R * (1 + Math.cos(t))) / 2;
    pts.push(`${(60 + r * Math.sin(t)).toFixed(2)} ${(62 - r * Math.cos(t)).toFixed(2)}`);
  }
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={{ overflow: "visible" }}>
      {[50, 33, 16].map((r) => (
        <circle key={r} cx={60} cy={62} r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
      ))}
      <path d="M60 8 V116 M6 62 H114" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
      <path d={`M${pts.join(" L")}`} {...stroke(draw, C.accent, 5)} />
    </svg>
  );
};

/** Cross-section of a moving-coil driver. `d` = membrane excursion in px. */
export const Driver: React.FC<{ width: number; draw: number; d: number; coilHot: number; waves: number }> = ({
  width,
  draw,
  d,
  coilHot,
  waves,
}) => {
  const w = C.white;
  const cy = 70 + d * 0.7;
  return (
    <svg viewBox="0 0 600 300" width={width} height={(width * 300) / 600} style={{ overflow: "visible" }}>
      {/* sound waves leaving the membrane */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${210 - i * 30} ${40 - i * 22} Q300 ${-5 - i * 26} ${390 + i * 30} ${40 - i * 22}`}
          fill="none"
          stroke={C.accent}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={Math.max(0, waves - i * 0.22) * draw}
        />
      ))}
      <path d="M140 70 L222 198 M460 70 L378 198" {...stroke(draw, "rgba(255,255,255,0.35)", 3)} />
      <rect x={200} y={216} width={200} height={56} rx={6} {...stroke(draw, w, 4)} fill="rgba(255,255,255,0.12)" />
      <rect x={200} y={198} width={78} height={18} {...stroke(draw, w, 4)} />
      <rect x={322} y={198} width={78} height={18} {...stroke(draw, w, 4)} />
      <rect x={288} y={150} width={24} height={66} {...stroke(draw, w, 4)} />
      {/* moving coil */}
      {[276, 314].map((x) => (
        <rect
          key={x}
          x={x}
          y={150 + d}
          width={10}
          height={50}
          rx={3}
          fill={coilHot > 0.05 ? C.accent : "rgba(255,255,255,0.6)"}
          opacity={draw}
          transform={`translate(${x + 5} ${175 + d}) scale(${1 + coilHot * 0.35}) translate(${-x - 5} ${-175 - d})`}
        />
      ))}
      {/* membrane, dust cap, surround */}
      <path d={`M281 ${150 + d} L140 ${cy} M319 ${150 + d} L460 ${cy}`} {...stroke(draw, w, 6)} />
      <path d={`M281 ${150 + d} Q300 ${120 + d} 319 ${150 + d}`} {...stroke(draw, w, 5)} />
      <path d={`M140 ${cy} Q120 ${52 + d * 0.4} 100 70 M460 ${cy} Q480 ${52 + d * 0.4} 500 70`} {...stroke(draw, w, 5)} />
    </svg>
  );
};

/**
 * Handheld dynamic mic (SM58 type), side cross-section, pointing left.
 * Sound hits the diaphragm, the copper coil moves around the magnet pole,
 * the signal leaves through the cable. `d` = diaphragm excursion in px.
 */
export const DynamicMic: React.FC<{ width: number; draw: number; d: number; coilHot: number; magnetHot: number; waves: number }> = ({
  width,
  draw,
  d,
  coilHot,
  magnetHot,
  waves,
}) => {
  const w = C.white;
  const dim = "rgba(255,255,255,0.35)";
  return (
    <svg viewBox="-60 0 720 260" width={width} height={(width * 260) / 720} style={{ overflow: "visible" }}>
      {/* incoming sound */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${-8 - i * 22} ${78 - i * 10} Q${18 - i * 22} 130 ${-8 - i * 22} ${182 + i * 10}`}
          fill="none"
          stroke={w}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={Math.max(0, waves - i * 0.22) * draw}
        />
      ))}
      {/* grille ball + body */}
      <circle cx={140} cy={130} r={104} {...stroke(draw, dim, 3)} strokeDasharray="6 8" strokeDashoffset={0} opacity={draw} />
      <path d="M236 88 L560 112 Q574 130 560 148 L236 172" {...stroke(draw, w, 5)} />
      {/* magnet: back plate, top/bottom plates, centre pole */}
      <rect x={160} y={78} width={52} height={104} {...stroke(draw, w, 4)} fill={magnetHot > 0 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.12)"} />
      <rect x={128} y={78} width={32} height={20} {...stroke(draw, w, 4)} />
      <rect x={128} y={162} width={32} height={20} {...stroke(draw, w, 4)} />
      <rect x={112} y={113} width={48} height={34} {...stroke(draw, w, 4)} />
      {/* copper voice coil, glued to the diaphragm, sitting in the magnet gap */}
      {[101, 149].map((y) => (
        <rect
          key={y}
          x={96 + d}
          y={y}
          width={44}
          height={10}
          rx={2}
          fill={coilHot > 0 ? "#d98a4a" : "rgba(255,255,255,0.6)"}
          opacity={draw}
        />
      ))}
      {/* diaphragm (dome facing the sound) */}
      <path d={`M${100 + d} 68 Q${62 + d} 130 ${100 + d} 192`} {...stroke(draw, w, 5)} />
      {/* leads to the cable, then the electrical signal */}
      <path d="M212 122 C330 122 430 127 560 127 M212 138 C330 138 430 133 560 133" {...stroke(draw, dim, 3)} />
      <path
        d={`M572 130 ${Array.from({ length: 6 }, (_, i) => `Q${584 + i * 14} ${130 - (i % 2 ? -1 : 1) * 22 * Math.max(0.2, waves)} ${598 + i * 14} 130`).join(" ")}`}
        fill="none"
        stroke={w}
        strokeWidth={4}
        opacity={draw}
      />
    </svg>
  );
};
