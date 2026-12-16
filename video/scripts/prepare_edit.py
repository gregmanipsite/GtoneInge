#!/usr/bin/env python3
"""Prepare the "casque = micro" edit.

Reads the local rush assets (never committed):
  public/assets/rush.mp4      H.264 SDR working copy of IMG_2144.MOV (30 fps CFR)
  public/assets/rush16k.wav   16 kHz mono audio, for cut refinement
  public/assets/words.json    whisper.cpp word-level transcript

Writes:
  src/casque/edit.json        clips (in source frames) + timed captions
  public/assets/edit_voice.wav  the edited, processed voice track

Usage: python3 scripts/prepare_edit.py   (from the video/ folder)
"""
import array
import math
import json
import os
import re
import subprocess
import wave

FPS = 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "public", "assets")

# Cut points in source seconds. Every cut sits inside a real pause (checked on
# 50 ms loudness windows): never cut inside a sentence, and never inside the
# headphone demo (3:05-3:40), where the speakers play the voice back and there
# is no silence to hide a cut.
CLIPS = [
    {"src": (194.30, 198.95), "section": "cold"},   # "Je parle dans mon casque." (voice through the headphones)
    {"src": (63.60, 74.75), "section": "class"},    # "la fameuse bobine mobile ... ça vous rappelle quoi ?"
    {"src": (78.78, 98.70), "section": "class"},    # "Le micro." "Donc le micro qui est ? ... version enceinte."
    {"src": (101.45, 111.05), "section": "class", "shift": 0.25},  # "un aimant, une bobine mobile ... émettre du son dans l'air."
    {"src": (119.55, 139.30), "section": "class"},  # "si je prends ce casque-là ... micro dynamique."
    {"src": (149.75, 157.10), "section": "demo"},   # "Si je prends mon petit jack TRS ... carte son."
    {"src": (172.80, 180.70), "section": "demo"},   # "si je commence à parler dedans ... j'ai vu du signal."
    {"src": (185.40, 191.40), "section": "demo"},   # "si je vous monte un peu plus, allô ... on m'entend."
    {"src": (270.75, 277.78), "section": "dj"},     # "Si jamais tu es DJ ... ça marche."
]
XFADE = 0.05  # seconds of audio handle on each side of a cut (100 ms crossfade)
OUTRO_FRAMES = 84

KEYWORDS = {
    "micro", "micros", "casque", "cardioïde", "bobine", "mobile", "dynamique",
    "signal", "dj", "système", "entrée", "marche", "gain", "allô", "m'entend",
    "jack", "trs", "auto-tune", "carte", "sm58", "cuivre", "aimant", "enceinte",
    "haut-parleur", "émettre", "recevoir",
}
FIXES = {"allo": "allô"}


def load_rms(path, hop=0.01):
    with wave.open(path, "rb") as w:
        rate = w.getframerate()
        data = array.array("h", w.readframes(w.getnframes()))
    n = int(rate * hop)
    out = []
    for i in range(0, len(data) - n, n):
        chunk = data[i:i + n]
        out.append((sum(s * s for s in chunk) / n) ** 0.5)
    return out, hop


def smooth(values, attack=0.6, release=0.18):
    out, y = [], 0.0
    for v in values:
        y += (v - y) * (attack if v > y else release)
        out.append(y)
    return out


def main():
    rms, hop = load_rms(os.path.join(ASSETS, "rush16k.wav"))
    words_raw = json.load(open(os.path.join(ASSETS, "words.json")))["transcription"]
    words = []
    for s in words_raw:
        text = s["text"].strip()
        if not text:
            continue
        words.append([s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000, text])
    # whisper clamps the first words of a segment to the same start: spread them
    # evenly up to the next word that has its own timestamp.
    i = 0
    while i < len(words):
        j = i
        while j + 1 < len(words) and abs(words[j + 1][0] - words[i][0]) < 0.02:
            j += 1
        if j > i and j + 1 < len(words):
            n = j - i + 1
            t0 = words[i][0]
            t1 = words[j][1] if words[j][1] - t0 > 0.1 * n else words[j + 1][0]
            t1 = max(t1, t0 + 0.16 * n)
            step = (t1 - t0) / n
            for k in range(i, j + 1):
                words[k][0] = t0 + (k - i) * step
                words[k][1] = max(words[k][1], words[k][0] + step * 0.8)
        i = j + 1

    clips, captions, env, cursor = [], [], [], 0
    for c in CLIPS:
        a, b = round(c["src"][0] * FPS), round(c["src"][1] * FPS)
        dur = b - a
        clips.append({"from": cursor, "duration": dur, "srcFrom": a, "section": c["section"]})
        shift = c.get("shift", 0)  # whisper runs early on some phrases
        for (t0, t1, text) in words:
            t0, t1 = t0 + shift, t1 + shift
            if not re.search(r"\w", text):
                continue
            # Keep any word that overlaps the clip (whisper timings drift a little).
            if t1 > a / FPS + 0.03 and t0 < b / FPS - 0.12:
                key = re.sub(r"[^\wà-ÿ'-]", "", text.lower())
                if key in FIXES:
                    text = re.sub(key, FIXES[key].capitalize(), text, flags=re.I)
                    key = FIXES[key]
                captions.append({
                    "text": text,
                    "start": cursor + min(dur - 6, max(0, round((t0 - a / FPS) * FPS))),
                    "end": cursor + min(dur, round((t1 - a / FPS) * FPS)),
                    "key": key in KEYWORDS,
                    "clip": len(clips) - 1,
                })
        # Voice envelope per output frame (0..1), for audio-reactive motion.
        for f in range(dur):
            t = (a + f) / FPS
            i0, i1 = int(t / hop), int((t + 1 / FPS) / hop)
            v = max(rms[i0:i1 + 1] or [0])
            db = 20 * math.log10(max(v, 1) / 32768)
            env.append(min(1, max(0, (db + 48) / 36)))
        cursor += dur

    # Keep word starts strictly increasing inside a clip.
    for i in range(1, len(captions)):
        prev, w = captions[i - 1], captions[i]
        if w["clip"] == prev["clip"] and w["start"] <= prev["start"]:
            w["start"] = prev["start"] + 2
            w["end"] = max(w["end"], w["start"] + 2)

    # Group words into short caption chunks (max 3 words, break on punctuation).
    chunk_id, count = 0, 0
    for i, w in enumerate(captions):
        if i > 0:
            prev = captions[i - 1]
            if (count >= 3 or re.search(r"[,.?!]$", prev["text"])
                    or w["clip"] != prev["clip"] or w["start"] - prev["end"] > 9):
                chunk_id, count = chunk_id + 1, 0
        w["chunk"] = chunk_id
        count += 1

    edit = {"fps": FPS, "outroFrames": OUTRO_FRAMES, "bodyFrames": cursor,
            "totalFrames": cursor + OUTRO_FRAMES, "clips": clips, "captions": captions,
            "env": [round(x, 3) for x in smooth(env)]}
    out_json = os.path.join(ROOT, "src", "casque", "edit.json")
    os.makedirs(os.path.dirname(out_json), exist_ok=True)
    json.dump(edit, open(out_json, "w"), ensure_ascii=False, indent=1)

    # Audio: each clip keeps a short handle past its cut and the neighbours
    # overlap with equal-power crossfades, so the room tone never drops out.
    # Then a light voice chain and a two-pass loudness normalisation (-14 LUFS).
    parts, labels = [], []
    for i, c in enumerate(clips):
        first, last = i == 0, i == len(clips) - 1
        pre = 0 if first else XFADE
        post = 0.15 if last else XFADE
        s0 = c["srcFrom"] / FPS - pre
        d = c["duration"] / FPS + pre + post
        fin = 0.02 if first else 2 * XFADE
        fout = 0.3 if last else 2 * XFADE
        delay = int(round((c["from"] / FPS - pre) * 1000))
        parts.append(
            f"[0:a]atrim=start={s0:.4f}:duration={d:.4f},asetpts=PTS-STARTPTS,"
            f"afade=t=in:d={fin}:curve=qsin,afade=t=out:st={d - fout:.4f}:d={fout}:curve=qsin,"
            f"adelay={delay}|{delay}[a{i}]")
        labels.append(f"[a{i}]")
    mix = ";".join(parts) + ";" + "".join(labels) + (
        f"amix=inputs={len(clips)}:normalize=0:duration=longest,highpass=f=75,"
        "acompressor=threshold=-24dB:ratio=2.5:attack=10:release=180:makeup=2")
    src = os.path.join(ASSETS, "rush.mp4")
    probe = subprocess.run(
        ["ffmpeg", "-hide_banner", "-y", "-i", src, "-filter_complex",
         mix + ",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[out]", "-map", "[out]", "-f", "null", "-"],
        check=True, capture_output=True, text=True).stderr
    m = json.loads(probe[probe.rindex("{"):probe.rindex("}") + 1])
    norm = (f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:"
            f"measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
            f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src,
        "-filter_complex", mix + f",{norm},aresample=48000,atrim=duration={cursor / FPS + 0.3:.3f}[out]",
        "-map", "[out]", "-ac", "2", "-c:a", "pcm_s16le",
        os.path.join(ASSETS, "edit_voice.wav"),
    ], check=True)

    print(f"{len(clips)} clips, {cursor / FPS:.1f}s + outro {OUTRO_FRAMES / FPS:.1f}s, "
          f"{len(captions)} words, {chunk_id + 1} caption chunks")


if __name__ == "__main__":
    main()
