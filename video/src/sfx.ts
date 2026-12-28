// Généré à partir de public/sfx : banque d'effets sonores pour Remotion.
// peak = instant (en secondes depuis le début du fichier) où le son est le plus fort.
// Pour que le pic tombe sur la frame F : <Sequence from={F - sfxLead("whoosh", fps)}>.
import { staticFile } from "remotion";

export const SFX = {
  boom_fall: { src: "sfx/extras/boom_fall.wav", dur: 1.668, peak: 0.079 }, // boom grave qui s'éteint
  count_ticks: { src: "sfx/extras/count_ticks.wav", dur: 1.5, peak: 0.49 }, // rangée de 8 tics : compteur qui défile
  glitch: { src: "sfx/extras/glitch.wav", dur: 0.315, peak: 0.051 }, // glitch court : texte qui se casse
  glitch_burst: { src: "sfx/extras/glitch_burst.wav", dur: 0.723, peak: 0.342 }, // rafale de glitch qui accélère
  glitch_chirp: { src: "sfx/extras/glitch_chirp.wav", dur: 0.222, peak: 0.005 }, // glitch très bref
  pop_bubble: { src: "sfx/extras/pop_bubble.wav", dur: 0.319, peak: 0.005 }, // bulle qui éclate
  pop_pluck: { src: "sfx/extras/pop_pluck.wav", dur: 0.287, peak: 0.008 }, // pop avec note pincée (kalimba)
  pop_soft: { src: "sfx/extras/pop_soft.wav", dur: 0.274, peak: 0.008 }, // pop doux et rond
  record_scratch: { src: "sfx/extras/record_scratch.wav", dur: 1.046, peak: 0.817 }, // scratch de vinyle
  riser_long: { src: "sfx/extras/riser_long.wav", dur: 2.473, peak: 2.452 }, // longue montée d'air (2,5 s)
  riser_reverse: { src: "sfx/extras/riser_reverse.wav", dur: 1.381, peak: 1.277 }, // whoosh inversé qui monte
  sub_drop: { src: "sfx/extras/sub_drop.wav", dur: 2.061, peak: 0.343 }, // sub drop grave et long
  sub_drop_gritty: { src: "sfx/extras/sub_drop_gritty.wav", dur: 1.983, peak: 0.148 }, // sub drop granuleux
  swish: { src: "sfx/extras/swish.wav", dur: 0.217, peak: 0.081 }, // petit swish fin
  swish_blade: { src: "sfx/extras/swish_blade.wav", dur: 0.375, peak: 0.064 }, // swish de canne
  vinyl_crackle: { src: "sfx/extras/vinyl_crackle.wav", dur: 12.0, peak: 7.938 }, // craquement de vinyle (boucle 12 s, ambiance)
  click: { src: "sfx/film/click.wav", dur: 0.131, peak: 0.005 }, // clic de souris
  drop: { src: "sfx/film/drop.wav", dur: 0.215, peak: 0.02 }, // sac lourd lâché : coup après un silence
  glint: { src: "sfx/film/glint.wav", dur: 0.358, peak: 0.191 }, // reflet brillant (lame tirée)
  hit: { src: "sfx/film/hit.wav", dur: 0.464, peak: 0.237 }, // changement de titre (souffle + sac lourd)
  impact: { src: "sfx/film/impact.wav", dur: 0.526, peak: 0.25 }, // gros impact lourd
  logo: { src: "sfx/film/logo.wav", dur: 0.472, peak: 0.296 }, // impact grave pour le logo final
  pop: { src: "sfx/film/pop.wav", dur: 0.197, peak: 0.027 }, // petit choc sourd : un élément apparaît
  riser: { src: "sfx/film/riser.wav", dur: 1.5, peak: 1.368 }, // montée de souffle (1,5 s) jusqu'à la coupe
  shutter: { src: "sfx/film/shutter.wav", dur: 0.36, peak: 0.1 }, // déclencheur d'appareil photo
  slide: { src: "sfx/film/slide.wav", dur: 0.316, peak: 0.238 }, // carte qui glisse (papier)
  sting: { src: "sfx/film/sting.wav", dur: 0.812, peak: 0.654 }, // montée vers un impact : révélation
  success: { src: "sfx/film/success.wav", dur: 0.306, peak: 0.101 }, // clic de validation
  swell: { src: "sfx/film/swell.wav", dur: 1.199, peak: 1.177 }, // claquement inversé qui monte (1,2 s)
  tick: { src: "sfx/film/tick.wav", dur: 0.07, peak: 0.003 }, // tic sec et brillant : mot surligné, clic d'UI
  type: { src: "sfx/film/type.wav", dur: 0.3, peak: 0.013 }, // frappe de clavier mécanique
  whoosh: { src: "sfx/film/whoosh.wav", dur: 0.305, peak: 0.045 }, // whoosh rapide (bâton fendant l'air)
  whoosh_soft: { src: "sfx/film/whoosh_soft.wav", dur: 0.422, peak: 0.3 }, // whoosh doux (coup de balai)
  real_whoosh_air: { src: "sfx/openverse/whoosh_air.wav", dur: 0.49, peak: 0.068 }, // swoosh d'air court
  real_whoosh_deep: { src: "sfx/openverse/whoosh_deep.wav", dur: 3.156, peak: 0.527 }, // whoosh profond et long
  real_whoosh_swipe: { src: "sfx/openverse/whoosh_swipe.wav", dur: 0.448, peak: 0.058 }, // swipe rapide
} as const;

export type SfxName = keyof typeof SFX;

/** URL du fichier, à passer à <Audio src={...} />. */
export const sfx = (name: SfxName) => staticFile(SFX[name].src);

/** Nombre de frames entre le début du fichier et son pic. */
export const sfxLead = (name: SfxName, fps: number) => Math.round(SFX[name].peak * fps);
