"""Remix : batterie, basse 808 et percussions calées sur la chanson (93,75 BPM, accords tous les 3 temps : si b, si b, do, la).
Entrée : edit.wav (3_audio.py). Sortie : public/assets/olivier/song_beat.wav"""
import os, subprocess, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt
s, sr = sf.read('edit.wav'); n = len(s); B = .64; rng = np.random.default_rng(7)
tune = 2 ** (librosa.estimate_tuning(y=s[:sr * 20].mean(1).astype('f4'), sr=sr) / 12); print('accordage', round(1200 * np.log2(tune), 1), 'cents')
T = lambda d: np.arange(int(d * sr)) / sr
def filt(x, kind, f): return sosfilt(butter(2, f, kind, fs=sr, output='sos'), x)
def noise(d): return rng.normal(size=int(d * sr))
def kick():
    t = T(.34); return np.tanh(2.2 * np.sin(2 * np.pi * (48 * t + 150 * .028 * (1 - np.exp(-t / .028)))) * np.exp(-t / .13)) + .25 * filt(noise(.34), 'hp', 3000) * np.exp(-t / .004)
def clap():
    t = T(.28); e = sum(np.exp(-np.clip(t - d, 0, None) / (.008 if d < .02 else .075)) * (t >= d) for d in (0, .011, .022)); return filt(noise(.28), 'bp', [900, 5200]) * e * .8
def hat(d=.03): t = T(d * 5); return filt(noise(d * 5), 'hp', 8000) * np.exp(-t / d)
def dum(): t = T(.3); return np.sin(2 * np.pi * (92 * t + 60 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .085) + .15 * filt(noise(.3), 'bp', [300, 1500]) * np.exp(-t / .012)
def tek(f=1): t = T(.12); return (.55 * np.sin(2 * np.pi * 510 * f * t) + .4 * np.sin(2 * np.pi * 865 * f * t)) * np.exp(-t / .022) + filt(noise(.12), 'bp', [2500, 7500]) * np.exp(-t / .009)
def bass(f, d):
    t = T(d); e = np.minimum(1, t / .006) * np.exp(-t / .75) * np.clip((d - t) / .05, 0, 1); return np.tanh(1.8 * np.sin(2 * np.pi * f * tune * t) * e) + .12 * np.sin(4 * np.pi * f * tune * t) * e
dr = np.zeros((n + sr * 2, 2)); lo = np.zeros(n + sr * 2)
def put(x, b, g, pan=0):
    i = int(round(b * B * sr)); i = max(0, i); dr[i:i + len(x), 0] += x * g * (1 - max(0, pan)); dr[i:i + len(x), 1] += x * g * (1 + min(0, pan))
kicks = []
def K(b, g=1): put(kick(), b, .5 * g); kicks.append((b, g))
root = lambda b: {0: 58.27, 1: 58.27, 2: 65.41, 3: 55.0}[int((b - 9) % 12 // 3)]
def low(b, d, g=.42):
    x = bass(root(b), d * B); i = int(round(b * B * sr)); lo[i:i + len(x)] += x * g
def perc(b0, b1, g=1):  # percussion orientale : accents de la guitare sur les 3e et 6e croches
    pat = [('d', 1), ('t', .45), ('t', 1), ('d', .7), ('t', .45), ('t', 1)]
    for k in range(int(b0 * 2), int(b1 * 2)):
        w, v = pat[k % 6]; put(dum() if w == 'd' else tek(1 + .04 * rng.random()), k / 2, .26 * g * v, .3 if w == 't' else 0)
        if w == 't' and v == 1: put(tek(1.12), k / 2 + .25, .09 * g, -.35)
def hats(b0, b1, g=1, sub=4):
    for k in range(int(b0 * sub), int(b1 * sub)): put(hat(.05 if k % 4 == 2 else .02), k / sub, (.15 if k % 4 == 2 else .07) * g, -.2 if k % 2 else .15)
def groove(b0, b1, g=1):
    for b in range(b0, b1):
        K(b, g)
        if b % 2: put(clap(), b, .30 * g)
        if b % 3 == 0: low(b, 1.45)
        elif b % 3 == 1: low(b + .5, .95, .36)
        elif b % 3 == 2: low(b + .5, .45, .32)
    hats(b0, b1, g); perc(b0, b1, g)
for b in (0, 3, 4, 5, 6): K(b, .9)
for b in (4, 6): put(clap(), b, .26)
perc(3, 7, .8)
# 7-14 : l'appel, sans batterie
for b in range(14, 20): K(b, .85); low(b, .9, .3) if b % 3 == 0 else None
perc(14, 22, .8); hats(17, 20, .7)
for k in range(24): put(clap() * .8, 21 + k / 8, .05 + .16 * (k / 24) ** 2)   # roulement avant le drop
groove(24, 34)
for k in range(8): put(tek(1 + k * .05), 33 + k / 8, .12 + .02 * k)
groove(34, 48)
for k in range(8): put(clap() * .8, 47 + k / 8, .06 + .015 * k)
groove(48, 50); perc(50, 52.5, .8); K(50); K(51, .7); K(52.5, 1); low(52.5, 1.4)
for k in range(8): put(clap() * .8, 53 + k / 8, .05 + .02 * k)
groove(54, 66); hats(60, 66, .7, 8)
K(66); K(66.5)
for k in range(8): put(clap(), 66 + k / 8, .10 + .02 * k)
K(67, 1.15); put(clap(), 67, .3); low(67, 2.2, .45)
dr = dr[:n]; lo = lo[:n]
# pompe : la chanson s'efface un peu sous chaque grosse caisse
duck = np.ones(n)
for b, g in kicks:
    i = int(b * B * sr); t = T(.3); j = min(n, i + len(t)); duck[i:j] = np.minimum(duck[i:j], 1 - .34 * g * np.exp(-t[:j - i] / .09))
song = s * duck[:, None]
# le grave de la chanson laisse la place à la 808, puis filtre qui se ferme avant le drop
hp = np.stack([filt(song[:, c], 'hp', 120) for c in (0, 1)], 1); w = np.zeros(n); w[int(24 * B * sr):int(50 * B * sr)] = 1; w[int(54 * B * sr):int(67 * B * sr)] = 1
w = np.convolve(w, np.ones(400) / 400, 'same')[:, None]; song = song * (1 - w) + hp * w
a, b = int(22.9 * B * sr), int(24 * B * sr); thin = np.stack([filt(song[:, c], 'hp', 700) for c in (0, 1)], 1); r = np.linspace(0, 1, b - a)[:, None] ** .8; song[a:b] = song[a:b] * (1 - r) + thin[a:b] * r
g = np.ones(n); g[b - int(.11 * sr):b] = 0; g = np.convolve(g, np.ones(300) / 300, 'same')[:, None]       # silence d'un souffle, puis le drop
room = np.stack([filt(dr[:, c], 'hp', 60) for c in (0, 1)], 1)
mix = (song + room * .62 + np.minimum(1, duck + .1)[:, None] * lo[:, None] * .44) * g
sf.write('beat_raw.wav', mix, sr, subtype='FLOAT')
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); i, j = int(24 * B * sr), int(48 * B * sr)
print('niveaux dB (drop) chanson', db(song[i:j]), 'batterie', db(room[i:j] * .62), 'basse', db(lo[i:j] * .44))
out = os.path.join(os.environ['OLIVIER_VIDEO'], 'public/assets/olivier/song_beat.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'beat_raw.wav', '-af', 'volume=0dB,alimiter=limit=0.8:attack=3:release=70:level=false:latency=1', '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
