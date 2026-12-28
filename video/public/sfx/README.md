# Banque d'effets sonores

Sons prêts pour le montage, en WAV. Dans Remotion, utilise `src/sfx.ts` :

```tsx
import { Audio, Sequence } from "remotion";
import { sfx, sfxLead } from "./sfx";

// le pic du whoosh tombe pile sur la frame 60
<Sequence from={60 - sfxLead("whoosh", 30)}>
  <Audio src={sfx("whoosh")} />
</Sequence>
```

Conseil de mixage : la musique porte le film. Garde 2 à 5 effets marquants (révélation, logo, changement de titre) ;
la plupart des coupes n'ont pas besoin de son.

## Glitchs, risers, sub drops, pops, vinyle (earshot)

| clé | fichier | durée | pic | description |
|---|---|---|---|---|
| `boom_fall` | `extras/boom_fall.wav` | 1.67 s | 0.08 s | boom grave qui s'éteint |
| `count_ticks` | `extras/count_ticks.wav` | 1.50 s | 0.49 s | rangée de 8 tics : compteur qui défile |
| `glitch` | `extras/glitch.wav` | 0.32 s | 0.05 s | glitch court : texte qui se casse |
| `glitch_burst` | `extras/glitch_burst.wav` | 0.72 s | 0.34 s | rafale de glitch qui accélère |
| `glitch_chirp` | `extras/glitch_chirp.wav` | 0.22 s | 0.01 s | glitch très bref |
| `pop_bubble` | `extras/pop_bubble.wav` | 0.32 s | 0.01 s | bulle qui éclate |
| `pop_pluck` | `extras/pop_pluck.wav` | 0.29 s | 0.01 s | pop avec note pincée (kalimba) |
| `pop_soft` | `extras/pop_soft.wav` | 0.27 s | 0.01 s | pop doux et rond |
| `record_scratch` | `extras/record_scratch.wav` | 1.05 s | 0.82 s | scratch de vinyle |
| `riser_long` | `extras/riser_long.wav` | 2.47 s | 2.45 s | longue montée d'air (2,5 s) |
| `riser_reverse` | `extras/riser_reverse.wav` | 1.38 s | 1.28 s | whoosh inversé qui monte |
| `sub_drop` | `extras/sub_drop.wav` | 2.06 s | 0.34 s | sub drop grave et long |
| `sub_drop_gritty` | `extras/sub_drop_gritty.wav` | 1.98 s | 0.15 s | sub drop granuleux |
| `swish` | `extras/swish.wav` | 0.22 s | 0.08 s | petit swish fin |
| `swish_blade` | `extras/swish_blade.wav` | 0.38 s | 0.06 s | swish de canne |
| `vinyl_crackle` | `extras/vinyl_crackle.wav` | 12.00 s | 7.94 s | craquement de vinyle (boucle 12 s, ambiance) |

## Motion design (earshot, jeu « film »)

| clé | fichier | durée | pic | description |
|---|---|---|---|---|
| `click` | `film/click.wav` | 0.13 s | 0.01 s | clic de souris |
| `drop` | `film/drop.wav` | 0.21 s | 0.02 s | sac lourd lâché : coup après un silence |
| `glint` | `film/glint.wav` | 0.36 s | 0.19 s | reflet brillant (lame tirée) |
| `hit` | `film/hit.wav` | 0.46 s | 0.24 s | changement de titre (souffle + sac lourd) |
| `impact` | `film/impact.wav` | 0.53 s | 0.25 s | gros impact lourd |
| `logo` | `film/logo.wav` | 0.47 s | 0.30 s | impact grave pour le logo final |
| `pop` | `film/pop.wav` | 0.20 s | 0.03 s | petit choc sourd : un élément apparaît |
| `riser` | `film/riser.wav` | 1.50 s | 1.37 s | montée de souffle (1,5 s) jusqu'à la coupe |
| `shutter` | `film/shutter.wav` | 0.36 s | 0.10 s | déclencheur d'appareil photo |
| `slide` | `film/slide.wav` | 0.32 s | 0.24 s | carte qui glisse (papier) |
| `sting` | `film/sting.wav` | 0.81 s | 0.65 s | montée vers un impact : révélation |
| `success` | `film/success.wav` | 0.31 s | 0.10 s | clic de validation |
| `swell` | `film/swell.wav` | 1.20 s | 1.18 s | claquement inversé qui monte (1,2 s) |
| `tick` | `film/tick.wav` | 0.07 s | 0.00 s | tic sec et brillant : mot surligné, clic d'UI |
| `type` | `film/type.wav` | 0.30 s | 0.01 s | frappe de clavier mécanique |
| `whoosh` | `film/whoosh.wav` | 0.30 s | 0.04 s | whoosh rapide (bâton fendant l'air) |
| `whoosh_soft` | `film/whoosh_soft.wav` | 0.42 s | 0.30 s | whoosh doux (coup de balai) |

## Vrais enregistrements (Openverse / Freesound, CC0)

| clé | fichier | durée | pic | description |
|---|---|---|---|---|
| `real_whoosh_air` | `openverse/whoosh_air.wav` | 0.49 s | 0.07 s | swoosh d'air court |
| `real_whoosh_deep` | `openverse/whoosh_deep.wav` | 3.16 s | 0.53 s | whoosh profond et long |
| `real_whoosh_swipe` | `openverse/whoosh_swipe.wav` | 0.45 s | 0.06 s | swipe rapide |

## Licences

- **earshot** (`film/`, `extras/`) : sons générés en code par [earshot](https://github.com/Leonxlnx/earshot),
  libres de tout usage, commercial compris, sans mention obligatoire. Les sons réalistes sont de nouvelles prises
  calculées à partir d'enregistrements du domaine public.
- **Openverse** (`openverse/`) : enregistrements Freesound sous licence CC0 (domaine public), aucune mention
  obligatoire. Sources, pour mémoire :

  - `real_whoosh_air` : « Swosh swoosh whoosh air sound, free, high quality » par qubodup, CC0 1.0, https://freesound.org/people/qubodup/sounds/60026
  - `real_whoosh_deep` : « Deep Whoosh #1 » par Kinoton, CC0 1.0, https://freesound.org/people/Kinoton/sounds/351256
  - `real_whoosh_swipe` : « Swipe Whoosh » par qubodup, CC0 1.0, https://freesound.org/people/qubodup/sounds/60007
