import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, pop } from "./theme";

// Google Noto animated emoji (CC BY 4.0), downloaded to public/assets/emoji/<codepoint>.json
export const EMOJI = {
  thinking: "1f914",
  bulb: "1f4a1",
  mindBlown: "1f92f",
  eyes: "1f440",
  check: "2705",
  clap: "1f44f",
  cool: "1f60e",
  fire: "1f525",
  plug: "1f50c",
  wow: "1f62e",
} as const;

const Pop: React.FC<{ data: LottieAnimationData; size: number; dur: number }> = ({ data, size, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, 0, fps, 11, 0.5);
  const out = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  return (
    <div style={{ width: size, height: size, transform: `scale(${p * out})`, filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.45))" }}>
      <Lottie animationData={data} loop />
    </div>
  );
};

export const Emoji: React.FC<{ code: string; at: number; dur?: number; size?: number; x: number; y: number }> = ({
  code,
  at,
  dur = 50,
  size = 190,
  x,
  y,
}) => {
  const [data, setData] = useState<LottieAnimationData | null>(null);
  const [handle] = useState(() => delayRender(`emoji ${code}`));
  useEffect(() => {
    fetch(staticFile(`assets/emoji/${code}.json`))
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        continueRender(handle);
      });
  }, [code, handle]);
  if (!data) return null;
  return (
    <Sequence from={at} durationInFrames={dur} layout="none">
      <div style={{ position: "absolute", left: x, top: y }}>
        <Pop data={data} size={size} dur={dur} />
      </div>
    </Sequence>
  );
};
