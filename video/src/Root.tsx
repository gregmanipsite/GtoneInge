import { Composition } from "remotion";
import { Test } from "./Test";
import { SfxDemo } from "./SfxDemo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Test" component={Test} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="SfxDemo" component={SfxDemo} durationInFrames={180} fps={30} width={1080} height={1920} />
  </>
);
