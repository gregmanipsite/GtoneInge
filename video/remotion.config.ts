import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

// On the cloud Linux machine, reuse the headless Chrome already installed
// (Remotion cannot download its own browser there). Elsewhere (e.g. a Mac),
// Remotion downloads and uses its own browser automatically.
const cloudChrome =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (existsSync(cloudChrome)) {
  Config.setBrowserExecutable(cloudChrome);
}
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
