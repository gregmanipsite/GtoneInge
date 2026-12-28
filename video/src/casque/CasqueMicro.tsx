import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Captions } from "./Captions";
import { Footage } from "./Footage";
import { Graphics } from "./Graphics";
import { EDIT } from "./theme";

// "Ton casque peut devenir un micro" - 9:16 social edit of IMG_2144.
// Cuts, captions and envelope come from scripts/prepare_edit.py.
export const CasqueMicro: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Footage flashes={false} />
    <Captions plain />
    <Graphics />
    <Audio src={staticFile("assets/edit_voice.wav")} />
  </AbsoluteFill>
);

// Cut check: footage, sober subtitles and the crossfaded voice track only.
export const CasqueMicroCuts: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Footage flashes={false} />
    <Captions plain />
    <Audio src={staticFile("assets/edit_voice.wav")} />
  </AbsoluteFill>
);

export const CASQUE_DURATION = EDIT.totalFrames;
export const CUTS_DURATION = EDIT.bodyFrames;
