# GtoneInge

Site web d'ingé son et projet de montage vidéo.

## Montage vidéo : toujours passer par « monteur IA »

Pour chaque montage vidéo, utilise le dossier `monteur IA/` :

- `monteur IA/RUSH/` : les rushes à monter. Prends les vidéos sources ici.
- `monteur IA/références/` : les vidéos de référence pour le style, le rythme et le ton. Regarde-les avant de monter.
- `monteur IA/exports/` : range ici chaque vidéo montée finie.

Le dépôt est public : ces vidéos ne doivent jamais être commitées. `monteur IA/.gitignore` les exclut, ne le modifie pas pour les inclure.

## Outils

- `video/` : projet Remotion (motion design en code). `npm run studio` pour prévisualiser, `npm run render` pour rendre.
- `hyperframes/` : HyperFrames (HTML → vidéo), autre moteur de motion design. Voir `hyperframes/README.md`.
- `video/public/sfx/` : banque d'effets sonores (earshot et enregistrements CC0), voir `video/public/sfx/README.md`.
- Rends les aperçus de travail dans `video/out/`, et la version finie dans `monteur IA/exports/`.
- `video/src/olivier/` : exemple de montage hyper dynamique (détourage, scènes en motion design, effets calés sur le tempo). `python scripts/olivier/prepare.py` puis `npm run olivier` depuis `video/`. `kit.tsx` contient les éléments réutilisables pour les prochains montages.
- Version « à fond » du même montage : `npm run olivier:max`. Mondes 3D (three.js) dans `worlds.ts`, moteur dans `gl.tsx`, beat ajouté par `scripts/olivier/7_beat.py`, effets sur l'image entière par `scripts/olivier/8_fx.py`. C'est le niveau d'énergie que l'utilisateur demande : hyper dynamique, motion design total. Ne jamais déformer les visages.
