import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { ANTON, backOut, beat, BODY, Burst, clamp, Dots, ease, head, Heart, kick, Leaf, Marquee, P, pop, Rain, Rays, shake, Shot, Singer, Slam, TOTAL } from "./kit";

const DROP = 300; // la chanteuse détourée descend de 300 px : place au titre au-dessus de sa tête
const inv = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

/** Chanteuse en autocollant, avec zoom autour du visage et rebond sur les temps. */
export const Star: React.FC<{ f: number; dy?: number; dx?: number; zoom?: number; rot?: number; layer?: "stk" | "cut"; bump?: number; filter?: string }> = ({
  f, dy = DROP, dx = 0, zoom = 1.04, rot = 0, layer = "stk", bump = 0.035, filter,
}) => {
  const h = head(f);
  return <Singer layer={layer} f={f} style={{ transformOrigin: `${h.x}px ${h.y + 250}px`, transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${zoom * (1 + bump * kick(f))})`, filter }} />;
};

/* 0 — Cœur : accroche, titre visible dès la première image */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const k = kick(f, 4);
  return (
    <AbsoluteFill style={{ background: P.pink }}>
      <Rays a={P.pink} b="#ff4fa8" speed={1.4} cy={45} />
      <Dots color="#c4005f" opacity={0.7} />
      <div style={{ position: "absolute", left: 540, top: 900, transform: `translate(-50%,-50%) rotate(-6deg) scale(${0.95 + 0.16 * k + ease(f, 0, 12) * 0.08})` }}>
        <Heart size={1050} color={P.red} sw={3} />
      </div>
      <Rain n={14} seed="hh" from={-40} speed={24} up render={(i, r) => <Heart size={60 + r * 90} color={i % 2 ? P.yellow : P.white} stroke={P.ink} sw={6} />} />
      <Slam at={-20} size={290} y={285} rot={-5} shadow={P.blue} sw={28}>L’olivier</Slam>
      <Star f={f} dy={360} zoom={1.06 + ease(f, 0, beat(3), 0, 0.06, Easing.linear)} />
      <Rain n={6} seed="hf" from={-40} speed={34} up edges render={(i, r) => <Heart size={110 + r * 90} color={i % 2 ? P.yellow : P.white} stroke={P.ink} sw={6} />} />
    </AbsoluteFill>
  );
};

/* 1 — « J'ai des cœurs » : un fond et un cadrage différents à chaque temps */
export const Hearts: React.FC = () => {
  const f = useCurrentFrame();
  const b = Math.floor((f - beat(3)) / 19.2);
  const at = beat(3 + b);
  const z = ease(f, at, at + 7, 0.35, 0);
  const sh = shake(f, at, 16);
  if (b % 2 === 1)
    return (
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.04)` }}>
        <Shot f={f} zoom={(b === 1 ? 1.7 : 1.35) + z + (f - at) * 0.004} rot={b === 1 ? -4 : 4} />
        <Slam at={at} size={b === 1 ? 215 : 240} y={b === 1 ? 1175 : 1130} rot={b === 1 ? 5 : -6} color={P.yellow} shadow={P.pink}>{b === 1 ? "Des cœurs" : "Encore !"}</Slam>
      </AbsoluteFill>
    );
  const bg = b === 0 ? P.blue : P.yellow;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {[200, 520, 840, 1160, 1480].map((y, i) => <Marquee key={y} text="CŒUR ♥" y={y} size={290} color={b === 0 ? "#3d4dff" : "#ffc400"} dir={i % 2 ? 1 : -1} />)}
      <Star f={f} dy={260} zoom={1.12 + z} rot={b === 0 ? 3 : -3} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const p = pop(f, at + i * 2, 7);
        const a = -2.7 + i * 0.38;
        return <div key={i} style={{ position: "absolute", left: 430 + Math.cos(a) * 470 * p, top: 780 + Math.sin(a) * 560 * p, transform: `translate(-50%,-50%) scale(${p}) rotate(${(i - 3) * 12}deg)` }}><Heart size={150} color={b === 0 ? P.pink : P.red} stroke={P.white} sw={9} /></div>;
      })}
    </AbsoluteFill>
  );
};

/* 2 — L'appel : ondes sonores qui partent du casque, spectre circulaire animé par la vraie musique */
export const Call: React.FC<{ spec: number[][] }> = ({ spec }) => {
  const f = useCurrentFrame();
  const s0 = beat(7);
  const h = head(f);
  const step = f < beat(10) ? 1.06 : f < beat(12) ? 1.22 : 1.42;
  const at = f < beat(10) ? s0 : f < beat(12) ? beat(10) : beat(12);
  const zoom = step + ease(f, at, at + 8, 0.16, 0);
  const cx = h.x + 10, cy = 760;
  const bands = spec[Math.min(f, spec.length - 1)];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #2f3cff, ${P.night} 62%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 9 }, (_, i) => {
          const born = beat(7 + i * 1) - 12;
          const age = f - born;
          if (age < 0 || age > 62) return null;
          return <circle key={i} cx={cx} cy={cy} r={240 + age * 19} fill="none" stroke={i % 3 === 0 ? P.pink : i % 3 === 1 ? P.yellow : P.ice} strokeWidth={34 * (1 - age / 62)} opacity={1 - age / 62} />;
        })}
        {Array.from({ length: 72 }, (_, i) => {
          const v = bands[i < 36 ? i : 71 - i] ?? 0;
          const a = (i / 72) * Math.PI * 2 - Math.PI / 2;
          const r0 = 400 * (zoom / 1.06) ** 0.6, r1 = r0 + 20 + v * 330;
          return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={P.white} strokeWidth={15} strokeLinecap="round" />;
        })}
      </svg>
      <Star f={f} dy={760 - h.y} zoom={zoom} layer="cut" bump={0.02} filter="drop-shadow(0 0 26px rgba(143,227,255,.9))" />
    </AbsoluteFill>
  );
};

/* 3 — « Résonner dans toute la ville » : échos décalés dans le temps + ville qui sort du sol */
const Tint: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {[["tPink", P.pink], ["tYellow", P.yellow], ["tIce", P.ice], ["tBlue", P.blue]].map(([id, c]) => (
      <filter key={id} id={id} colorInterpolationFilters="sRGB"><feFlood floodColor={c} /><feComposite in2="SourceAlpha" operator="in" /></filter>
    ))}
  </svg>
);
export const City: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(14), v = beat(17);
  const grow = ease(f, a, a + 14);
  const sh = shake(f, v, 26);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#5a17d8, #ff1a8c 75%)", overflow: "hidden" }}>
      <Tint />
      <Dots color="#ffffff" opacity={0.22} from="top" />
      {f >= a && [0, 1, 2, 3].map((i) => {
        const p = ease(f, a + i * 4, a + i * 4 + 16);
        return <Slam key={i} at={a + i * 4} size={300} y={300 + i * 215 * p} rot={-5} color="transparent" stroke={[P.white, P.yellow, P.ice, P.pink][i]} sw={7} from={1.4}>Résonne</Slam>;
      })}
      {/* immeubles */}
      {Array.from({ length: 11 }, (_, i) => {
        const side = Math.abs(i - 5) / 5, H = 700 + side * 750 + random(`b${i}`) * 260, w = 150;
        const p = ease(f, v - 6 + (i % 4) * 2, v + 6 + (i % 4) * 2, 0, 1, backOut);
        const dark = i % 2 ? "#120a4a" : "#1d1170";
        return (
          <div key={i} style={{ position: "absolute", left: i * 104 - 40, bottom: 0, width: w, height: H * p * (1 + 0.05 * kick(f)), background: dark, borderTop: `10px solid ${i % 3 ? P.yellow : P.ice}` }}>
            <div style={{ position: "absolute", inset: "34px 20px 0", backgroundImage: `linear-gradient(${P.yellow} 26px, transparent 26px)`, backgroundSize: "44px 58px", maskImage: "linear-gradient(90deg, black 28px, transparent 28px 42px, black 42px 70px, transparent 70px 84px, black 84px)", opacity: 0.55 + 0.45 * kick(f) }} />
          </div>
        );
      })}
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px)` }}>
        {[["tYellow", 15, 1.5], ["tPink", 10, 1.34], ["tIce", 5, 1.19]].map(([id, lag, z]) => (
          <Star key={id} f={f - (lag as number)} layer="cut" zoom={1 + ((z as number) - 1) * grow} dy={330} bump={0.05} filter={`url(#${id})`} />
        ))}
        <Star f={f} dy={330} zoom={1.04} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 4 — Salaaaaam : le mot s'allonge tant que la note tient */
export const Salam: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(20), hit = 397, aley = 421;
  const n = Math.max(1, Math.min(9, Math.floor((f - hit) / 2.6)));
  const word = `SAL${"A".repeat(n)}M`;
  const size = Math.min(400, 1880 / word.length);
  const sh = shake(f, aley, 26);
  return (
    <AbsoluteFill style={{ background: P.yellow, transform: `translate(${sh.x}px,${sh.y}px) scale(1.03)` }}>
      <Rays a={P.yellow} b="#ffb800" speed={-1.8} n={18} cy={42} />
      <Dots color="#ff8a00" opacity={0.6} />
      {/* CD des années 2000 */}
      <div style={{ position: "absolute", left: 540, top: 780, transform: `translate(-50%,-50%) scale(${pop(f, a, 12)}) rotate(${f * 7}deg)`, width: 1000, height: 1000, borderRadius: "50%",
        background: `radial-gradient(circle, ${P.yellow} 0 9%, #ddd 9.5% 12%, transparent 12.5%), conic-gradient(#f6f7ff,#9fd8ff,#ffc3f1,#fff7b0,#c6ffd9,#f6f7ff,#9fb8ff,#ffc3f1,#fff,#c6fff6,#f6f7ff)`, border: `12px solid ${P.white}`, boxShadow: "0 24px 0 rgba(0,0,0,.18)" }} />
      <Star f={f} dy={330} zoom={1.05 + (f >= hit ? ease(f, hit, aley, 0, 0.12) : 0)} rot={f >= hit ? Math.sin(f * 1.7) * 0.7 : 0} />
      <Slam at={hit} size={size} y={330} rot={-4} color={P.white} shadow={P.pink} sw={26} from={1.8}>{word}</Slam>
      <Burst at={aley} x={560} y={1230} r={285} size={108} rot={-8}>Aley<br />koumou !!</Burst>
      <Burst at={aley + 12} x={205} y={985} r={165} size={58} color={P.blue} rot={-12} spikes={14}>Année<br />2000</Burst>
    </AbsoluteFill>
  );
};

/* 5 — « Les gens que j'ai aimés » : coupes sèches puis pluie de polaroids */
const PHOTOS = [[40, 250, 560, -11], [900, 830, 640, 9], [170, 270, 1180, 8], [410, 830, 1220, -8], [640, 540, 420, 4]];
const Polaroid: React.FC<{ f: number; w: number; tint: string }> = ({ f, w, tint }) => (
  <div style={{ width: w, padding: w * 0.05, paddingBottom: w * 0.17, background: P.white, boxShadow: "0 26px 50px rgba(0,0,0,.45)" }}>
    <div style={{ position: "relative", width: "100%", height: w * 0.98, overflow: "hidden", background: tint }}>
      <Singer layer="cut" f={f} style={{ width: w * 1.0, height: (w * 1920) / 1080, left: -w * 0.03, top: w * 0.02 }} />
    </div>
  </div>
);
export const Loved: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(24), ph = beat(27);
  if (f < ph) {
    const i = Math.floor((f - a) / 9.6), at = Math.round(a + i * 9.6);
    const zooms = [1.15, 1.75, 1.3, 2.05, 1.15, 1.6], rots = [0, -5, 4, 0, -4, 6];
    const sh = shake(f, a, 34, 14);
    return (
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.05)` }}>
        <Shot f={f} zoom={zooms[i % 6] + ease(f, at, at + 6, 0.3, 0)} rot={rots[i % 6]} filter={i % 3 === 1 ? "saturate(1.5) contrast(1.15)" : undefined} />
        {i % 3 === 1 && <AbsoluteFill style={{ background: "linear-gradient(200deg, rgba(255,26,140,.55), transparent 45%, rgba(27,45,255,.6))", mixBlendMode: "screen" }} />}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: P.blue }}>
      <Rays a={P.blue} b="#3a4bff" cy={45} />
      {PHOTOS.map(([src, x, y, r], i) => {
        const at = ph - 4 + i * 5, p = ease(f, at, at + 8, 0, 1, Easing.out(Easing.cubic));
        if (f < at) return null;
        return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${2.4 - 1.4 * p}) rotate(${r + (1 - p) * 40}deg)`, opacity: Math.min(1, p * 3) }}><Polaroid f={src} w={470} tint={[P.pink, P.yellow, P.leaf, P.orange, P.ice][i]} /></div>;
      })}
      <div style={{ position: "absolute", left: 540, top: 850, transform: `translate(-50%,-50%) rotate(-3deg) scale(${ease(f, ph + 14, ph + 23, 2.2, 1) * (1 + 0.03 * kick(f))})`, opacity: f < ph + 14 ? 0 : 1 }}>
        <Polaroid f={f} w={720} tint={P.pink} />
      </div>
      <Slam at={554} size={230} y={1215} rot={-5} color={P.white} shadow={P.pink}>Aimés</Slam>
    </AbsoluteFill>
  );
};

/* 6 — « Le chemin de ma maison » : la route défile, puis elle chante à la fenêtre */
const House: React.FC<{ f: number; at: number; wall: string; roof: string }> = ({ f, at, wall, roof }) => {
  const h = pop(f, at, 9), r = ease(f, at + 5, at + 12, -900, 0, Easing.out(Easing.back(1.5)));
  const hd = head(f);
  return (
    <div style={{ position: "absolute", left: 540, top: 1010, transform: `translate(-50%,-50%) scale(${1 + 0.03 * kick(f)})` }}>
      <div style={{ position: "relative", width: 860, height: 900, transform: `scaleY(${h}) scaleX(${2 - h})`, transformOrigin: "50% 100%", background: wall, border: `16px solid ${P.ink}` }}>
        <div style={{ position: "absolute", left: 114, top: 70, width: 600, height: 640, overflow: "hidden", border: `22px solid ${P.white}`, outline: `12px solid ${P.ink}`, background: P.ice }}>
          <Singer layer="bg" f={f} style={{ transformOrigin: "0 0", transform: `translate(${278 - hd.x * 0.8}px,${300 - hd.y * 0.8}px) scale(.8)` }} />
        </div>
        <div style={{ position: "absolute", left: 74, top: 722, width: 680, height: 60, background: P.orange, border: `12px solid ${P.ink}` }} />
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 84 + i * 74, top: 650, transform: `rotate(${-50 - i * 8}deg) scale(${pop(f, at + 12 + i, 7)})` }}><Leaf size={120} color={i % 2 ? P.leaf : P.olive} /></div>)}
      </div>
      <svg width={1160} height={440} viewBox="0 0 1160 440" style={{ position: "absolute", left: -150, top: -400, transform: `translateY(${r}px)`, overflow: "visible" }}>
        <rect x={820} y={40} width={120} height={240} fill={wall} stroke={P.ink} strokeWidth={16} />
        <path d="M580 20 L1140 420 H20Z" fill={roof} stroke={P.ink} strokeWidth={18} strokeLinejoin="round" />
        <circle cx={580} cy={250} r={58} fill={P.yellow} stroke={P.ink} strokeWidth={14} />
      </svg>
    </div>
  );
};
/** Cabriolet vu de face : la carrosserie cache le bas du détourage. */
export const Car: React.FC<{ f: number; t: number; at: number }> = ({ f, t, at }) => {
  const h = head(f);
  const z = 0.74, steer = Math.sin(t / 8);
  const bump = Math.abs(Math.sin(t * 0.9)) * 9 + 14 * kick(f);
  const s = ease(f, at - 2, at + 14, 0.25, 1, Easing.out(Easing.back(1.4)));
  const wheel = (x: number) => <div style={{ position: "absolute", left: x, top: 470, width: 150, height: 190, borderRadius: 40, background: P.ink, transform: `rotate(${steer * 9}deg)` }} />;
  return (
    <div style={{ position: "absolute", left: 540 + steer * 46, top: 1010, transform: `translateX(-50%) rotate(${steer * 3}deg) scale(${s})`, transformOrigin: "50% 60%", width: 960, height: 620 }}>
      {wheel(40)}{wheel(770)}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-bump}px)` }}>
        <div style={{ position: "absolute", left: 0, top: -900, width: 960, height: 1250, overflow: "hidden" }}><Singer layer="stk" f={f} style={{ transformOrigin: "0 0", transform: `translate(${interpolate(480 - h.x * z, [40, 920 - 1080 * z], [40, 920 - 1080 * z], clamp)}px,${570 - h.y * z}px) scale(${z})` }} /></div>
        <div style={{ position: "absolute", left: 0, top: 120, width: 960, height: 1100, overflow: "hidden", clipPath: "inset(0 0 660px 0 round 130px 130px 70px 70px)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 440, boxSizing: "border-box", borderRadius: "130px 130px 70px 70px", background: P.red, border: `18px solid ${P.ink}` }} />
          <div style={{ position: "absolute", left: 200, top: 18, width: 560, height: 120, background: "#ff5a5a", borderRadius: "0 0 90px 90px" }} />
          <div style={{ position: "absolute", left: 270, top: 205, width: 420, height: 100, borderRadius: 30, background: P.ink, border: `12px solid ${P.white}`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: 320, top: 330, width: 320, height: 76, background: P.white, border: `10px solid ${P.ink}`, boxSizing: "border-box", borderRadius: 12, fontFamily: ANTON, fontSize: 46, lineHeight: "56px", textAlign: "center", letterSpacing: "0.14em", color: P.ink }}>OLIVIER</div>
          {[70, 730].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 150, width: 160, height: 160, boxSizing: "border-box", borderRadius: "50%", background: P.yellow, border: `14px solid ${P.ink}`, boxShadow: `0 0 ${40 + 70 * kick(f)}px ${P.yellow}` }} />)}
        </div>
      </div>
    </div>
  );
};
export const Home: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(30), hm = beat(34);
  const sky = f < hm ? "#43c9ff" : "#ffcf33";
  const t = f - a;
  return (
    <AbsoluteFill style={{ background: sky, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 640, top: 110, width: 330, height: 330, borderRadius: "50%", background: f < hm ? P.yellow : P.orange, border: `14px solid ${P.white}`, transform: `scale(${pop(f, a, 10)})` }} />
      {f < hm ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <path d="M-100 980 Q250 760 560 940 T1200 860 V1920 H-100Z" fill="#0c9b4b" />
            <path d="M-100 1080 Q300 940 700 1060 T1200 1010 V1920 H-100Z" fill={P.green} />
            <path d="M500 1010 L620 1010 L1250 1920 L-170 1920Z" fill={P.ink} />
            {Array.from({ length: 8 }, (_, i) => {
              const q = ((i / 8 + t * 0.028) % 1) ** 2.2, q2 = q + 0.055 * (q * 3 + 0.1);
              const y1 = 1010 + q * 910, y2 = 1010 + q2 * 910, w1 = 5 + q * 42, w2 = 5 + q2 * 42;
              return <path key={i} d={`M${558 - w1} ${y1} H${558 + w1} L${556 + w2} ${y2} H${556 - w2}Z`} fill={P.yellow} />;
            })}
            {Array.from({ length: 8 }, (_, i) => {
              const q = ((i / 8 + t * 0.028) % 1) ** 2.2, side = i % 2 ? 1 : -1, s = 0.12 + q * 2.6;
              return <g key={i} transform={`translate(${560 + side * (110 + q * 900)},${1010 + q * 800}) scale(${s})`}><rect x={-12} y={-50} width={24} height={80} fill="#6b3a12" /><circle cy={-120} r={95} fill={i % 3 ? P.olive : P.leaf} stroke={P.ink} strokeWidth={9} /></g>;
            })}
          </svg>
          <Car f={f} t={t} at={a} />
        </>
      ) : (
        <>
          <AbsoluteFill style={{ top: 1380, background: P.green, borderTop: `16px solid ${P.ink}` }} />
          <House f={f} at={hm} wall={P.pink} roof={P.blue} />
        </>
      )}
      <Slam at={664} size={240} y={1410} rot={-4} color={P.yellow} shadow={P.pink}>Maison</Slam>
    </AbsoluteFill>
  );
};

/* 7 — « Au rythme des saisons » : une saison par temps fort */
const SEASONS = [
  { t: "Printemps", a: "#ff9ad0", b: "#ffc1e3", c: P.green, r: (i: number, r: number) => <Leaf size={50 + r * 50} color={i % 2 ? P.white : "#ff4fa0"} /> },
  { t: "Été", a: "#ffd000", b: "#ffe75a", c: P.red, r: (_: number, r: number) => <div style={{ width: 40 + r * 60, height: 40 + r * 60, borderRadius: "50%", background: P.orange, border: `8px solid ${P.white}` }} /> },
  { t: "Automne", a: "#ff6a00", b: "#ff8c2e", c: P.yellow, r: (i: number, r: number) => <Leaf size={90 + r * 90} color={["#8a2b00", "#ffd000", "#d43100"][i % 3]} /> },
  { t: "Hiver", a: "#3aa0ff", b: "#74c2ff", c: P.white, r: (_: number, r: number) => (
    <svg width={70 + r * 60} height={70 + r * 60} viewBox="-50 -50 100 100">{[0, 60, 120].map((q) => <path key={q} d="M0 -46 V46 M-14 -36 L0 -22 L14 -36 M-14 36 L0 22 L14 36" transform={`rotate(${q})`} stroke="white" strokeWidth={9} fill="none" strokeLinecap="round" />)}</svg>
  ) },
];
export const Season: React.FC<{ i: number; at: number; text?: boolean; zoom?: number; children?: React.ReactNode }> = ({ i, at, text = true, zoom = 1.05, children }) => {
  const f = useCurrentFrame();
  const s = SEASONS[i];
  return (
    <AbsoluteFill style={{ background: s.a, overflow: "hidden" }}>
      <Rays a={s.a} b={s.b} speed={i % 2 ? 1.6 : -1.6} cy={42} />
      <Rain n={20} seed={s.t} from={at - 60} speed={i === 2 ? 26 : 18} render={s.r} />
      {children}
      <Star f={f} dy={320} zoom={zoom + ease(f, at, at + 7, 0.28, 0)} rot={[3, -3, 2, -2][i]} />
      <Rain n={9} seed={`${s.t}av`} from={at - 40} speed={30} edges render={(k, r) => <div style={{ transform: "scale(1.5)" }}>{s.r(k, r)}</div>} />
      {text && <Slam at={at} size={i === 1 ? 330 : i === 3 ? 310 : 215} y={1190} rot={i % 2 ? 5 : -5} color={s.c} stroke={i === 1 ? P.white : P.ink} shadow={i === 1 ? undefined : P.pink}>{s.t}</Slam>}
    </AbsoluteFill>
  );
};
export const Seasons: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor((f - beat(36)) / 28.8));
  return <Season i={i} at={Math.round(beat(36) + i * 28.8)} />;
};

/* 8 — L'olivier qui pousse derrière elle */
type Br = { x1: number; y1: number; x2: number; y2: number; w: number; t: number; d: number };
const BRANCHES: Br[] = [];
const LEAVES: { x: number; y: number; a: number; t: number; s: number; o: boolean }[] = [];
const growTree = (x: number, y: number, a: number, len: number, w: number, d: number, t: number, id: string) => {
  const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
  BRANCHES.push({ x1: x, y1: y, x2, y2, w, t, d });
  if (d >= 2) for (let i = 0; i < 5; i++) {
    const q = 0.25 + i * 0.18, r = random(`${id}l${i}`);
    LEAVES.push({ x: x + (x2 - x) * q, y: y + (y2 - y) * q, a: ((a * 180) / Math.PI) + (i % 2 ? 48 : -48) + r * 24, t: t + 0.13 + i * 0.015, s: 90 + r * 60, o: r > 0.72 });
  }
  if (d === 5) return;
  const n = d === 0 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const r = random(`${id}${i}`);
    const spread = d === 0 ? 0.85 : 0.52;
    growTree(x2, y2, a + (i - (n - 1) / 2) * spread * (n === 2 ? 1.5 : 1) + (r - 0.5) * 0.3, len * (0.72 + r * 0.13), w * 0.64, d + 1, t + 0.13, `${id}${i}`);
  }
};
growTree(540, 1500, -Math.PI / 2, 390, 96, 0, 0, "o");
export const Tree: React.FC<{ g: number; f: number }> = ({ g, f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
    <g transform={`translate(540 1500) skewX(${Math.sin(f / 9) * 0.9}) scale(${1 + 0.02 * kick(f)}) translate(-540 -1500)`}>
      {BRANCHES.map((b, i) => {
        const p = inv(g, b.t, b.t + 0.15);
        return p > 0 ? <line key={i} x1={b.x1} y1={b.y1} x2={b.x1 + (b.x2 - b.x1) * p} y2={b.y1 + (b.y2 - b.y1) * p} stroke="#6b3a12" strokeWidth={b.w * (0.45 + 0.55 * p)} strokeLinecap="round" /> : null;
      })}
      {LEAVES.map((l, i) => {
        const p = backOut(inv(g, l.t, l.t + 0.1));
        return p > 0 ? <g key={i} transform={`translate(${l.x},${l.y}) rotate(${l.a + Math.sin(f / 6 + i) * 5}) scale(${p})`}>
          <path d={`M0 0 Q${l.s / 2} ${-l.s * 0.28} ${l.s} 0 Q${l.s / 2} ${l.s * 0.28} 0 0Z`} fill={[P.olive, "#86b030", "#4f7a1b", P.leaf][i % 4]} />
          {l.o && <ellipse cx={l.s * 0.3} cy={30} rx={18} ry={25} fill="#2c2a4a" />}
        </g> : null;
      })}
    </g>
  </svg>
);
export const Olive: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(42), hit = 895;
  const g = interpolate(f, [a - 2, hit], [0, 1.02], clamp);
  const sh = shake(f, hit, 26);
  return (
    <AbsoluteFill style={{ background: P.cream, transform: `translate(${sh.x}px,${sh.y}px) scale(1.03)`, overflow: "hidden" }}>
      <Rays a={P.cream} b="#ffe4a8" cy={50} speed={0.6} />
      <div style={{ position: "absolute", left: 90, top: 250, width: 900, height: 900, borderRadius: "50%", background: f >= hit ? P.pink : P.orange, transform: `scale(${0.9 + ease(f, hit, hit + 10, 0, 0.2, backOut)})` }} />
      <div style={{ position: "absolute", inset: 0, transform: "translateY(-120px) scale(1.12)" }}><Tree g={g} f={f} /></div>
      <Star f={f} dy={430} zoom={1.0} />
      {f >= hit && <Rain n={18} seed="ol" from={hit - 40} speed={20} render={(i, r) => <Leaf size={70 + r * 70} color={i % 2 ? P.leaf : P.olive} />} />}
      <Slam at={hit} size={280} y={1240} rot={-5} color={P.white} shadow={P.green} sw={28}>L’olivier</Slam>
    </AbsoluteFill>
  );
};

/* 9 — « Où sont passés les gens » : la foule de clones disparaît un par un */
export const Crowd: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(48), solo = beat(52.5);
  const cols = [P.red, P.blue, P.yellow, P.pink, P.green, P.orange, P.ice, P.blue, P.red, P.leaf, P.pink, P.yellow];
  const order = [7, 2, 9, 0, 5, 11, 3, 8, 1, 6, 10, 4];
  const keep = 4; // la case centrale reste
  const p = ease(f, solo, solo + 10, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#7a2bff" }}>
      <Rays a="#7a2bff" b="#9550ff" speed={2.4} />
      {cols.map((c, i) => {
        const cx = i % 3, cy = Math.floor(i / 3), inAt = a + ((i * 5) % 12) * 1.6;
        const outAt = beat(50) + order.indexOf(i) * 4.2;
        let s = pop(f, inAt, 8);
        if (i !== keep) s *= 1 - ease(f, outAt, outAt + 5, 0, 1, Easing.in(Easing.back(2)));
        if (s <= 0.01) return null;
        const big = i === keep ? p : 0;
        const w = 360 + 720 * big, h = 480 + 1440 * big, x = cx * 360 * (1 - big), y = cy * 480 * (1 - big), z = Math.max(w / 1080, 0.36) * 1.12;
        const fr = i === keep ? f : f - ((i * 7) % 40) - 8;
        const hd = head(fr);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: c, transform: `scale(${s})`, zIndex: i === keep ? 5 : 1, boxShadow: `inset 0 0 0 ${6 * (1 - big)}px ${P.white}` }}>
            <Singer layer="stk" f={fr} style={{ transformOrigin: "0 0", transform: `translate(${interpolate(w / 2 - hd.x * z, [w - 1080 * z, 0], [w - 1080 * z, 0], clamp)}px,${h * (0.46 - 0.05 * big) - hd.y * z + 14 * kick(f + i * 6)}px) scale(${z})` }} />
          </div>
        );
      })}
      <Burst at={1015} x={720} y={1130} r={235} size={104} rot={-10} color={P.pink}>Aimés</Burst>
    </AbsoluteFill>
  );
};

/* 10 — « Le chemin de ma maison » : tunnel infini, cadre dans le cadre */
export const Tunnel: React.FC = () => {
  const f = useCurrentFrame();
  const a = beat(54), hm = beat(58);
  const cols = [P.pink, P.yellow, P.blue, P.green, P.orange, P.ice];
  const adv = (f - a) / 19.2 + ease(f, a, a + 10, -1.5, 0);
  if (f >= hm) {
    return (
      <AbsoluteFill style={{ background: "#7a2bff" }}>
        <Rays a="#7a2bff" b="#9550ff" speed={1.5} />
        <AbsoluteFill style={{ top: 1380, background: P.yellow, borderTop: `16px solid ${P.ink}` }} />
        <House f={f} at={hm} wall={P.green} roof={P.red} />
        <Slam at={1129} size={240} y={1410} rot={4} color={P.white} shadow={P.pink}>Maison</Slam>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: P.ink, overflow: "hidden" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const k = i + Math.ceil(adv) - 1, s = 1.72 ** (adv - k + 1.0);
        if (s > 5 || s < 0.03) return null;
        const d = Math.max(0, k * 3);
        return (
          <div key={k} style={{ position: "absolute", left: 540, top: 800, width: 760, height: 1180, marginLeft: -380, marginTop: -590, transform: `rotate(${(adv - k) * 9}deg) scale(${s})`, background: cols[((k % 6) + 6) % 6], border: `34px solid ${cols[((k % 6) + 6) % 6]}`, outline: `10px solid ${P.white}`, overflow: "hidden", zIndex: i }}>
            <Singer layer="bg" f={f - d} style={{ width: 760, height: 1351, left: -34, top: -60 }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* 11 — Final : les saisons s'enchaînent, l'arbre et le spectre reviennent */
export const Finale: React.FC<{ spec: number[][] }> = ({ spec }) => {
  const f = useCurrentFrame();
  const a = beat(60);
  const n = Math.floor((f - a) / 19.2), at = beat(60 + n);
  const bands = spec[Math.min(f, spec.length - 1)];
  return (
    <Season i={n % 4} at={at} text={false} zoom={1.05 + n * 0.035}>
      <AbsoluteFill style={{ opacity: 0.95, transform: "translateY(-140px) scale(1.1)" }}><Tree g={inv(f, a, beat(63)) * 1.02} f={f} /></AbsoluteFill>
      {bands.map((v, i) => i % 2 ? null : <div key={i} style={{ position: "absolute", left: i * 30, bottom: 0, width: 50, height: 60 + v * 900, background: P.white, opacity: 0.9 }} />)}
    </Season>
  );
};
export const FinaleText: React.FC = () => (
  <>
    <Slam at={1218} size={225} y={1150} rot={-5} color={P.yellow} shadow={P.pink} out={1240}>Au rythme</Slam>
    <Slam at={1243} size={205} y={1150} rot={4} color={P.white} shadow={P.blue}>Des saisons</Slam>
  </>
);

/* Fin : arrêt sur image */
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shake(f, BODY, 40, 16);
  return (
    <AbsoluteFill style={{ background: P.pink, transform: `translate(${sh.x}px,${sh.y}px) scale(1.04)`, overflow: "hidden" }}>
      <Rays a={P.pink} b="#ff4fa8" speed={0.5} />
      <Dots color="#c4005f" opacity={0.7} />
      <AbsoluteFill style={{ transform: "translateY(-90px) scale(1.12)" }}><Tree g={1.02} f={f} /></AbsoluteFill>
      <Star f={BODY - 34} dy={370} zoom={1 + ease(f, BODY, BODY + 9, 0.35, 0)} bump={0} />
      <Slam at={BODY + 4} size={285} y={1185} rot={-5} color={P.white} shadow={P.green} sw={30}>L’olivier</Slam>
      <div style={{ position: "absolute", left: 540, top: 1365, transform: `translate(-50%,-50%) rotate(-5deg) skewX(-8deg) scale(${pop(f, BODY + 20, 9)})`, background: P.ink, color: P.white, fontFamily: ANTON, fontSize: 58, letterSpacing: "0.3em", padding: "12px 20px 12px 38px" }}>GTONE</div>
      <AbsoluteFill style={{ background: P.ink, opacity: inv(f, TOTAL - 6, TOTAL) }} />
    </AbsoluteFill>
  );
};
