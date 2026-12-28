import React from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import HEAD from "./head.json";

// Police embarquée (licence OFL) : aucun téléchargement pendant le rendu.
export const ANTON = "AntonLocal";
if (typeof document !== "undefined") {
  const wait = delayRender("Police Anton");
  new FontFace(ANTON, `url(${staticFile("fonts/Anton.woff2")})`).load().then((font) => {
    document.fonts.add(font);
    continueRender(wait);
  });
}

// La chanson tourne à 93,75 BPM : un temps = 0,64 s = 19,2 images.
export const beat = (n: number) => Math.round(n * 19.2);
export const BODY = 1286; // dernière image chantée
export const TOTAL = 1368;

export const P = {
  pink: "#ff1a8c", blue: "#1b2dff", night: "#0a0f3d", yellow: "#ffe100", green: "#12b85a", olive: "#6f9a24",
  leaf: "#a5cf3a", orange: "#ff6a00", ice: "#8fe3ff", cream: "#fff3d6", ink: "#0b0b10", white: "#ffffff", red: "#ff2b2b",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (f: number, a: number, b: number, from = 0, to = 1, fn = Easing.out(Easing.exp)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: fn });
export const backOut = Easing.out(Easing.back(2.2));
/** Arrivée avec rebond, 0 -> 1 en `d` images. */
export const pop = (f: number, at: number, d = 9) => ease(f, at, at + d, 0, 1, backOut);
/** Coup sur chaque temps : 1 pile sur le temps, puis retombe. */
export const kick = (f: number, sharp = 5) => Math.exp((-sharp * (((f % 19.2) + 19.2) % 19.2)) / 19.2);
/** Secousse courte après un impact. */
export const shake = (f: number, at: number, amp = 22, d = 12) => {
  const t = f - at;
  if (t < 0 || t > d) return { x: 0, y: 0 };
  const k = amp * (1 - t / d) ** 2;
  return { x: Math.sin(t * 2.6) * k, y: Math.cos(t * 3.3) * k };
};

/* ---------- la chanteuse ---------- */
const pad = (n: number) => String(Math.max(0, Math.min(BODY, Math.round(n)))).padStart(4, "0");
type Layer = "bg" | "cut" | "stk"; // plan d'origine, détourage net, détourage à contour blanc
export const Singer: React.FC<{ layer: Layer; f: number; style?: React.CSSProperties }> = ({ layer, f, style }) => (
  <Img src={staticFile(`assets/olivier/${layer}/${pad(f)}.${layer === "bg" ? "jpg" : "webp"}`)}
    style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }} />
);
export const head = (f: number) => {
  const [x, top] = (HEAD as number[][])[Math.max(0, Math.min(BODY, Math.round(f)))];
  return { x, y: top + 300 };
};
/** Plan d'origine recadré : le visage reste centré, l'image couvre toujours l'écran. */
export const Shot: React.FC<{ f: number; zoom: number; rot?: number; filter?: string; cy?: number }> = ({ f, zoom, rot = 0, filter, cy = 700 }) => {
  const h = head(f);
  const s = zoom;
  const tx = interpolate(540 - h.x * s, [1080 - 1080 * s, 0], [1080 - 1080 * s, 0], clamp);
  const ty = interpolate(cy - h.y * s, [1920 - 1920 * s, 0], [1920 - 1920 * s, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: `rotate(${rot}deg) scale(${1 + Math.abs(rot) * 0.034})`, filter }}>
      <Singer layer="bg" f={f} style={{ transformOrigin: "0 0", transform: `translate(${tx}px,${ty}px) scale(${s})` }} />
    </AbsoluteFill>
  );
};

/* ---------- textes et étiquettes ---------- */
export const Slam: React.FC<{
  children: React.ReactNode; at: number; size: number; y: number; x?: number; color?: string; stroke?: string; sw?: number;
  rot?: number; out?: number; from?: number; shadow?: string; skew?: number; width?: number;
}> = ({ children, at, size, y, x = 540, color = P.white, stroke = P.ink, sw = 22, rot = -4, out, from = 2.6, shadow, skew = -8, width }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 5)) return null;
  const s = ease(f, at, at + 6, from, 1);
  const o = out === undefined ? 1 : ease(f, out, out + 5, 1, 0, Easing.in(Easing.quad));
  const sh = shake(f, at + 4, 10, 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, width, transform: `translate(-50%,-50%) translate(${sh.x}px,${sh.y}px) rotate(${rot}deg) skewX(${skew}deg) scale(${s * (0.4 + 0.6 * o)})`,
      opacity: Math.min(1, (f - at + 1) / 2) * o, filter: s > 1.05 ? `blur(${(s - 1) * 9}px)` : undefined,
      fontFamily: ANTON, fontSize: size, lineHeight: 1.02, color, whiteSpace: "nowrap", textAlign: "center", textTransform: "uppercase",
      WebkitTextStroke: `${sw}px ${stroke}`, paintOrder: "stroke fill", strokeLinejoin: "round",
      textShadow: shadow ? `${size * 0.045}px ${size * 0.06}px 0 ${shadow}` : undefined }}>
      {children}
    </div>
  );
};

export const Burst: React.FC<{ at: number; x: number; y: number; r: number; color?: string; out?: number; children: React.ReactNode; size: number; rot?: number; spikes?: number }> = ({
  at, x, y, r, color = P.pink, out, children, size, rot = -10, spikes = 18,
}) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const s = pop(f, at, 9) * (1 + 0.05 * kick(f));
  const pts = (k: number) => Array.from({ length: spikes * 2 }, (_, i) => {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const q = (i % 2 ? 0.76 : 1) * r * k;
    return `${Math.cos(a) * q},${Math.sin(a) * q}`;
  }).join(" ");
  const spin = (1 - ease(f, at, at + 12)) * -120 + Math.sin(f / 5) * 3;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})` }}>
      <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{ position: "absolute", left: -r * 1.3, top: -r * 1.3 }}>
        <g transform={`rotate(${spin})`}>
          <polygon points={pts(1.13)} fill={P.ink} opacity={0.35} transform="translate(12,16)" />
          <polygon points={pts(1.13)} fill={P.white} strokeLinejoin="round" />
          <polygon points={pts(1)} fill={color} />
        </g>
      </svg>
      <div style={{ position: "absolute", transform: `translate(-50%,-50%) rotate(${rot}deg) skewX(-8deg)`, fontFamily: ANTON, fontSize: size, lineHeight: 1.08, color: P.white, textAlign: "center", whiteSpace: "nowrap", textTransform: "uppercase" }}>
        {children}
      </div>
    </div>
  );
};

/* ---------- fonds ---------- */
export const Rays: React.FC<{ a: string; b: string; speed?: number; n?: number; cx?: number; cy?: number }> = ({ a, b, speed = 0.8, n = 14, cx = 50, cy = 40 }) => {
  const f = useCurrentFrame();
  const step = 360 / n;
  return <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * speed}deg at ${cx}% ${cy}%, ${a} 0deg ${step / 2}deg, ${b} ${step / 2}deg ${step}deg)` }} />;
};
export const Dots: React.FC<{ color: string; size?: number; opacity?: number; from?: string }> = ({ color, size = 34, opacity = 0.5, from = "bottom" }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity, backgroundImage: `radial-gradient(${color} 32%, transparent 36%)`, backgroundSize: `${size}px ${size}px`, backgroundPosition: `${f * 1.6}px ${f * 1.6}px`,
    maskImage: `linear-gradient(to ${from === "bottom" ? "top" : "bottom"}, black, transparent 65%)` }} />;
};
/** Bandeau de texte qui défile, en fond. */
export const Marquee: React.FC<{ text: string; y: number; size: number; color: string; dir?: number; rot?: number; opacity?: number; stroke?: boolean }> = ({ text, y, size, color, dir = 1, rot = -8, opacity = 1, stroke }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: -500, top: y, whiteSpace: "nowrap", transform: `rotate(${rot}deg) translateX(${dir * f * 9 - (dir > 0 ? 1600 : 0)}px)`, fontFamily: ANTON, fontSize: size, lineHeight: 1, opacity,
      color: stroke ? "transparent" : color, WebkitTextStroke: stroke ? `5px ${color}` : undefined }}>
      {`${text} `.repeat(16)}
    </div>
  );
};

/* ---------- transitions : le balayage est plein écran pile sur la coupe ---------- */
export const Wipe: React.FC<{ at: number; colors: string[]; kind?: "bars" | "iris" | "up" }> = ({ at, colors, kind = "bars" }) => {
  const f = useCurrentFrame() - at;
  if (f < -8 || f > 9) return null;
  if (kind === "iris") {
    return (
      <AbsoluteFill>
        {colors.map((c, i) => {
          const g = ease(f, -8 + i * 2, i * 1.5, 0, 1500, Easing.in(Easing.quad));
          const hole = ease(f, 0 + (colors.length - 1 - i) * 2, 7 + (colors.length - 1 - i), 0, 1500, Easing.in(Easing.quad));
          return <AbsoluteFill key={c + i} style={{ background: c, maskImage: `radial-gradient(circle at 50% 42%, transparent ${hole}px, black ${hole + 1}px, black ${g}px, transparent ${g + 1}px)` }} />;
        })}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {colors.map((c, i) => {
        const p = interpolate(f, [-8 + i * 2, i, 1 + i, 8 + i * 0.4], [-125, 0, 0, 125], { ...clamp, easing: Easing.inOut(Easing.quad) });
        return <div key={c + i} style={{ position: "absolute", left: -400, top: -300, width: 1880, height: 2520, background: c,
          transform: kind === "up" ? `rotate(6deg) translateY(${-p}%)` : `skewX(-14deg) translateX(${p}%)` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- petits dessins ---------- */
export const Heart: React.FC<{ size: number; color: string; stroke?: string; sw?: number }> = ({ size, color, stroke = P.white, sw = 5 }) => (
  <svg width={size} height={size} viewBox="-8 -8 116 112" style={{ overflow: "visible", display: "block" }}>
    <path d="M50 92 C10 62 0 42 0 27 C0 10 13 0 27 0 C38 0 46 6 50 15 C54 6 62 0 73 0 C87 0 100 10 100 27 C100 42 90 62 50 92Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
  </svg>
);
export const Leaf: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size / 2} viewBox="0 0 100 50" style={{ display: "block" }}>
    <path d="M0 25 Q50 -22 100 25 Q50 72 0 25Z" fill={color} />
    <path d="M6 25 H92" stroke="rgba(0,0,0,.25)" strokeWidth={3} />
  </svg>
);

/** Particules déterministes : pluie de pétales, feuilles, flocons, cœurs... */
export const Rain: React.FC<{ n: number; seed: string; from: number; speed?: number; up?: boolean; edges?: boolean; render: (i: number, r: number) => React.ReactNode }> = ({ n, seed, from, speed = 16, up, edges, render }) => {
  const f = useCurrentFrame() - from;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {Array.from({ length: n }, (_, i) => {
        const r = random(`${seed}${i}`), q0 = random(`${seed}q${i}`);
        const q = edges ? (i % 2 ? 0.86 + q0 * 0.14 : q0 * 0.12) : q0; // edges : jamais devant le visage
        const d = (r * 2300 + f * speed * (0.6 + q)) % 2300;
        const y = up ? 2050 - d : d - 200;
        return <div key={i} style={{ position: "absolute", left: q * 1160 - 60 + Math.sin(f / 9 + i) * 40, top: y, transform: `rotate(${r * 360 + f * (q - 0.5) * 16}deg)` }}>{render(i, r)}</div>;
      })}
    </AbsoluteFill>
  );
};
