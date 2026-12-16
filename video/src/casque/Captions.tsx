import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, clamp, EDIT, fontFamily, pop, voice, type Caption } from "./theme";

// Chunks of 1-3 words, shown one after the other, words lighting up as spoken.
const chunks: Caption[][] = [];
for (const w of EDIT.captions) {
  (chunks[w.chunk] ??= []).push(w);
}

export const Captions: React.FC<{ plain?: boolean }> = ({ plain = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame >= EDIT.bodyFrames) return null;

  let idx = -1;
  for (let i = 0; i < chunks.length; i++) if (chunks[i][0].start <= frame) idx = i;
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const next = chunks[idx + 1];
  const last = chunk[chunk.length - 1];
  const hideAt = Math.min(next ? next[0].start : Infinity, last.end + 14);
  if (frame >= hideAt) return null;

  if (plain) {
    // Sober subtitles: system Helvetica like the GTONE site, no colour, no bounce.
    return (
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 1330,
          textAlign: "center",
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          fontWeight: 600,
          fontSize: 64,
          lineHeight: 1.15,
          color: C.white,
          textShadow: "0 2px 12px rgba(0,0,0,0.7)",
        }}
      >
        {chunk.map((w, i) => (
          <span key={i} style={{ opacity: frame >= w.start ? 1 : 0.5 }}>
            {(i ? " " : "") + w.text}
          </span>
        ))}
      </div>
    );
  }

  const enter = pop(frame, chunk[0].start, fps, 12, 0.5);
  const beat = 1 + voice(frame) * 0.025;

  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1235,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "baseline",
        columnGap: 26,
        rowGap: 0,
        fontFamily,
        fontWeight: 900,
        textTransform: "uppercase",
        letterSpacing: "-0.01em",
        lineHeight: 1.02,
        transform: `translateY(${(1 - enter) * 34}px) scale(${(0.86 + enter * 0.14) * beat})`,
        opacity: enter,
      }}
    >
      {chunk.map((w, i) => {
        const said = frame >= w.start;
        const active = said && frame < (chunk[i + 1]?.start ?? hideAt);
        const p = pop(frame, w.start, fps, 10, 0.4);
        const size = w.key ? 112 : 92;
        return (
          <span
            key={i}
            style={{
              fontSize: size,
              color: said ? (w.key ? C.accent : C.white) : "rgba(255,255,255,0.42)",
              transform: `scale(${active ? 1 + (1 - p) * 0.22 : 1}) rotate(${w.key && active ? interpolate(p, [0, 1], [-4, 0], clamp) : 0}deg)`,
              display: "inline-block",
              textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 40px rgba(0,0,0,0.6)",
            }}
          >
            {w.text.replace(/,$/, "")}
          </span>
        );
      })}
    </div>
  );
};
