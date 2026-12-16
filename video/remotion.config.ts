import { Config } from "@remotion/cli/config";

// Use the headless Chrome already installed on this machine
// (Remotion cannot download its own browser through the network proxy).
Config.setBrowserExecutable(
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
