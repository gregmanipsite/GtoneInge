import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sfx, sfxLead, SFX } from "./sfx";

// Démo de la banque de sons : chaque son est placé pour que son pic tombe sur l'image qui bouge.
const WORDS = ["MIX", "MASTER", "SOUND"];
const WORD_AT = [20, 45, 70]; // frames où chaque mot apparaît
const RISER_END = 140; // la montée se termine sur le logo
const LOGO_AT = 140;

const Word: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 180 } });
  const out = interpolate(frame, [LOGO_AT - 12, LOGO_AT - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        fontFamily: "sans-serif", fontWeight: 900, fontSize: 150, color: "white", letterSpacing: 6,
        transform: `translateX(${(1 - s) * 700}px)`, opacity: Math.min(s, out),
      }}
    >
      {text}
    </div>
  );
};

export const SfxDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - LOGO_AT, fps, config: { damping: 9 } });
  const flash = interpolate(frame, [LOGO_AT, LOGO_AT + 8], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const riserStart = RISER_END - Math.round(SFX.riser_long.dur * fps);

  return (
    <AbsoluteFill style={{ background: "#0b0b10", justifyContent: "center", alignItems: "center" }}>
      {/* vinyle en fond, très bas */}
      <Audio src={sfx("vinyl_crackle")} volume={0.35} />

      {/* un whoosh par mot, pic calé sur l'arrivée (environ 4 frames après le départ du mouvement) */}
      {WORD_AT.map((at) => (
        <Sequence key={at} from={at + 4 - sfxLead("whoosh", fps)}>
          <Audio src={sfx("whoosh")} volume={0.9} />
        </Sequence>
      ))}

      {/* montée d'air qui finit pile sur le logo, puis impact grave + sub */}
      <Sequence from={riserStart}>
        <Audio src={sfx("riser_long")} volume={0.6} />
      </Sequence>
      <Sequence from={LOGO_AT - sfxLead("logo", fps)}>
        <Audio src={sfx("logo")} />
      </Sequence>
      <Sequence from={LOGO_AT - sfxLead("sub_drop", fps)}>
        <Audio src={sfx("sub_drop")} volume={0.7} />
      </Sequence>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {WORDS.map((w, i) => (
          <Word key={w} text={w} at={WORD_AT[i]} />
        ))}
      </div>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: frame >= LOGO_AT ? 1 : 0 }}>
        <div style={{ fontFamily: "sans-serif", fontWeight: 900, fontSize: 190, color: "white", transform: `scale(${0.6 + logo * 0.4})` }}>
          GTONE
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "white", opacity: frame >= LOGO_AT ? flash : 0 }} />
    </AbsoluteFill>
  );
};
