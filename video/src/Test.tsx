import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Short check that the render pipeline works: animated title + pulsing bars.
export const Test: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#0b0b10", justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-end", height: 300, marginBottom: 80 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 34,
              height: 60 + Math.abs(Math.sin(frame / 6 + i)) * 240,
              background: `hsl(${200 + i * 10}, 90%, 60%)`,
              borderRadius: 8,
            }}
          />
        ))}
      </div>
      <h1 style={{ color: "white", fontFamily: "sans-serif", fontSize: 130, transform: `scale(${scale})`, opacity, margin: 0 }}>
        GTONE
      </h1>
    </AbsoluteFill>
  );
};
