// Entrée autonome : rend « Olivier » sans dépendre des fichiers locaux des autres montages.
import { Composition, registerRoot } from "remotion";
import { TOTAL } from "./kit";
import { Olivier } from "./Olivier";

registerRoot(() => <Composition id="Olivier" component={Olivier} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />);
