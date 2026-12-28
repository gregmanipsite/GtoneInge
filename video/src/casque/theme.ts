import { loadFont } from "@remotion/google-fonts/InterTight";
import { interpolate, spring } from "remotion";
import editJson from "./edit.json";

export const { fontFamily } = loadFont("normal", {
  weights: ["500", "700", "900"],
  subsets: ["latin", "latin-ext"],
});

// Monochrome like the GTONE site, with one warm accent taken from the studio light.
export const C = {
  white: "#ffffff",
  ink: "#0a0a0a",
  accent: "#ffffff",
  rec: "#ff3b30",
  dim: "rgba(255,255,255,0.55)",
};

export type Caption = {
  text: string;
  start: number;
  end: number;
  key: boolean;
  clip: number;
  chunk: number;
};
export type Clip = { from: number; duration: number; srcFrom: number; section: string };
export type Edit = {
  fps: number;
  outroFrames: number;
  bodyFrames: number;
  totalFrames: number;
  clips: Clip[];
  captions: Caption[];
  env: number[];
};

export const EDIT = editJson as Edit;

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}']/gu, "");

/** Output frame at which a word (prefix match) is spoken inside a clip. */
export const wordAt = (word: string, clip: number, nth = 0): number => {
  const hits = EDIT.captions.filter((w) => w.clip === clip && norm(w.text).startsWith(norm(word)));
  if (!hits[nth]) throw new Error(`"${word}" #${nth} not found in clip ${clip}`);
  return hits[nth].start;
};

export const clipStart = (i: number) => EDIT.clips[i].from;
export const clipEnd = (i: number) => EDIT.clips[i].from + EDIT.clips[i].duration;

/** Voice loudness 0..1 at an output frame (precomputed by scripts/prepare_edit.py). */
export const voice = (frame: number) => EDIT.env[Math.max(0, Math.min(EDIT.env.length - 1, frame))] ?? 0;

export const HELV = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const pop = (frame: number, at: number, fps: number, damping = 13, mass = 0.6) =>
  spring({ frame: frame - at, fps, config: { damping, mass, stiffness: 180 } });

/** 0 -> 1 -> 0 visibility envelope between two frames. */
export const visible = (frame: number, from: number, to: number, fadeIn = 8, fadeOut = 8) =>
  interpolate(frame, [from, from + fadeIn, to - fadeOut, to], [0, 1, 1, 0], clamp);
