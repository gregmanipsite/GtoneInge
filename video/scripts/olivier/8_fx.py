"""Effets sur l'image entière (onde de choc, écran brisé, flou de zoom, décalage RVB, glitch, mur d'écrans), calés sur le tempo.
  python 8_fx.py brut.mp4 sortie.mp4 [debut fin]"""
import sys, subprocess, numpy as np, cv2
from multiprocessing import Pool
W, H, N = 1080, 1920, 1368
B = lambda n: int(round(n * 19.2)) if n * 19.2 % 1 != .5 else int(n * 19.2 + .5)
CUTS = {B(3): .10, B(4): .12, B(5): .12, B(6): .12, B(14): .16, B(20): .14, B(36): .16, B(48): .16, B(58): .16, **{B(b): .12 for b in range(60, 67)}, B(66.5): .10}
SHOCK = {0: (540, 700, 1), 278: (540, 900, .8), 421: (540, 1100, 1), B(24): (540, 700, 1.2), 648: (540, 1200, 1.1), 664: (540, 1250, .6), 895: (540, 900, 1.2), 1129: (540, 1250, .7), 1286: (540, 800, 1.3)}
SPLIT = {0: 10, B(4): 16, B(6): 14, 278: 12, 421: 18, B(24): 26, B(25): 12, B(26): 14, B(27): 10, 648: 18, 895: 20, B(54): 14, B(55): 10, B(56): 10, B(57): 10, B(58): 12, B(66): 14, 1286: 24}
GLITCH = {B(4): 4, B(24) + 9: 4, B(25) + 9: 3, B(26) + 10: 4, 1258: 4, B(66.5): 4, 1360: 4}
SHATTER = {B(24): 15, B(54): 14}
WALL = [(127, 133), (1262, 1267)]
FLASH = {B(24): .55, 895: .35, 1286: .55}
FULL = [(B(24), B(50)), (B(54), 1286)]          # passages où le beat tape : petite secousse sur chaque temps
gy, gx = np.mgrid[0:H, 0:W].astype('f4')
SAFE = np.clip((np.hypot(gx - 540, (gy - 760) * .85) - 430) / 220, 0, 1)   # l'onde ne déforme jamais le visage
def scale(im, s, cx=540, cy=800, dx=0, dy=0, r=0):
    m = cv2.getRotationMatrix2D((cx, cy), r, s); m[:, 2] += dx, dy
    return cv2.warpAffine(im, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
def zoomblur(im, a, k=9):
    acc = np.zeros_like(im, 'f4')
    for i in range(k): acc += scale(im, 1 + a * i / k)
    return (acc / k).astype('u1')
def ripple(im, cx, cy, d, amp):
    dx, dy = gx - cx, gy - cy; r = np.sqrt(dx * dx + dy * dy) + 1e-3; R = 60 + d * 115; k = amp * 62 * (1 - d / 15) * np.exp(-((r - R) / 85) ** 2) * SAFE
    out = cv2.remap(im, gx - dx / r * k, gy - dy / r * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    rim = np.exp(-((r - R) / 22) ** 2) * 70 * amp * (1 - d / 15); return np.clip(out + rim[..., None], 0, 255).astype('u1')
def split(im, px):
    o = im.copy(); o[:, :, 2] = scale(im[:, :, 2], 1 + px / 900, dx=px * .6); o[:, :, 0] = scale(im[:, :, 0], 1 + px / 900, dx=-px * .6); return o
def glitch(im, f, k):
    g = np.random.default_rng(f * 7); o = im.copy()
    for _ in range(int(15 * k) + 4):
        y = int(g.integers(0, H - 20)); h = int(g.integers(8, 130)); o[y:y + h] = np.roll(im[y:y + h], int(g.integers(-190, 190) * k), 1)
        if g.random() < .35: o[y:y + h] = np.roll(o[y:y + h], 1, 2)
    return o
def wall(im, t):  # l'image se multiplie : 4, 9 puis 16 écrans, une rangée sur deux glisse
    k = min(4, 2 + t // 2); w, h = -(-W // k), -(-H // k); s = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA); tint = [(1, 1, 1), (1.25, .75, 1.1), (.7, 1.1, 1.25), (1.2, 1.1, .7)]
    o = np.vstack([np.roll(np.hstack([np.clip(s * np.array(tint[(x + y + t // 2) % 4]), 0, 255) for x in range(k)]), (1 if y % 2 else -1) * t * 22, 1) for y in range(k)]); return np.ascontiguousarray(o[:H, :W].astype('u1'))
def shards(seed):
    g = np.random.default_rng(seed); s = cv2.Subdiv2D((-10, -10, W + 20, H + 20)); c = np.array([540, 760.])
    for x, y in [(0, 0), (W, 0), (0, H), (W, H), (W // 2, 0), (W // 2, H), (0, H // 3), (W, H // 3), (0, 2 * H // 3), (W, 2 * H // 3)]: s.insert((float(x), float(y)))
    for i in range(85):
        a = g.random() * 6.283; r = 60 + 1150 * g.random() ** 1.3; p = c + r * np.array([np.cos(a), np.sin(a)])
        if 2 < p[0] < W - 2 and 2 < p[1] < H - 2: s.insert((float(p[0]), float(p[1])))
    t = s.getTriangleList().reshape(-1, 3, 2); return [q for q in t if (q[:, 0] >= 0).all() and (q[:, 0] <= W).all() and (q[:, 1] >= 0).all() and (q[:, 1] <= H).all()]
def shatter(new, old, d, seed):
    g = np.random.default_rng(seed + 1); o = new.copy(); c = np.array([540, 760.]); L = []
    for q in shards(seed):
        m = q.mean(0); v = m - c; dist = np.hypot(*v); w = g.normal(size=3); w /= np.linalg.norm(w); sp = .7 + g.random() * 1.1; L.append((q, m, v / (dist + 40), dist, w, sp))
    for q, m, u, dist, w, sp in sorted(L, key=lambda z: z[5]):
        t = max(0, d - dist / 420); ang = t * .16 * sp; z = 1 + (t * .075 * sp) ** 1.25 * 2.2
        p = np.c_[q - m, np.zeros(3)]; p = p * np.cos(ang) + np.cross(w, p) * np.sin(ang) + np.outer(p @ w, w) * (1 - np.cos(ang))
        ctr = m + u * t * 46 * sp + np.array([0, 2.2 * t * t]); per = 1400 / (1400 - np.clip(p[:, 2:], -900, 900)); dst = (c + (ctr - c) * z ** .5 + p[:, :2] * per * z).astype('f4')
        x0, y0 = np.floor(dst.min(0)).astype(int); x1, y1 = np.ceil(dst.max(0)).astype(int) + 1; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
        if x1 - x0 < 2 or y1 - y0 < 2 or abs(np.linalg.det(np.stack([dst[1] - dst[0], dst[2] - dst[0]]))) < 30: continue
        M = cv2.getAffineTransform(q.astype('f4'), dst - np.array([x0, y0], 'f4')); pic = cv2.warpAffine(old, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        k = np.zeros((y1 - y0, x1 - x0), 'u1'); pts = np.round(dst - [x0, y0]).astype('i4'); cv2.fillConvexPoly(k, pts, 255, cv2.LINE_AA); light = 1 + .55 * np.sin(ang * 2 + sp * 5) * min(1, t / 3)
        a = k[..., None] / 255.; roi = o[y0:y1, x0:x1]; roi[:] = (roi * (1 - a) + np.clip(pic * light, 0, 255) * a).astype('u1'); cv2.polylines(roi, [pts], True, (255, 255, 255), 3 if t > 0 else 2, cv2.LINE_AA)
    return o
def fx(f, im, old):
    for c, n in SHATTER.items():
        if c <= f < c + n: im = shatter(im, old[c], f - c, c)
    for a, b in WALL:
        if a <= f < b: im = wall(im, f - a)
    for c, a in CUTS.items():
        d = f - c
        if -3 <= d <= 4: im = zoomblur(im, a * {-3: .35, -2: .8, -1: 1.7, 0: 1.7, 1: 1.0, 2: .55, 3: .28, 4: .12}[d])
    for c, (x, y, a) in SHOCK.items():
        if 0 <= f - c < 15: im = ripple(im, x, y, f - c, a)
    px = max([p * np.exp(-(f - c) / 3.2) for c, p in SPLIT.items() if 0 <= f - c < 14] + [0])
    if px > 1: im = split(im, px)
    for c, n in GLITCH.items():
        if c <= f < c + n: im = glitch(im, f, 1 - (f - c) / n * .6)
    if any(a <= f < b for a, b in FULL):
        ph = f % 19.2; k = np.exp(-ph / 3); im = scale(im, 1.012 + .022 * k, dx=np.sin(f * 2.1) * 9 * k, dy=np.cos(f * 2.7) * 9 * k, r=np.sin(f * 1.7) * .5 * k)
    for c, a in FLASH.items():
        d = f - c
        if 0 <= d < 7: im = np.clip(im + 255 * a * (1 - d / 7) ** 2, 0, 255).astype('u1')
    return im
def read(src, a, n):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', f'{max(0, a / 30 - .001):.4f}', '-i', src, '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        yield np.frombuffer(b, 'u1').reshape(H, W, 3).copy()
def part(j):
    cv2.setNumThreads(1); src, out, a, b = j; old = {c: next(read(src, c - 1, 1)) for c, n in SHATTER.items() if a < c + n and b > c}
    e = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20',
        '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', out], stdin=subprocess.PIPE)
    for i, im in enumerate(read(src, a, b - a)): e.stdin.write(fx(a + i, im, old).tobytes())
    e.stdin.close(); e.wait(); return out
if __name__ == '__main__':
    src, dst = sys.argv[1:3]; a, b = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, N); K = 12; e = np.linspace(a, b, K + 1).astype(int)
    with Pool(4) as p: parts = p.map(part, [(src, f'{dst}.{i:02d}.mp4', int(e[i]), int(e[i + 1])) for i in range(K)], chunksize=1)
    import os
    with open(dst + '.txt', 'w') as t: t.writelines(f"file '{os.path.abspath(q)}'\n" for q in parts)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', dst + '.txt', '-c', 'copy', dst], check=True); [os.remove(q) for q in parts + [dst + '.txt']]; print('ok', dst)
