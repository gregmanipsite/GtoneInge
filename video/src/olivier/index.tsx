// Entrée autonome : rend les montages « Olivier » sans dépendre des fichiers locaux des autres montages.
import { Composition, registerRoot } from "remotion";
import { TOTAL } from "./kit";
import { OlivierMax, Son } from "./Max";
import { Olivier } from "./Olivier";

const size = { durationInFrames: TOTAL, fps: 30, width: 1080, height: 1920 };
registerRoot(() => <><Composition id="Olivier" component={Olivier} {...size} /><Composition id="OlivierMax" component={OlivierMax} {...size} /><Composition id="Son" component={Son} {...size} width={64} height={64} /></>);
