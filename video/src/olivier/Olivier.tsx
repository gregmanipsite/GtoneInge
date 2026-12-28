import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sfx, sfxLead, type SfxName } from "../sfx";
import { beat, BODY, kick, P, Wipe } from "./kit";
import { Call, City, Crowd, Finale, FinaleText, Hearts, Home, Hook, Loved, Olive, Outro, Salam, Seasons, Tunnel } from "./scenes";
import SPEC from "./spec.json";

// « L'olivier » : montage 9:16 calé sur 93,75 BPM. Voir scripts/olivier/prepare.py pour les images et la bande-son.
const SPECTRUM = SPEC as number[][];

/** [image où le son est le plus fort, son, volume] */
const HITS: [number, SfxName, number][] = [
  [0, "impact", 0.6], [beat(3), "whoosh", 0.55], [beat(4), "pop", 0.5], [beat(5), "whoosh", 0.4], [beat(6), "pop", 0.5],
  [beat(7), "whoosh_soft", 0.5], [beat(10), "swish", 0.35], [beat(12), "swish", 0.35], [beat(14), "whoosh", 0.55], [beat(17), "drop", 0.6],
  [beat(20), "whoosh", 0.5], [397, "hit", 0.5], [421, "impact", 0.6], [433, "pop_soft", 0.6],
  [beat(24), "riser_reverse", 0.3], [beat(24), "sub_drop", 0.55], [beat(25), "swish", 0.3], [beat(26), "swish_blade", 0.3],
  [beat(27) + 2, "shutter", 0.45], [beat(27) + 12, "shutter", 0.4], [beat(27) + 22, "shutter", 0.45], [554, "hit", 0.4],
  [beat(30), "whoosh_soft", 0.5], [beat(34) + 3, "drop", 0.6], [664, "pop", 0.5],
  [beat(36), "whoosh", 0.5], [Math.round(beat(36) + 28.8), "pop_bubble", 0.5], [Math.round(beat(36) + 57.6), "slide", 0.45], [Math.round(beat(36) + 86.4), "glint", 0.35],
  [beat(42), "whoosh_soft", 0.45], [895, "riser", 0.22], [895, "impact", 0.65],
  [beat(48), "whoosh", 0.5], [beat(50), "pop_soft", 0.5], [beat(51), "pop_bubble", 0.5], [beat(52), "pop_soft", 0.5], [1015, "hit", 0.45],
  [beat(54), "whoosh_soft", 0.55], [beat(58) + 3, "drop", 0.6], [beat(60), "whoosh", 0.5], [1218, "pop", 0.5], [1243, "hit", 0.45],
  [BODY, "riser_long", 0.2], [BODY, "logo", 0.8], [BODY, "sub_drop", 0.5], [BODY + 20, "pop_soft", 0.6],
];

const SCENES: [number, number, React.ReactNode][] = [
  [0, beat(3), <Hook />], [beat(3), beat(7), <Hearts />], [beat(7), beat(14), <Call spec={SPECTRUM} />], [beat(14), beat(20), <City />],
  [beat(20), beat(24), <Salam />], [beat(24), beat(30), <Loved />], [beat(30), beat(36), <Home />], [beat(36), beat(42), <Seasons />],
  [beat(42), beat(48), <Olive />], [beat(48), beat(54), <Crowd />], [beat(54), beat(60), <Tunnel />],
  [beat(60), BODY, <><Finale spec={SPECTRUM} /><FinaleText /></>], [BODY, 1e6, <Outro />],
];

export const Olivier: React.FC = () => {
  const f = useCurrentFrame();
  const scene = SCENES.find(([a, b]) => f >= a && f < b);
  return (
    <AbsoluteFill style={{ background: P.ink }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.012 * kick(f)})` }}>{scene?.[2]}</AbsoluteFill>
      <Wipe at={beat(7)} colors={[P.pink, P.white, P.night]} kind="iris" />
      <Wipe at={beat(14)} colors={[P.ice, P.yellow, P.pink]} />
      <Wipe at={beat(20)} colors={[P.pink, P.white, P.yellow]} kind="up" />
      <Wipe at={beat(30)} colors={[P.pink, P.yellow, P.green]} />
      <Wipe at={beat(36)} colors={[P.yellow, P.white, "#ff9ad0"]} kind="iris" />
      <Wipe at={beat(42)} colors={[P.leaf, P.olive, P.cream]} kind="up" />
      <Wipe at={beat(48)} colors={[P.red, P.white, P.blue]} />
      <Wipe at={beat(54)} colors={[P.pink, P.yellow, P.ink]} kind="iris" />
      <Wipe at={beat(60)} colors={[P.blue, P.white, P.pink]} />
      <Audio src={staticFile("assets/olivier/song.wav")} />
      {HITS.map(([at, name, volume], i) => {
        const lead = sfxLead(name, 30);
        return <Sequence key={i} from={Math.max(0, at - lead)} layout="none"><Audio src={sfx(name)} volume={volume} trimBefore={Math.max(0, lead - at)} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
