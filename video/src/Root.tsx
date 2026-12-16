import { Composition } from "remotion";
import { CASQUE_DURATION, CasqueMicro, CasqueMicroCuts, CUTS_DURATION } from "./casque/CasqueMicro";
import { Test } from "./Test";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="CasqueMicro" component={CasqueMicro} durationInFrames={CASQUE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="CasqueMicroCuts" component={CasqueMicroCuts} durationInFrames={CUTS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Test" component={Test} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);
