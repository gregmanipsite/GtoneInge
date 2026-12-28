import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sfx, sfxLead, type SfxName } from "../sfx";
import { GL } from "./gl";
import { backOut, beat, BODY, Burst, clamp, Dots, ease, kick, P, pop, Rays, shake, Slam, TOTAL, Wipe } from "./kit";
import { Car, Hearts, Loved, Season } from "./scenes";
import * as W from "./worlds";

// Version « à fond » : mondes 3D (worlds.ts), puis effets d'image sur le rendu entier (scripts/olivier/8_fx.py).
const Pic: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>{children}</AbsoluteFill>;

/** Lignes de vitesse façon manga, autour du sujet. */
const Lines: React.FC<{ color?: string; n?: number; inner?: number; opacity?: number }> = ({ color = "#fff", n = 70, inner = 640, opacity = 0.9 }) => {
  const f = useCurrentFrame(), s = Math.floor(f / 2);
  return (
    <svg width={1080} height={1920} viewBox="-540 -800 1080 1920" style={{ position: "absolute", opacity }}>
      {Array.from({ length: n }, (_, i) => {
        const a = ((i + random(`l${i}${s}`)) / n) * Math.PI * 2, r = inner + random(`r${i}${s}`) * 340, w = 0.006 + random(`w${i}${s}`) * 0.016;
        return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r * 1.35} L${Math.cos(a - w) * 1700} ${Math.sin(a - w) * 1700} L${Math.cos(a + w) * 1700} ${Math.sin(a + w) * 1700}Z`} fill={color} />;
      })}
    </svg>
  );
};

const HookX: React.FC = () => { const f = useCurrentFrame(); return <Pic bg={P.pink}><Rays a={P.pink} b="#ff4fa8" speed={2.4} /><Dots color="#c4005f" opacity={0.7} /><GL id="hook" make={W.hook} f={f} t={f} /></Pic>; };
const CallX: React.FC = () => { const f = useCurrentFrame(); return <Pic bg={`radial-gradient(circle at 50% 40%, #2a36e8, ${P.night} 60%, #050720)`}><GL id="cosmos" make={W.cosmos} f={f} t={f - beat(7)} /></Pic>; };
const CityX: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Pic bg="linear-gradient(#3a0ca3, #b5179e 45%, #ff6a5a 75%)">
      <div style={{ position: "absolute", left: 90, top: 240, width: 900, height: 900, borderRadius: "50%", background: "linear-gradient(#ffe100, #ff1a8c)", transform: `scale(${1 + 0.05 * kick(f)})`, maskImage: "linear-gradient(black 55%, transparent 55% 58%, black 58% 66%, transparent 66% 70%, black 70% 77%, transparent 77% 82%, black 82% 88%, transparent 88% 94%, black 94%)" }} />
      <GL id="city" make={W.city} f={f} t={f - beat(14)} />
      <Slam at={278} out={334} size={265} y={1255} rot={-5} color={P.yellow} shadow={P.pink}>Résonne</Slam>
    </Pic>
  );
};
const RingX: React.FC = () => {
  const f = useCurrentFrame();
  return <Pic bg={P.yellow}><Rays a={P.yellow} b="#ffb800" speed={-3} n={18} cy={42} /><Dots color="#ff8a00" opacity={0.6} /><GL id="ring" make={W.ring} f={f} t={f - beat(20)} />{f >= 421 && <Lines color={P.pink} inner={760} />}<Burst at={433} x={200} y={300} r={180} size={66} color={P.blue} rot={-12} spikes={14}>Année<br />2000</Burst></Pic>;
};
const LovedX: React.FC = () => {
  const f = useCurrentFrame();
  if (f < beat(27)) return <><Loved />{Math.floor((f - beat(24)) / 9.6) % 3 !== 1 && <Lines inner={610} color={Math.floor((f - beat(24)) / 9.6) % 3 ? P.yellow : "#fff"} />}</>;
  return <Pic bg={P.blue}><Rays a={P.blue} b="#3a4bff" speed={3} /><GL id="tornado" make={W.tornado} f={f} t={f - beat(27)} /></Pic>;
};

const Flame: React.FC<{ x: number; s: number; f: number }> = ({ x, s, f }) => (
  <svg width={260} height={620} viewBox="0 0 260 620" style={{ position: "absolute", left: x, top: 420, transform: `scale(${s}, ${s * (0.85 + 0.3 * random(`fl${x}${Math.floor(f / 2)}`))})`, transformOrigin: "50% 0" }}>
    <path d="M30 0 Q-10 240 130 610 Q270 240 230 0Z" fill={P.orange} /><path d="M65 0 Q40 200 130 450 Q220 200 195 0Z" fill={P.yellow} /><path d="M98 0 Q90 120 130 270 Q170 120 162 0Z" fill="#fff" />
  </svg>
);
const HomeX: React.FC = () => {
  const f = useCurrentFrame(), a = beat(30), hm = beat(34), t = f - a;
  if (f >= hm) return <Pic bg="linear-gradient(#ff8c2e, #ffcf33 55%)"><Rays a="#ffb52e" b="#ffcf33" speed={1.4} cy={30} /><GL id="village" make={W.village(false)} f={f} t={f - hm} /></Pic>;
  const air = t >= 38 ? Math.sin(Math.min(1, (t - 38) / 34) * Math.PI) : 0;
  const spin = interpolate(t, [40, 68], [0, -360], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const land = shake(f, a + 72, 60, 6);
  return (
    <Pic bg="linear-gradient(#3a0ca3, #ff1a8c 48%, #ffb347 62%)">
      <GL id="road" make={W.road} f={f} t={t} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1000px", transform: `translate(${land.x}px,${land.y - air * 210}px) rotate(${spin}deg) scale(${1 - air * 0.2 + (t < 38 ? 0.03 * Math.sin(t * 1.3) : 0)})` }}>
        <div style={{ position: "absolute", left: 0, top: 700, width: 1080, height: 900 }}>{t > 24 && [110, 710].map((x) => <Flame key={x} x={x} s={ease(f, a + 24, a + 40, 0.2, 1.05)} f={f} />)}</div>
        <Car f={f} t={t} at={a} />
      </div>
      {t > 22 && <Lines inner={760 - ease(f, a + 22, a + 60, 0, 130)} opacity={0.85} />}
      <Burst at={a + 25} out={a + 58} x={800} y={330} r={210} size={96} color={P.blue}>Turbo !</Burst>
    </Pic>
  );
};

/** Les quatre saisons sur les faces d'un cube qui pivote. */
const CubeX: React.FC = () => {
  const f = useCurrentFrame(), a = beat(36), L = 28.8;
  const turn = [1, 2, 3].reduce((s, i) => s + ease(f, a + i * L - 7, a + i * L + 6, 0, 1, Easing.inOut(Easing.cubic)), 0);
  const frac = Math.abs(turn - Math.round(turn)) * 2, near = Math.round(turn);
  return (
    <Pic bg={P.ink}>
      <Rays a="#1b1140" b="#2a1a6a" speed={3} />
      <AbsoluteFill style={{ perspective: 2300, transform: `scale(${1 - 0.16 * frac}) rotate(${Math.sin(turn * Math.PI) * 7}deg)` }}>
        <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translateZ(-540px) rotateX(${Math.sin(turn * Math.PI) * 14}deg) rotateY(${-turn * 90}deg)` }}>
          {[0, 1, 2, 3].filter((i) => i === near || (frac > 0.001 && Math.abs(i - turn) < 1)).map((i) => (
            <AbsoluteFill key={i} style={{ transform: `rotateY(${i * 90}deg) translateZ(540px)`, backfaceVisibility: "hidden", overflow: "hidden", boxShadow: "inset 0 0 0 16px #fff" }}><Season i={i} at={Math.round(a + i * L)} /></AbsoluteFill>
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
    </Pic>
  );
};
const OliveX: React.FC = () => { const f = useCurrentFrame(); return <Pic bg={P.cream}><Rays a={P.cream} b="#ffdf8f" cy={50} speed={1.6} /><GL id="olive" make={W.olive()} f={f} t={f - beat(42)} />{f >= 895 && f < 912 && <Lines color={P.green} inner={700} />}</Pic>; };
const CrowdX: React.FC = () => { const f = useCurrentFrame(); return <Pic bg="linear-gradient(#ff1a8c, #7a2bff 45%)"><Rays a="rgba(255,255,255,0)" b="rgba(255,255,255,.12)" speed={2.4} cy={30} /><GL id="crowd" make={W.crowd} f={f} t={f - beat(48)} /><Burst at={1015} x={760} y={1330} r={225} size={100} rot={-10}>Aimés</Burst></Pic>; };
const TunnelX: React.FC = () => {
  const f = useCurrentFrame(), hm = beat(58);
  if (f >= hm) return <Pic bg="linear-gradient(#070a2e, #2a0f8e 60%)"><GL id="village2" make={W.village(true)} f={f} t={f - hm} /></Pic>;
  return <Pic bg={P.ink}><GL id="tunnel" make={W.tunnel} f={f} t={f - beat(54)} />{kick(f, 3) > 0.35 && <Lines inner={720} opacity={0.6} />}</Pic>;
};

/** Final : un monde par temps, puis deux par temps. */
const FinaleX: React.FC = () => {
  const f = useCurrentFrame(), a = beat(60), n = Math.floor((f - a) / 19.2), at = beat(60 + n), t = f - at;
  const quad = (
    <Pic bg={P.ink}>{[0, 1, 2, 3].map((i) => {
      const q = ease(f, at + i * 2, at + i * 2 + 8, 0, 1, backOut);
      return <div key={i} style={{ position: "absolute", left: (i % 2) * 540, top: Math.floor(i / 2) * 960, width: 540, height: 960, overflow: "hidden", border: "7px solid #fff", boxSizing: "border-box", transform: `scale(${q}) rotate(${(1 - q) * 90}deg)` }}><div style={{ width: 1080, height: 1920, transformOrigin: "0 0", transform: "scale(.5)", position: "relative" }}><Season i={(i + Math.floor(t / 9.6)) % 4} at={at} text={false} /></div></div>;
    })}</Pic>
  );
  const half = f >= at + 9.6;
  const scenes: React.ReactNode[] = [
    <Pic bg="#ff9ad0"><Rays a="#ff9ad0" b="#ffc1e3" speed={3} /><GL id="olive2" make={W.olive(false)} f={f} t={t + 10} /></Pic>,
    <Pic bg="linear-gradient(#ff6a00, #ffd000 45%)"><GL id="crowd" make={W.crowd} f={f} t={t + 16} /></Pic>,
    <Pic bg="linear-gradient(#3a0ca3, #ff1a8c)"><GL id="city" make={W.city} f={f} t={t + 77} /></Pic>,
    <Pic bg={P.ink}><GL id="tunnel" make={W.tunnel} f={f} t={t + 19} /></Pic>,
    quad,
    <Pic bg={P.pink}><Rays a={P.pink} b="#ff4fa8" speed={4} /><GL id="tornado" make={W.tornado} f={f} t={t + 16} /></Pic>,
    half ? <Pic bg={P.blue}><Rays a={P.blue} b="#3a4bff" speed={4} /><GL id="hook" make={W.hook} f={f} t={t + 14} /></Pic> : <Pic bg={P.yellow}><Rays a={P.yellow} b="#ffb800" speed={-4} /><GL id="ring" make={W.ring} f={f} t={t + 44} /></Pic>,
  ];
  return <>{scenes[Math.min(6, n)]}<Slam at={1218} size={235} y={1230} rot={-5} color={P.yellow} shadow={P.pink} out={1240}>Au rythme</Slam><Slam at={1243} out={1262} size={210} y={1230} rot={-5} color={P.white} shadow={P.blue}>Des saisons</Slam></>;
};
const OutroX: React.FC = () => {
  const f = useCurrentFrame(), sh = shake(f, BODY, 50, 16);
  const off = ease(f, TOTAL - 9, TOTAL - 4, 1, 0.004, Easing.in(Easing.quad)), thin = ease(f, TOTAL - 4, TOTAL - 1, 1, 0, Easing.in(Easing.quad));
  return (
    <Pic bg="#000">
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(${1.04 * thin},${1.04 * off})`, filter: off < 0.9 ? "brightness(2.2)" : undefined }}>
        <Pic bg={P.pink}><Rays a={P.pink} b="#ff4fa8" speed={1} /><Dots color="#c4005f" opacity={0.7} /><GL id="olive3" make={W.olive()} f={BODY - 34} t={90 + (f - BODY) * 0.6} />
          <div style={{ position: "absolute", left: 540, top: 1690, transform: `translate(-50%,-50%) rotate(-5deg) skewX(-8deg) scale(${pop(f, BODY + 20, 9)})`, background: P.ink, color: P.white, fontFamily: "AntonLocal", fontSize: 74, letterSpacing: "0.3em", padding: "14px 24px 14px 46px" }}>GTONE</div></Pic>
      </AbsoluteFill>
    </Pic>
  );
};

const HITS: [number, SfxName, number][] = [
  [0, "impact", 0.6], [beat(3), "whoosh", 0.5], [beat(4), "glitch", 0.35], [beat(5), "whoosh", 0.4], [beat(6), "pop", 0.45], [beat(7), "riser_reverse", 0.25], [beat(7), "whoosh_soft", 0.5],
  [beat(14), "impact", 0.5], [beat(14), "whoosh", 0.5], [beat(16), "real_whoosh_deep", 0.4], [278, "hit", 0.4], [beat(20), "whoosh", 0.5], [397, "hit", 0.45], [421, "impact", 0.6], [433, "pop_soft", 0.5],
  [beat(24), "riser_long", 0.35], [beat(24), "sub_drop", 0.6], [beat(24), "impact", 0.65], [beat(24) + 3, "glitch_burst", 0.4], [beat(25), "swish", 0.3], [beat(26), "swish", 0.3], [beat(27), "real_whoosh_air", 0.5], [beat(27) + 6, "shutter", 0.4], [beat(27) + 14, "shutter", 0.35], [554, "hit", 0.4],
  [beat(30), "whoosh", 0.45], [beat(30) + 25, "riser_reverse", 0.35], [beat(32), "real_whoosh_deep", 0.6], [beat(30) + 54, "whoosh", 0.45], [beat(30) + 72, "impact", 0.65], [664, "pop", 0.5],
  [beat(36), "whoosh", 0.45], [Math.round(beat(36) + 28.8), "real_whoosh_swipe", 0.5], [Math.round(beat(36) + 57.6), "whoosh", 0.45], [Math.round(beat(36) + 86.4), "real_whoosh_swipe", 0.5], [Math.round(beat(36) + 88), "glint", 0.3],
  [beat(42), "whoosh_soft", 0.45], [895, "riser", 0.25], [895, "impact", 0.65], [beat(48), "real_whoosh_deep", 0.55], [beat(50), "pop_soft", 0.45], [beat(51), "pop_bubble", 0.45], [beat(52), "pop_soft", 0.45], [beat(52.5), "sub_drop", 0.4], [1015, "hit", 0.4],
  [beat(54), "whoosh", 0.5], [beat(55), "real_whoosh_air", 0.35], [beat(56), "real_whoosh_air", 0.35], [beat(57), "real_whoosh_air", 0.35], [beat(58), "drop", 0.55], [beat(58) + 10, "pop_bubble", 0.4], [1129, "impact", 0.4],
  ...[60, 61, 62, 63, 64, 65, 66].map((b, i): [number, SfxName, number] => [beat(b), i % 2 ? "swish" : "whoosh", 0.35]), [1218, "pop", 0.4], [1243, "hit", 0.4], [beat(66.5), "glitch", 0.35],
  [BODY, "riser_long", 0.3], [BODY, "logo", 0.8], [BODY, "sub_drop", 0.55], [BODY, "impact", 0.6], [BODY + 20, "pop_soft", 0.5], [TOTAL - 7, "glitch_burst", 0.35],
];
const SCENES: [number, number, React.ReactNode][] = [
  [0, beat(3), <HookX />], [beat(3), beat(7), <Hearts />], [beat(7), beat(14), <CallX />], [beat(14), beat(20), <CityX />], [beat(20), beat(24), <RingX />], [beat(24), beat(30), <LovedX />], [beat(30), beat(36), <HomeX />],
  [beat(36), beat(42), <CubeX />], [beat(42), beat(48), <OliveX />], [beat(48), beat(54), <CrowdX />], [beat(54), beat(60), <TunnelX />], [beat(60), BODY, <FinaleX />], [BODY, 1e6, <OutroX />],
];
/** Bande-son seule, avec de la marge : elle est rendue à part, puis remontée à -14 LUFS. */
export const Son: React.FC = () => (
  <>
    <Audio src={staticFile("assets/olivier/song_beat.wav")} volume={0.55} />
    {HITS.map(([at, name, volume], i) => { const lead = sfxLead(name, 30); return <Sequence key={i} from={Math.max(0, at - lead)} layout="none"><Audio src={sfx(name)} volume={volume * 0.44} trimBefore={Math.max(0, lead - at)} /></Sequence>; })}
  </>
);
export const OlivierMax: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: P.ink }}>
      {SCENES.find(([a, b]) => f >= a && f < b)?.[2]}
      <Wipe at={beat(7)} colors={[P.pink, P.white, P.night]} kind="iris" />
      <Wipe at={beat(30)} colors={[P.pink, P.yellow, "#3a0ca3"]} />
      <Wipe at={beat(42)} colors={[P.leaf, P.olive, P.cream]} kind="up" />
      <Son />
    </AbsoluteFill>
  );
};
