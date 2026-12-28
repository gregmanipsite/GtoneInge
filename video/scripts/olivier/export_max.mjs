// Version « à fond » : effets d'image, mixage final à -14 LUFS, rangement dans monteur IA/exports.
import { execFileSync, spawnSync } from "node:child_process";
const run = (c, a) => execFileSync(c, a, { stdio: "inherit" });
const py = process.platform === "win32" ? "python" : "python3";
if (!process.argv.includes("--son")) run(py, ["scripts/olivier/8_fx.py", "out/max_raw.mp4", "out/max_fx.mp4"]);
// le son est rendu à part, avec de la marge, pour ne jamais saturer dans le mixage
run(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", "render", "src/olivier/index.tsx", "Son", "out/max_mix.wav", "--codec", "wav"]);
const m = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", "out/max_mix.wav", "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const gain = -13.6 - Number(m.match(/I:\s+(-[\d.]+) LUFS\s+Threshold[\s\S]*$/)[1]);
run("ffmpeg", ["-loglevel", "error", "-y", "-i", "out/max_fx.mp4", "-i", "out/max_mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.82:attack=3:release=60:level=false:latency=1`,
  "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart", "../monteur IA/exports/olivier_montage_max.mp4"]);
console.log(`Vidéo rangée dans monteur IA/exports/olivier_montage_max.mp4 (gain ${gain.toFixed(1)} dB)`);
