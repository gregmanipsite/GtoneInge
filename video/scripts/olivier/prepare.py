"""Prépare les images et la bande-son du montage « Olivier », à partir de monteur IA/RUSH/olivier.mp4.

Windows, Mac ou Linux. Rien de tout cela n'est envoyé sur GitHub (dépôt public). Une dizaine de minutes.
  pip install opencv-python-headless onnxruntime librosa soundfile scipy
  python scripts/olivier/prepare.py       (depuis le dossier video)
  npm run olivier                         (rendu, dans monteur IA/exports)
  npm run olivier:max                     (version « à fond » : 3D, beat, effets)
"""
import os, shutil, subprocess, sys, urllib.request
from pathlib import Path

here = Path(__file__).resolve().parent
video = here.parent.parent
rush = Path(sys.argv[1]) if len(sys.argv) > 1 else video.parent / "monteur IA" / "RUSH" / "olivier.mp4"
out, work = video / "public/assets/olivier", video / "out/olivier_work"
for d in (work / "rvm", out / "bg", out / "cut", out / "stk"):
    d.mkdir(parents=True, exist_ok=True)
env = {**os.environ, "OLIVIER_VIDEO": str(video), "RUSH": str(rush)}
run = lambda script, *a: subprocess.run([sys.executable, str(here / script), *a], cwd=work, env=env, check=True)

model = work / "rvm/rvm.onnx"
if not model.exists():
    urllib.request.urlretrieve("https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx", model)
run("1_mask.py", str(rush))                      # repère les textes incrustés
run("2_matte.py", str(rush), "2385", "2960", "B")  # efface les textes et détoure, deux passages du rush
run("2_matte.py", str(rush), "990", "1840", "A")
run("3_audio.py")                                # raccord musical exact : 96 temps = 61,440 s
shutil.copy(work / "edit.wav", out / "song.wav")
run("4_frames.py")                               # plan d'origine, détourage, autocollant
run("5_spectrum.py")                             # spectre pour les animations
run("7_beat.py")                                 # version « à fond » : beat ajouté à la chanson
