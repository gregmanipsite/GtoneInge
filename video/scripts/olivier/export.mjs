// Finalise le rendu : couleurs au format vidéo standard (lecture fiable partout), limiteur de sécurité sur l'audio, puis rangement dans monteur IA/exports.
import { execFileSync } from "node:child_process";
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", "out/olivier_raw.mp4", "-vf", "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
  "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-af", "alimiter=limit=0.84:level=false:latency=1",
  "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", "../monteur IA/exports/olivier_montage.mp4"], { stdio: "inherit" });
console.log("Vidéo rangée dans monteur IA/exports/olivier_montage.mp4");
