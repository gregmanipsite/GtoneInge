import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Emoji, EMOJI } from "./Emoji";
import { Driver, DynamicMic, Headphones } from "./Icons";
import { C, clamp, clipEnd, clipStart, EDIT, HELV, visible, voice, wordAt } from "./theme";

// Editorial / technical-drawing look: white line drawings, Helvetica, label tape.
// Clips: 0 cold open, 1-4 the class, 5-7 the demo, 8 the DJ tip.
const T = {
  bobine: wordAt("bobine", 1),
  rappelle: wordAt("rappelle", 1),
  leMicro: clipStart(2),
  micBobine: wordAt("bobine", 2),
  sm58: wordAt("sm58", 2),
  cuivre: wordAt("cuivre", 2),
  aimant: wordAt("l'aimant", 2),
  enceinte: wordAt("version", 2),
  recevoir: wordAt("recevoir", 3),
  emettre: wordAt("émettre", 3),
  casque: wordAt("casque-là", 4),
  chaque: wordAt("chaque", 4),
  systeme: wordAt("système", 4),
  dyn: wordAt("dynamique", 4),
  jack: wordAt("jack", 5),
  carte: wordAt("carte", 5),
  signal: wordAt("signal", 6, 1),
  gain: wordAt("gain", 6),
  monte: wordAt("monte", 7),
  entend: wordAt("m'entend", 7),
  dj: wordAt("dj", 8),
  branches: wordAt("branches", 8),
  marche: wordAt("marche", 8),
  body: EDIT.bodyFrames,
};

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
const rise = (frame: number, at: number, len = 10) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

const small: React.CSSProperties = {
  fontFamily: HELV,
  fontWeight: 500,
  fontSize: 24,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color: C.white,
};

const Tape: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <span
    style={{
      display: "inline-block",
      background: C.white,
      color: C.ink,
      fontFamily: HELV,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: "-0.02em",
      lineHeight: 1.05,
      padding: "0.04em 0.22em 0.08em",
      ...style,
    }}
  >
    {children}
  </span>
);

/** A figure in the top third, with a "FIG. n" legend. */
const Fig: React.FC<{ from: number; to: number; n: number; legend: string; children: React.ReactNode }> = ({ from, to, n, legend, children }) => {
  const frame = useCurrentFrame();
  const o = visible(frame, from, to, 10, 8);
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 215,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
        filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.85))",
      }}
    >
      {children}
      <div style={{ ...small, fontSize: 22, marginTop: 14, opacity: rise(frame, from + 6) }}>
        Fig. {n} — {legend}
      </div>
    </div>
  );
};

const Label: React.FC<{ text: string; at: number; style: React.CSSProperties; strong?: boolean }> = ({ text, at, style, strong }) => {
  const frame = useCurrentFrame();
  const o = rise(frame, at, 8);
  return (
    <div style={{ position: "absolute", opacity: o, ...style }}>
      {strong ? <Tape size={26}>{text}</Tape> : <span style={{ ...small, fontSize: 22, letterSpacing: "0.16em" }}>{text}</span>}
    </div>
  );
};

/* ---------- cold open ---------- */

const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const end = clipEnd(0);
  const o = visible(frame, -1, end + 2, 1, 6);
  if (o <= 0) return null;
  const words: { t: string; tape?: boolean }[] = [
    { t: "Je" }, { t: "montre" }, { t: "à" }, { t: "mes" }, { t: "élèves" }, { t: "comment" }, { t: "utiliser" },
  ];
  const tapes = ["un casque", "comme micro"];
  return (
    <div style={{ position: "absolute", top: 200, left: 72, right: 72, opacity: o }}>
      <div style={{ fontFamily: HELV, fontWeight: 500, fontSize: 60, lineHeight: 1.12, color: C.white, textShadow: "0 2px 14px rgba(0,0,0,0.7)" }}>
        {words.map((w, i) => {
          const p = rise(frame, i * 2, 8);
          return (
            <span key={i} style={{ display: "inline-block", marginRight: 16, opacity: p, transform: `translateY(${(1 - p) * 22}px)` }}>
              {w.t}
            </span>
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10, marginTop: 16 }}>
        {tapes.map((t, i) => {
          const p = rise(frame, 16 + i * 5, 9);
          return (
            <div key={t} style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>
              <Tape size={112}>{t}</Tape>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Rec: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= clipEnd(0)) return null;
  return (
    <div style={{ ...small, position: "absolute", top: 104, right: 72, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 20, height: 20, borderRadius: 10, background: C.rec, opacity: Math.floor(frame / 15) % 2 ? 0.25 : 1 }} />
      Rec
    </div>
  );
};

/* ---------- the class ---------- */

const membrane = (frame: number) => Math.sin(frame * 2.1) * voice(frame) * 9;

const FigSpeaker: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Fig from={T.bobine} to={clipEnd(1)} n={1} legend="Haut-parleur à bobine mobile">
      <div style={{ position: "relative", width: 900, height: 290, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <Driver width={540} draw={rise(frame, T.bobine, 22)} d={membrane(frame)} coilHot={frame > T.bobine + 8 ? 1 : 0} waves={voice(frame)} />
        <Label text="Membrane" at={T.bobine + 10} style={{ left: 40, top: 60 }} />
        <Label text="Bobine mobile" at={T.bobine + 4} style={{ left: 40, top: 178 }} strong />
        <Label text="Aimant" at={T.bobine + 16} style={{ right: 70, top: 238 }} />
      </div>
    </Fig>
  );
};

const FigMic: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Fig from={T.micBobine} to={T.enceinte + 4} n={2} legend="Micro dynamique (type SM58)">
      <div style={{ position: "relative", width: 940, height: 290, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <DynamicMic
          width={700}
          draw={rise(frame, T.micBobine, 22)}
          d={membrane(frame) * 0.6}
          coilHot={frame >= T.cuivre ? 1 : 0}
          magnetHot={frame >= T.aimant ? 1 : 0}
          waves={voice(frame)}
        />
        <Label text="Membrane" at={T.micBobine + 8} style={{ left: 40, top: 22 }} />
        <Label text="Bobine de cuivre" at={T.cuivre} style={{ left: 60, top: 236 }} strong />
        <Label text="Aimant" at={T.aimant} style={{ left: 300, top: 22 }} strong />
        <Label text="ex. Shure SM58" at={T.sm58} style={{ right: 40, top: 40 }} />
        <Label text="Signal" at={T.micBobine + 16} style={{ right: 30, top: 180 }} />
      </div>
    </Fig>
  );
};

const Flow: React.FC<{ at: number; label: string; width?: number }> = ({ at, label, width = 150 }) => {
  const frame = useCurrentFrame();
  const o = rise(frame, at, 8);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: o }}>
      <svg width={width} height={30} style={{ overflow: "visible" }}>
        <path d={`M4 15 H${width - 10}`} stroke={C.white} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={-frame * 1.6} />
        <path d={`M${width - 22} 4 L${width - 6} 15 L${width - 22} 26`} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <span style={{ ...small, fontSize: 20 }}>{label}</span>
    </div>
  );
};

const FigBoth: React.FC = () => {
  const frame = useCurrentFrame();
  const eq = rise(frame, T.enceinte + 6, 10);
  const unit = (rot: number, draw: number) => (
    <div style={{ width: 190, height: 330, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `rotate(${rot}deg)` }}>
        <Driver width={340} draw={draw} d={membrane(frame) * 0.6} coilHot={0} waves={0} />
      </div>
    </div>
  );
  return (
    <Fig from={T.enceinte} to={clipEnd(3)} n={3} legend="Même principe, dans les deux sens">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Flow at={T.recevoir} label="Son" width={100} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ height: 330, display: "flex", alignItems: "center" }}>
            <DynamicMic width={300} draw={1} d={membrane(frame) * 0.5} coilHot={0} magnetHot={0} waves={voice(frame)} />
          </div>
          <Tape size={28}>Micro</Tape>
        </div>
        <Flow at={T.recevoir + 10} label="Signal" width={90} />
        <div style={{ fontFamily: HELV, fontWeight: 300, fontSize: 90, color: C.white, opacity: eq, margin: "0 6px" }}>=</div>
        <Flow at={T.emettre} label="Signal" width={90} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          {unit(90, rise(frame, T.enceinte, 18))}
          <Tape size={28}>Enceinte</Tape>
        </div>
        <Flow at={T.emettre + 10} label="Son" width={100} />
      </div>
    </Fig>
  );
};

const FigHeadphones: React.FC = () => {
  const frame = useCurrentFrame();
  const l = frame >= T.chaque ? ((frame - T.chaque) % 24) / 24 : 0;
  const r = frame >= T.chaque + 12 ? ((frame - T.chaque - 12) % 24) / 24 : 0;
  const sys = rise(frame, T.systeme, 14);
  const stamp = rise(frame, T.dyn - 2, 8);
  return (
    <Fig from={T.casque} to={clipEnd(4)} n={4} legend="Dans chaque écouteur, le même système">
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 30, height: 290 }}>
        <Headphones size={230} draw={rise(frame, T.casque, 18)} pulse={[l, r]} />
        <div style={{ fontFamily: HELV, fontWeight: 300, fontSize: 90, color: C.white, opacity: sys }}>=</div>
        <div style={{ opacity: sys }}>
          <Driver width={330} draw={sys} d={membrane(frame)} coilHot={0} waves={0} />
        </div>
        {stamp > 0 && (
          <div style={{ position: "absolute", left: "50%", bottom: -150, transform: `translateX(-50%)`, clipPath: `inset(0 ${(1 - stamp) * 100}% 0 0)`, whiteSpace: "nowrap" }}>
            <Tape size={58}>Casque = micro dynamique</Tape>
          </div>
        )}
      </div>
    </Fig>
  );
};

/* ---------- the demo ---------- */

const FigJack: React.FC = () => {
  const frame = useCurrentFrame();
  const plug = rise(frame, T.jack, 14);
  const box = rise(frame, T.carte, 10);
  return (
    <Fig from={T.jack} to={clipEnd(5)} n={5} legend="Le casque branché en entrée">
      <div style={{ display: "flex", alignItems: "center", gap: 26, height: 200 }}>
        <svg width={360} height={80} style={{ overflow: "visible", transform: `translateX(${(1 - plug) * -80}px)`, opacity: plug }}>
          <path d="M0 40 H90" stroke={C.white} strokeWidth={6} strokeLinecap="round" />
          <rect x={90} y={16} width={120} height={48} rx={6} fill="none" stroke={C.white} strokeWidth={5} />
          <rect x={210} y={28} width={120} height={24} fill={C.white} />
          <path d="M258 26 V54 M300 26 V54" stroke={C.ink} strokeWidth={5} />
          <path d="M330 28 L352 40 L330 52 Z" fill={C.white} />
        </svg>
        <div style={{ opacity: box, transform: `scale(${0.9 + box * 0.1})`, border: `4px solid ${C.white}`, padding: "16px 26px", textAlign: "center" }}>
          <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 42, color: C.white }}>Carte son</div>
          <div style={{ ...small, fontSize: 22, marginTop: 6 }}>Entrée 1 · micro</div>
        </div>
      </div>
      <div style={{ ...small, fontSize: 26, marginTop: 4, opacity: plug }}>Jack TRS</div>
    </Fig>
  );
};

const FigMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const gain = interpolate(frame, [T.gain - 4, T.gain + 10, T.monte, T.monte + 14], [0.4, 0.72, 0.72, 1], clamp);
  const level = Math.min(1, voice(frame) * gain * 1.15);
  const segs = 24;
  const lit = Math.round(level * segs);
  const knob = interpolate(gain, [0, 1], [-135, 120]);
  return (
    <Fig from={clipStart(6)} to={clipEnd(7)} n={6} legend="Le signal arrive dans la carte son">
      <div style={{ display: "flex", alignItems: "center", gap: 40, height: 220 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <svg width={130} height={130}>
            <circle cx={65} cy={65} r={56} fill="none" stroke={C.white} strokeWidth={4} />
            <path d="M65 65 V18" stroke={C.white} strokeWidth={8} strokeLinecap="round" transform={`rotate(${knob} 65 65)`} />
          </svg>
          <span style={{ ...small, fontSize: 20 }}>Gain</span>
        </div>
        <div style={{ width: 640 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ ...small, fontSize: 22 }}>In 1 — casque</span>
            {frame >= T.entend ? <Tape size={30}>On m'entend</Tape> : frame >= T.signal ? <Tape size={30}>Signal ✓</Tape> : null}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {Array.from({ length: segs }).map((_, i) => (
              <div key={i} style={{ flex: 1, height: 70, background: i >= segs - 3 ? C.rec : C.white, opacity: i < lit ? 1 : 0.16 }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, ...small, fontSize: 18, letterSpacing: "0.08em" }}>
            {["-60", "-30", "-18", "-6", "0 dB"].map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </Fig>
  );
};

/* ---------- DJ tip ---------- */

const DjSteps: React.FC = () => {
  const frame = useCurrentFrame();
  const o = visible(frame, clipStart(8), T.body, 8, 8);
  if (o <= 0) return null;
  const steps = [
    { n: "01", t: "Pas de micro ?", at: T.dj },
    { n: "02", t: "Casque → entrée micro", at: T.branches - 4 },
    { n: "03", t: "Ça marche.", at: T.marche - 2, tape: true },
  ];
  return (
    <div style={{ position: "absolute", top: 225, left: 72, right: 72, opacity: o, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.85))" }}>
      {steps.map((s) => {
        const p = rise(frame, s.at, 9);
        return (
          <div key={s.n} style={{ display: "flex", alignItems: "baseline", gap: 24, marginBottom: 18, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            <span style={{ ...small, fontSize: 26 }}>{s.n}</span>
            {s.tape ? <Tape size={64}>{s.t}</Tape> : <span style={{ fontFamily: HELV, fontWeight: 700, fontSize: 64, color: C.white, letterSpacing: "-0.02em" }}>{s.t}</span>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- frame chrome ---------- */

const Chrome: React.FC = () => {
  const frame = useCurrentFrame();
  const section =
    frame < clipEnd(0) ? null : frame < clipEnd(4) ? "Le cours" : frame < clipEnd(7) ? "La démo" : frame < T.body ? "Astuce DJ" : null;
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 6, width: `${(frame / EDIT.totalFrames) * 100}%`, background: C.white, opacity: 0.85 }} />
      {frame < T.body && (
        <div style={{ ...small, position: "absolute", top: 104, left: 72, fontSize: 26, letterSpacing: "0.34em", display: "flex", gap: 22 }}>
          <span style={{ fontWeight: 700 }}>GTONE</span>
          {section && <span style={{ opacity: 0.75 }}>— {section}</span>}
        </div>
      )}
    </>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const f = frame - T.body;
  if (f < -8) return null;
  const o = interpolate(f, [-8, 4], [0, 1], clamp);
  const line = rise(frame, T.body + 10, 18);
  return (
    <AbsoluteFill style={{ background: C.ink, opacity: o, justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 170, color: C.white, letterSpacing: `${interpolate(line, [0, 1], [0.5, 0.3])}em`, marginRight: "-0.3em" }}>GTONE</div>
      <div style={{ width: 560 * line, height: 3, background: C.white, margin: "30px 0" }} />
      <div style={{ ...small, fontSize: 32, letterSpacing: "0.4em", opacity: line }}>Ingénieur du son</div>
      <div style={{ fontFamily: HELV, fontWeight: 500, fontSize: 38, color: C.white, marginTop: 110, opacity: rise(frame, T.body + 30, 10) }}>
        Abonne-toi pour d'autres astuces
      </div>
    </AbsoluteFill>
  );
};

const EMOJI_X = 800;
const EMOJI_Y = 660;

export const Graphics: React.FC = () => (
  <AbsoluteFill>
    <Rec />
    <ColdOpen />
    <FigSpeaker />
    <FigMic />
    <FigBoth />
    <FigHeadphones />
    <FigJack />
    <FigMeter />
    <DjSteps />
    <Emoji code={EMOJI.eyes} at={clipEnd(0) - 70} dur={66} x={EMOJI_X} y={EMOJI_Y} />
    <Emoji code={EMOJI.thinking} at={T.rappelle} x={EMOJI_X} y={EMOJI_Y} />
    <Emoji code={EMOJI.bulb} at={T.leMicro} x={EMOJI_X} y={EMOJI_Y} />
    <Emoji code={EMOJI.mindBlown} at={T.dyn} dur={56} x={EMOJI_X} y={EMOJI_Y} />
    <Emoji code={EMOJI.check} at={T.signal} x={EMOJI_X} y={EMOJI_Y} />
    <Emoji code={EMOJI.clap} at={T.entend} x={EMOJI_X} y={EMOJI_Y} />
    <Emoji code={EMOJI.cool} at={T.marche} dur={60} x={EMOJI_X} y={EMOJI_Y} />
    <Chrome />
    <Outro />
  </AbsoluteFill>
);
