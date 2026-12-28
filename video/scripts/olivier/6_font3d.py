"""Contours de la police Anton pour les lettres en relief (src/olivier/anton3d.json). Demande : pip install fonttools brotli"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
f = TTFont('public/fonts/Anton.woff2'); gs = f.getGlyphSet(); cm = f.getBestCmap(); G = {}
for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈŒ’'!0123456789·":
    if ord(ch) not in cm:
        print('absent', ch); continue
    n = cm[ord(ch)]; p = DecomposingRecordingPen(gs); gs[n].draw(p); o = []
    for op, a in p.value:
        if op == 'moveTo': o += ['m', *a[0]]
        elif op == 'lineTo': o += ['l', *a[0]]
        elif op == 'curveTo': o += ['b', *a[2], *a[0], *a[1]]
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None:
                off = pts[:-1]; st = ((off[-1][0] + off[0][0]) / 2, (off[-1][1] + off[0][1]) / 2); o += ['m', *st]; pts = off + [st]
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                o += ['q', *e, *c]
    G[ch] = {'ha': gs[n].width, 'o': ' '.join(v if isinstance(v, str) else str(round(v)) for v in o)}
u = f['head'].unitsPerEm
json.dump({'glyphs': G, 'familyName': 'Anton', 'resolution': u, 'boundingBox': {'yMin': 0, 'yMax': u, 'xMin': 0, 'xMax': u}, 'underlineThickness': 50}, open('src/olivier/anton3d.json', 'w'), separators=(',', ':'))
print(len(G), 'lettres')
