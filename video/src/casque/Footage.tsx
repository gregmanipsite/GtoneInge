import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, EDIT, pop, type Clip } from "./theme";

const RUSH = staticFile("assets/rush_smooth.mp4");

// Alternating framings hide the jump cuts: wide, tight, wide, tight...
const ZOOMS = [1.0, 1.1, 1.0, 1.08, 1.12];

const Shot: React.FC<{ clip: Clip; index: number }> = ({ clip, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = ZOOMS[index % ZOOMS.length];
  // Snap-in on the cut, then a slow push for the rest of the shot.
  const snap = index === 0 ? 1 : pop(frame, 0, fps, 16, 0.5);
  const push = interpolate(frame, [0, clip.duration], [0, 0.035], clamp);
  const scale = base + push + (1 - snap) * 0.07;
  const blur = index === 0 ? 0 : interpolate(frame, [0, 4], [6, 0], clamp);

  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 30%" }}>
      <OffthreadVideo
        src={RUSH}
        muted
        trimBefore={clip.srcFrom}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: `contrast(1.07) saturate(1.06) brightness(1.02) blur(${blur}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Short light flash + streak on every cut. */
const CutFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [0, 5], [0.32, 0], clamp);
  const x = interpolate(frame, [0, 7], [-400, 1400], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "white", opacity: flash, mixBlendMode: "screen" }} />
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: x,
          width: 260,
          transform: "skewX(-18deg)",
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)",
          opacity: interpolate(frame, [0, 7], [1, 0], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

export const Footage: React.FC<{ flashes?: boolean }> = ({ flashes = true }) => (
  <AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
    {EDIT.clips.map((c, i) => (
      <Sequence key={i} from={c.from} durationInFrames={c.duration}>
        <Shot clip={c} index={i} />
      </Sequence>
    ))}
    {/* Legibility gradients: titles on top, captions lower-middle. */}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 26%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0.6) 100%)",
      }}
    />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,0.55)" }} />
    {flashes && EDIT.clips.slice(1).map((c, i) => (
      <Sequence key={i} from={c.from} durationInFrames={8}>
        <CutFlash />
      </Sequence>
    ))}
  </AbsoluteFill>
);
