// Les décors 3D du montage. Chaque monde reçoit f (image de la chanteuse) et t (images écoulées dans la scène).
import * as THREE from "three";
import { beat, kick, P } from "./kit";
import SPEC from "./spec.json";
import { aim, burst, cam, confetti, DIST, faceAt, flat, heartGeo, Hero, leafGeo, lights, lit, Live, R, silhouette, Swarm, word3d, X, Y, type World } from "./gl";

const spec = SPEC as number[][];
const { sin, cos, PI, exp, max, min, abs, floor } = Math;
const cl = (v: number, a = 0, b = 1) => min(b, max(a, v));
const lin = (t: number, a: number, b: number, x = 0, y = 1) => x + (y - x) * cl((t - a) / (b - a));
const sm = (t: number, a: number, b: number, x = 0, y = 1) => { const q = cl((t - a) / (b - a)); return x + (y - x) * q * q * (3 - 2 * q); };
const outX = (t: number, a: number, b: number, x = 0, y = 1) => { const q = cl((t - a) / (b - a)); return x + (y - x) * (q >= 1 ? 1 : 1 - 2 ** (-10 * q)); };
const inQ = (t: number, a: number, b: number, x = 0, y = 1) => { const q = cl((t - a) / (b - a)); return x + (y - x) * q * q * q; };
const back = (t: number, a: number, b: number) => { const q = cl((t - a) / (b - a)) - 1; return 1 + 3.2 * q * q * q + 2.2 * q * q; };
const POP = [P.pink, P.yellow, P.blue, P.green, P.orange, P.ice, P.red];
const fog = (s: THREE.Scene, c: string, a: number, b: number) => { s.fog = new THREE.Fog(c, a, b); };
const glow = (c: string, o = 0.5) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const k = document.createElement("canvas"); k.width = w; k.height = h; draw(k.getContext("2d")!);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

/* 0 — Titre en relief : les lettres percutent l'écran, tempête de cœurs */
export const hook = (): World => {
  const scene = new THREE.Scene(); lights(scene, 1.7, 2.2);
  const camera = cam(); const hero = new Hero(); scene.add(hero.mesh);
  const w = word3d("L’OLIVIER", 2.5, P.white, P.blue, 1.5); w.group.position.set(0, 7.0, -2.2); w.group.rotation.z = 0.08; scene.add(w.group);
  const big = new THREE.Mesh(heartGeo(0.5), lit(P.red)); big.position.set(0, 0.6, -6); scene.add(big);
  const hearts = new Swarm(heartGeo(0.55), new THREE.MeshLambertMaterial(), 90, [P.yellow, P.white, P.red, "#ff7ac0", P.blue], "hh"); scene.add(hearts.mesh);
  return { scene, camera, async update({ f, t }) {
    await hero.set(f);
    const k = kick(f, 4), a = sin(t / 13 - 0.7) * 0.42;
    hero.mesh.position.set(0, -3.4, 0); hero.mesh.scale.setScalar(1.08 + 0.03 * k); hero.mesh.rotation.y = a * 0.75;
    const push = outX(t, 0, 9, 9, 0) - inQ(t, 48, 58, 0, 13);
    aim(camera, sin(a) * DIST, 1.5 * sin(t / 11), cos(a) * DIST + push, 0, 0.2, 0, a * 0.12);
    w.letters.forEach((l, i) => {
      const q = back(t + 13, i * 0.9, i * 0.9 + 9);
      const j = exp(-(((f % 19.2) - i * 0.8) ** 2) / 6);
      l.position.set(l.userData.x, j * 0.55, (1 - q) * 14 + j * 1.2); l.rotation.set((1 - q) * 2.4, -a * 0.5 + (1 - q) * 3, j * 0.12 * (i % 2 ? 1 : -1));
    });
    big.scale.setScalar(4.6 + 0.9 * k); big.rotation.y = sin(t / 9) * 0.35;
    hearts.each((o, i) => {
      const an = R(`ha${i}`) * 6.283, sp = 0.6 + R(`hs${i}`), z = ((R(`hz${i}`) * 60 + t * 0.95 * sp) % 60) - 38, r = (z > -3 ? 7.4 : 5.2) + R(`hr${i}`) * 7;
      o.position.set(cos(an + t * 0.012) * r, sin(an + t * 0.012) * r * 1.5, z); o.rotation.set(sin(t / 9 + i) * 0.5, t * 0.09 * sp + i, sin(i) * 0.5); o.scale.setScalar(0.45 + R(`hq${i}`) * 0.75);
    });
  } };
};

/* 1 — L'appel : galaxie, faisceaux et couronne de son en 3D (sobre : pas de blague ici) */
export const cosmos = (): World => {
  const scene = new THREE.Scene(); lights(scene, 1.6, 1.8);
  const camera = cam(); const hero = new Hero("cut"); scene.add(hero.mesh);
  const N = 5200, p = new Float32Array(N * 3), c = new Float32Array(N * 3), cs = [P.ice, "#ffffff", "#7b8bff", P.pink, P.yellow].map((q) => new THREE.Color(q));
  for (let i = 0; i < N; i++) {
    const arm = i % 4, d = 4 + 46 * R(`d${i}`) ** 0.8, a = arm * PI / 2 + d * 0.13 + (R(`a${i}`) - 0.5) * 0.9;
    p.set([cos(a) * d, sin(a) * d, (R(`z${i}`) - 0.5) * 9], i * 3); cs[floor(R(`c${i}`) * 5)].toArray(c, i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  const dot = canvasTex(64, 64, (k) => { const q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "#fff"); q.addColorStop(0.3, "rgba(255,255,255,.7)"); q.addColorStop(1, "transparent"); k.fillStyle = q; k.fillRect(0, 0, 64, 64); });
  const galaxy = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.34, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); galaxy.position.z = -26; scene.add(galaxy);
  const beams = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 60).translate(0, 30, 0), glow(i % 3 ? "#5b7bff" : "#8fe3ff", 0.17)); m.position.set(0, 2, -9); scene.add(m); return m; });
  const bars = new Swarm(new THREE.BoxGeometry(0.34, 1, 0.34).translate(0, 0.5, 0), new THREE.MeshBasicMaterial(), 96, undefined); const col = new THREE.Color(); scene.add(bars.mesh);
  for (let i = 0; i < 96; i++) bars.mesh.setColorAt(i, col.setHSL(0.55 + 0.38 * (0.5 + 0.5 * sin((i / 96) * PI * 4)), 1, 0.66));
  const rings = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 120), glow([P.ice, P.pink, P.yellow][i % 3], 1)); m.position.z = -3; scene.add(m); return m; });
  const crown = new THREE.Group(); crown.add(bars.mesh); scene.add(crown);
  return { scene, camera, async update({ f, t }) {
    await hero.set(f);
    const k = kick(f, 4), h = faceAt(f), a = sin(t / 34) * 0.4;
    hero.mesh.position.set(0, -2.6, 0); hero.mesh.rotation.y = a * 0.7; hero.mesh.scale.setScalar(1.1);
    aim(camera, sin(a) * DIST, sin(t / 40) * 3, cos(a) * DIST - sm(t, 0, 134, -3, 4.5) + outX(t, 0, 16, 12, 0), 0, 0.6, 0, sin(t / 50) * 0.05);
    galaxy.rotation.z = -t * 0.011; galaxy.scale.setScalar(1 + 0.05 * k);
    beams.forEach((m, i) => { m.rotation.z = (i / 14) * PI * 2 + t * 0.006; m.scale.x = 1.2 + 2.6 * (spec[min(f, spec.length - 1)][(i * 2) % 36] ?? 0); });
    crown.position.set(0, -4.1, 0); crown.rotation.set(0.24, t * 0.016, 0.06);
    const b = spec[min(f, spec.length - 1)];
    bars.each((o, i) => { const an = (i / 96) * PI * 2, v = b[i % 48 < 24 ? i % 24 : 23 - (i % 24)] ?? 0; o.position.set(cos(an) * 7.2, 0, sin(an) * 7.2); o.rotation.y = -an; o.scale.set(1, 0.15 + v * 4.6, 1); });
    rings.forEach((m, i) => { const age = t - i * 15 + 6; m.visible = age > 0 && age < 58; m.position.set(h.x, h.y - 2.6, -3); m.scale.setScalar(3 + age * 0.34); (m.material as THREE.MeshBasicMaterial).opacity = 1 - age / 58; });
  } };
};

/* 2 — La ville : chanteuse géante, l'onde de sa voix soulève les immeubles */
const windows = (dark: string, seed: string) => canvasTex(128, 256, (c) => {
  c.fillStyle = dark; c.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const r = R(`${seed}${x},${y}`); if (r > 0.35) { c.fillStyle = r > 0.85 ? "#8fe3ff" : r > 0.7 ? "#ff7ac0" : "#ffe15a"; c.fillRect(8 + x * 20, 6 + y * 16, 12, 9); } }
});
export const city = (): World => {
  const scene = new THREE.Scene(); lights(scene, 2.2, 2.2); fog(scene, "#7a1fd8", 50, 150);
  const camera = cam(); const hero = new Hero(); scene.add(hero.mesh);
  const echo = [P.ice, P.pink, P.yellow].map((c) => { const l = new Live("cut", 540, 960); const m = silhouette(l, c); scene.add(m); return { l, m }; });
  const G = [["#150b52", "a"], ["#2a0f6e", "b"], ["#0d1a5e", "c"]].map(([d, s]) => {
    const roof = lit(P.pink), side = new THREE.MeshLambertMaterial({ map: windows(d, s), emissive: 0x332255 });
    return { m: new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), [side, side, roof, roof, side, side], 170), spots: [] as number[][] };
  });
  let n = 0;
  for (let gx = -9; gx <= 9; gx++) for (let gz = 0; gz < 26; gz++) {
    const x = gx * 4.4, z = 42 - gz * 4.4;
    if (abs(gx) < 1 && z > -6) continue; // l'avenue de la caméra
    if (abs(x) < 15 && z < -8 && z > -17) continue; // la place de la géante
    const r = R(`h${gx},${gz}`), hh = z > -8 ? 3 + r * (abs(gx) < 3 ? 6 : 12) : 10 + r * 16;
    if (G[n % 3].spots.length < 170) G[n % 3].spots.push([x, z, hh, 3 + R(`w${n}`) * 0.7]); n++;
  }
  G.forEach((q) => { q.m.count = q.spots.length; q.m.frustumCulled = false; scene.add(q.m); });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), flat("#12083f")); scene.add(ground);
  const dash = new Swarm(new THREE.PlaneGeometry(0.35, 2.2).rotateX(-PI / 2), flat(P.yellow), 24); scene.add(dash.mesh);
  const waves = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 90), glow([P.yellow, P.ice, P.pink][i % 3], 0.9)); scene.add(m); return m; });
  const beams = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(3, 60, 24, 1, true).translate(0, -30, 0).rotateX(PI), glow([P.yellow, P.pink, P.ice][i % 3], 0.16)); m.position.set((i - 2.5) * 11, 0, -26); scene.add(m); return m; });
  const o = new THREE.Object3D();
  return { scene, camera, async update({ f, t }) {
    await Promise.all([hero.set(f), ...echo.map((e, i) => e.l.set(f - 5 - i * 5))]);
    const k = kick(f, 4), S = 2.7 + 0.08 * k;
    hero.mesh.scale.setScalar(S); hero.mesh.position.set(0, 15, -12); hero.mesh.rotation.z = sin(t / 15) * 0.03;
    echo.forEach(({ m }, i) => { const q = 1 + (0.1 + 0.09 * i) * (1 + 0.5 * k); m.scale.setScalar(S * q); m.position.set(0, 15 + 5 * (q - 1), -13.5 - i); });
    const fly = sm(t, -8, 52);
    aim(camera, sin(t / 17) * 1.6 * (1 - fly) + sin(t / 30) * 9 * fly, 2.2 + 21 * fly, 66 - 14 * fly - t * 0.05, 0, lin(t, 0, 50, 9, 21), -12, sin(t / 17) * 0.1);
    G.forEach(({ m, spots }) => {
      spots.forEach(([x, z, h, w], i) => {
        const d = Math.hypot(x, z + 12); let j = 0;
        for (let q = 0; q < 6; q++) { const r = (t - q * 19.2) * 2.4; if (r > 0) j += exp(-((d - r) ** 2) / 22); }
        const up = back(t, -6 + d * 0.16, 5 + d * 0.16);
        o.position.set(x, 0, z); o.scale.set(w, max(0.01, h * up * (1 + 0.75 * j)), w); o.rotation.y = 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    });
    dash.each((m, i) => { m.position.set(0, 0.03, 62 - ((i * 5 + t * 1.4) % 120)); });
    waves.forEach((m, i) => { const r = (t - i * 19.2) * 1.5; m.visible = r > 2 && r < 80; m.position.set(0, 22, -10.8); m.scale.setScalar(max(0.1, r)); (m.material as THREE.MeshBasicMaterial).opacity = cl(1 - r / 70); });
    beams.forEach((m, i) => { m.rotation.z = sin(t / 14 + i * 1.3) * 0.5; });
  } };
};

/* 3 — SALAAAAAM : le mot tourne autour d'elle en anneau */
export const ring = (): World => {
  const scene = new THREE.Scene(); lights(scene, 1.8, 2);
  const camera = cam(); const hero = new Hero(); scene.add(hero.mesh);
  const cdTex = canvasTex(1024, 1024, (c) => {
    const g = c.createConicGradient(0, 512, 512); ["#f6f7ff", "#9fd8ff", "#ffb3ea", "#fff7a0", "#b6ffcf", "#f6f7ff", "#9fa8ff", "#ffb3ea", "#ffffff", "#b6fff6", "#f6f7ff"].forEach((q, i) => g.addColorStop(i / 10, q));
    c.fillStyle = g; c.beginPath(); c.arc(512, 512, 510, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.35)"; for (let r = 170; r < 500; r += 14) { c.beginPath(); c.arc(512, 512, r, 0, 7); c.stroke(); }
    c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(512, 512, 62, 0, 7); c.fill(); });
  const cds = Array.from({ length: 13 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cdTex, side: THREE.DoubleSide, alphaTest: 0.5 })); scene.add(m); m.userData.i = i; return m; });
  const mk = (txt: string, R0: number, size: number, front: string, side: string) => {
    const w = word3d(txt, size, front, side, 0.8, P.ink, 0.09); const g = new THREE.Group(); g.add(w.group); scene.add(g);
    w.letters.forEach((l) => { const a = l.userData.x / R0; l.position.set(sin(a) * R0, 0, cos(a) * R0); l.rotation.y = a; }); return { g, l: w.letters };
  };
  const A = mk("SALAAAAAAAAAM", 7.0, 2.5, P.white, P.pink), B = mk("ALEYKOUMOU !!", 8.0, 1.95, P.yellow, P.blue);
  const conf = confetti(260, "sal"); scene.add(conf.mesh);
  return { scene, camera, async update({ f, t }) {
    await hero.set(f);
    const k = kick(f, 4), h = 397 - 384, al = 421 - 384;
    hero.mesh.position.set(0, -3.2 + 0.25 * k, 0); hero.mesh.scale.setScalar(1.06 + outX(t, h, al, 0, 0.1));
    aim(camera, sin(t / 16) * 6, 1 + 3.5 * sm(t, 0, 40), DIST + 1 - 5 * exp(-max(0, t - al) / 5) * (t >= al ? 1 : 0), 0, 0, 0, sin(t / 12) * 0.07);
    A.g.position.set(0, 1.2, 0); A.g.rotation.set(0.62, 0.85 - (t - h) * 0.034, 0.12, "XYZ");
    A.l.forEach((l, i) => l.scale.setScalar(max(0.001, back(t, h + i * 1.9, h + i * 1.9 + 7)) * (t < h ? 0.001 : 1)));
    B.g.position.set(0, -3.9, 0); B.g.rotation.set(0.2, 0.75 - (t - al) * 0.036, -0.12, "XYZ");
    B.l.forEach((l, i) => l.scale.setScalar(t < al ? 0.001 : max(0.001, back(t, al + i * 0.7, al + i * 0.7 + 8)) * (1 + 0.12 * k)));
    cds.forEach((m, i) => {
      if (!i) { m.position.set(0, 1, -7); m.scale.setScalar(15 * max(0.01, back(t, 0, 12))); m.rotation.set(0, sin(t / 10) * 0.3, t * 0.13); return; }
      const a = i * 2.4, z = ((i * 7 + t * 0.8) % 50) - 34; m.position.set(cos(a) * (7 + (i % 3) * 2), sin(a) * 10, z); m.scale.setScalar(2.6); m.rotation.set(t * 0.11 + i, t * 0.07 * (i % 2 ? 1 : -1), t * 0.2);
    });
    burst(conf, t - al, { y: -1, z: -1, v: 1.15, seed: "sal" });
  } };
};

/* 4 — Tornade de photos */
export const tornado = (): World => {
  const scene = new THREE.Scene(); lights(scene, 1.8, 2); fog(scene, "#1b2dff", 26, 70);
  const camera = cam(); const hero = new Hero(); scene.add(hero.mesh);
  const srcs = Array.from({ length: 18 }, (_, i) => new Live("cut", 256, 312, (c, img) => {
    c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 312); c.save(); c.beginPath(); c.rect(14, 14, 228, 234); c.clip(); c.fillStyle = POP[i % 7]; c.fillRect(14, 14, 228, 234); c.drawImage(img, 6, 10, 244, 434); c.restore(); }));
  let loaded = false;
  const N = 210, cards = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.5), new THREE.MeshBasicMaterial({ map: srcs[i % 18].tex, side: THREE.DoubleSide })); scene.add(m); return m; });
  const w = word3d("AIMÉS", 2.75, P.white, P.pink, 1.3); w.group.position.set(0, -5.6, 4.2); w.group.rotation.set(-0.08, 0, 0.07); scene.add(w.group);
  return { scene, camera, async update({ f, t }) {
    if (!loaded) { for (let i = 0; i < 18; i++) await srcs[i].set((i * 71 + 25) % 1280); loaded = true; }
    await hero.set(f);
    const k = kick(f, 4), at = 554 - 518;
    hero.mesh.position.set(0, -2.6, 0); hero.mesh.scale.setScalar(1.02 + 0.03 * k);
    aim(camera, sin(t / 15) * 7, 5 * cos(t / 18), outX(t, 0, 20, 5, DIST + 2.5) , 0, 0, 0, sin(t / 13) * 0.14);
    cards.forEach((m, i) => {
      const y0 = (i / N) * 44, y = ((y0 + t * 0.16) % 44) - 22, r = 6.4 + abs(y) * 0.32 + R(`r${i}`) * 3.4, a = i * 2.39996 + t * (0.105 - r * 0.0035), inn = outX(t, i * 0.03, 16 + i * 0.03);
      let R1 = r * (0.1 + 0.9 * inn); const x = cos(a) * R1, z = sin(a) * R1;
      if (z > 0 && abs(x) < 5.8 && y > -5 && y < 9) R1 *= 1; m.position.set(x * (z > 2 ? 1.5 : 1), y, z); m.visible = !(z > -1 && abs(m.position.x) < 6.4 && y > -9 && y < 9);
      m.rotation.set(sin(t / 7 + i) * 0.4, -a + PI / 2 + (z > 0 ? 0 : PI), sin(i * 3 + t / 9) * 0.4);
    });
    w.letters.forEach((l, i) => { const q = t < at + i ? 0 : back(t, at + i, at + i + 8); l.scale.setScalar(max(0.001, q) * (1 + 0.1 * k)); l.rotation.x = (1 - q) * 4; });
  } };
};

/* 5 — La route : tout défile, puis on décolle */
export const road = (): World => {
  const scene = new THREE.Scene(); lights(scene, 2, 2); fog(scene, "#ff7ac0", 60, 210);
  const camera = cam();
  const land = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-PI / 2), flat("#5a17d8")); land.position.y = -0.06; scene.add(land);
  const grid = new Swarm(new THREE.PlaneGeometry(400, 0.16).rotateX(-PI / 2), flat(P.ice), 34); scene.add(grid.mesh);
  for (let i = -20; i <= 20; i++) { if (abs(i) < 2) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 300).rotateX(-PI / 2), flat(P.ice)); m.position.set(i * 7, -0.03, -100); scene.add(m); }
  const tar = new THREE.Mesh(new THREE.PlaneGeometry(15, 400).rotateX(-PI / 2), flat(P.ink)); tar.position.set(0, 0.01, -150); scene.add(tar);
  const edge = new Swarm(new THREE.BoxGeometry(0.7, 0.25, 3), new THREE.MeshBasicMaterial(), 80, [P.red, P.white]); for (let i = 0; i < 80; i++) edge.mesh.setColorAt(i, new THREE.Color(floor(i / 2) % 2 ? P.red : P.white)); scene.add(edge.mesh);
  const dash = new Swarm(new THREE.PlaneGeometry(0.7, 5).rotateX(-PI / 2), flat(P.yellow), 20); scene.add(dash.mesh);
  const trunk = new Swarm(new THREE.CylinderGeometry(0.4, 0.6, 5, 7).translate(0, 2.5, 0), lit("#ff6a00"), 44), top = new Swarm(new THREE.IcosahedronGeometry(3, 1), new THREE.MeshLambertMaterial({ flatShading: true }), 44, [P.green, P.leaf, P.pink, P.yellow]); scene.add(trunk.mesh, top.mesh);
  const arch = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.55, 10, 40, PI), flat(POP[i])); scene.add(m); return m; });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(46, 60), new THREE.MeshBasicMaterial({ fog: false, transparent: true, map: canvasTex(512, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#ffe100"); g.addColorStop(1, "#ff1a8c"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 8; i++) c.fillRect(0, 230 + i * 34, 512, 5 + i * 2.4); }) })); sun.position.set(0, 34, -230); scene.add(sun);
  const cloud = new Swarm(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#fff", flatShading: true, emissive: 0x553366 }), 90); scene.add(cloud.mesh);
  const streak = new Swarm(new THREE.BoxGeometry(0.07, 0.07, 9), new THREE.MeshBasicMaterial({ color: "#fff" }), 60); scene.add(streak.mesh);
  return { scene, camera, update({ t }) {
    const v = 3.4, up = t < 38 ? 0 : sin(cl((t - 38) / 34) * PI) * 46, d = t * v;
    aim(camera, sin(t / 8) * 1.4, 4.2 + up, 14, 0, 6.5 + up * 1.02, -30, sin(t / 8) * 0.07 + (t > 38 ? sin((t - 38) / 34 * PI * 2) * 0.25 : 0));
    const back2 = (i: number, step: number, n: number) => 20 - ((i * step + d) % (step * n)); // la voiture roule vers nous : le décor s'éloigne
    grid.each((o, i) => { o.position.set(0, -0.02, back2(i, 7, 34)); });
    dash.each((o, i) => { o.position.set(0, 0.03, back2(i, 12, 20)); });
    edge.each((o, i) => { o.position.set(i % 2 ? 7.6 : -7.6, 0.1, back2(floor(i / 2), 6, 40)); });
    trunk.each((o, i) => { o.position.set((i % 2 ? 1 : -1) * (13 + R(`tx${i}`) * 16), 0, back2(i, 5.4, 44)); });
    top.each((o, i) => { o.position.set((i % 2 ? 1 : -1) * (13 + R(`tx${i}`) * 16), 6.4, back2(i, 5.4, 44)); o.scale.setScalar(0.8 + R(`ts${i}`) * 0.6); o.rotation.y = i; });
    arch.forEach((m, i) => { m.position.set(0, 0, back2(i, 36, 6)); });
    cloud.each((o, i) => { const g = floor(i / 6), a = i % 6; o.position.set((R(`cx${g}`) - 0.5) * 90 + (a - 2.5) * 2.6, 34 + R(`cy${g}`) * 34 + sin(a * 2) * 1.2, -20 - ((R(`cz${g}`) * 110 + d * 0.5) % 110)); o.scale.setScalar(2 + R(`cs${i}`) * 2.2); });
    streak.each((o, i) => { o.position.set((R(`sx${i}`) - 0.5) * 34, up + R(`sy${i}`) * 26 - 4, 16 - ((R(`sz${i}`) * 90 + d * 2) % 90)); if (abs(o.position.x) < 6) o.position.x += 9; });
  } };
};

/* 6 — Le village : elle chante à la fenêtre (de jour, puis de nuit avec feux d'artifice) */
export const village = (night: boolean) => (): World => {
  const scene = new THREE.Scene(); lights(scene, night ? 1.3 : 1.9, night ? 1.4 : 2.2); fog(scene, night ? "#2a0f8e" : "#ffcf33", 45, 120);
  const camera = cam(); const live = new Live("bg", 700, 760, (c, img, f) => { const h = faceAt(f); const hx = h.x * 100 + 540, hy = 960 - h.y * 100, s = 0.86; c.drawImage(img, min(0, max(700 - 1080 * s, 350 - hx * s)), min(0, max(760 - 1920 * s, 330 - hy * s)), 1080 * s, 1920 * s); });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 40).rotateX(-PI / 2), flat(night ? "#0f7a55" : P.green)); scene.add(ground);
  const glass = flat(night ? P.yellow : P.ice), ink = flat(P.ink);
  const house = (wall: string, roof: string, main: boolean) => {
    const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(9, 9, 8).translate(0, 4.5, 0), lit(wall)); g.add(body);
    const s = new THREE.Shape(); s.moveTo(-5.6, 0); s.lineTo(5.6, 0); s.lineTo(0, 4.6); s.closePath();
    const top = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 9.4, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 1 }).translate(0, 9, -4.7), lit(roof)); g.add(top);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4, 1.3).translate(3, 12, 0), lit(wall)); g.add(ch);
    const pane = (w: number, h: number, x: number, y: number, m: THREE.Material) => { const a = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, h + 0.9, 0.3).translate(x, y, 4.05), flat(P.white)), b = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, h + 1.4, 0.2).translate(x, y, 4.0), ink), c = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(x, y, 4.23), m); g.add(b, a, c); };
    if (main) pane(5.9, 6.4, 0, 4.9, new THREE.MeshBasicMaterial({ map: live.tex })); else { pane(1.9, 2.2, -2.2, 5.6, glass); pane(1.9, 2.2, 2.2, 5.6, glass); pane(2, 3.4, 0, 1.8, lit(roof)); }
    if (main) for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshLambertMaterial({ color: i % 2 ? P.leaf : P.pink, flatShading: true })); m.position.set(-3.2 + i * 0.64, 1.35 + (i % 2) * 0.15, 4.6); g.add(m); }
    scene.add(g); return { g, top };
  };
  const main = house(night ? P.green : P.pink, night ? P.red : P.blue, true), others: { g: THREE.Group; x: number; z: number; d: number }[] = [];
  for (let i = 0; i < 26; i++) { const row = floor(i / 7), x = ((i % 7) - 3) * 15 + (row % 2) * 7, z = -16 - row * 15; const h = house(POP[i % 7], POP[(i * 3 + 2) % 7], false); h.g.position.set(x, 0, z); h.g.rotation.y = (R(`ry${i}`) - 0.5) * 0.7; others.push({ g: h.g, x, z, d: Math.hypot(x, z) }); }
  const w = word3d("MAISON", 2.7, night ? P.white : P.yellow, night ? P.blue : P.pink, 1.2); w.group.position.set(0, -0.2, 9.4); w.group.rotation.z = 0.05; scene.add(w.group);
  const works = night ? Array.from({ length: 7 }, (_, i) => { const s = new Swarm(new THREE.IcosahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: POP[i], fog: false }), 110); scene.add(s.mesh); return s; }) : [];
  return { scene, camera, async update({ f, t }) {
    await live.set(f);
    const k = kick(f, 4), q = max(0.02, back(t, -3, 9)), a = sm(t, 0, 40, night ? 0.75 : -0.75, night ? -0.25 : 0.25);
    main.g.scale.set(2 - q, q, 2 - q); main.top.position.y = (1 - min(1, back(t, 3, 11))) * 16 + 0.35 * k;
    aim(camera, sin(a) * 34, 6 + 7 * (1 - sm(t, 0, 34)), cos(a) * 34 - 1.5 * k + outX(t, 0, 12, 18, 0), 0, 6.4, 0, a * 0.1);
    w.group.position.x = 9.4 * Math.tan(a); w.group.rotation.y = a;
    others.forEach((h, i) => { const s = max(0.01, back(t, 2 + h.d * 0.16, 12 + h.d * 0.16)); h.g.scale.set(1, s * (1 + 0.12 * kick(f + i * 3)), 1); });
    const at = night ? 1129 - 1114 : 664 - 653;
    w.letters.forEach((l, i) => { const z = t < at + i ? 0 : back(t, at + i, at + i + 8); l.position.y = 1.6 + (1 - z) * 12; l.scale.setScalar(max(0.001, z) * (1 + 0.08 * k)); l.rotation.y = (1 - z) * 5; });
    works.forEach((s, i) => burst(s, t - i * 4.6 + 3, { x: (R(`fx${i}`) - 0.5) * 34, y: 22 + R(`fy${i}`) * 9, z: -14, v: 0.95, g: 0.014, seed: `fw${i}`, size: 0.5 + 0.9 * cl(1 - (t - i * 4.6) / 34) }));
  } };
};

/* 7 — L'olivier en 3D : il pousse et la caméra tourne autour */
type Br = { a: THREE.Vector3; b: THREE.Vector3; w: number; t: number };
export const olive = (title = true): (() => World) => () => {
  const scene = new THREE.Scene(); lights(scene, 1.9, 2.4);
  const camera = cam(); const hero = new Hero(); scene.add(hero.mesh);
  const br: Br[] = [], lv: { p: THREE.Vector3; q: THREE.Euler; t: number; s: number }[] = [], ol: { p: THREE.Vector3; t: number }[] = [];
  const grow = (a: THREE.Vector3, dir: THREE.Vector3, len: number, w: number, d: number, t: number, id: string) => {
    const b = a.clone().addScaledVector(dir, len); br.push({ a, b, w, t });
    if (d >= 2) for (let i = 0; i < 9; i++) { const p = a.clone().lerp(b, 0.15 + i * 0.1); p.add(new THREE.Vector3(R(`${id}x${i}`) - 0.5, R(`${id}y${i}`) - 0.5, R(`${id}z${i}`) - 0.5).multiplyScalar(0.8)); lv.push({ p, q: new THREE.Euler(R(`${id}u${i}`) * 6, R(`${id}v${i}`) * 6, R(`${id}w${i}`) * 6), t: t + 0.1 + i * 0.01, s: 1.7 + R(`${id}s${i}`) * 1.1 }); if (i % 4 === 0) ol.push({ p: p.clone().add(new THREE.Vector3(0, -0.4, 0)), t: t + 0.16 }); }
    if (d === 4) return;
    const n = d === 0 ? 5 : d === 1 ? 4 : 3, sp = d === 0 ? 0.85 : 0.62;
    const u = new THREE.Vector3(0, 0, 1).cross(dir).normalize(); if (u.lengthSq() < 0.1) u.set(1, 0, 0); const v = dir.clone().cross(u).normalize();
    for (let i = 0; i < n; i++) { const an = (i / n) * 6.283 + R(`${id}n${i}`) * 1.2; const nd = dir.clone().multiplyScalar(cos(sp)).addScaledVector(u, sin(sp) * cos(an)).addScaledVector(v, sin(sp) * sin(an)); nd.y += 0.12; grow(b, nd.normalize(), len * (0.68 + R(`${id}l${i}`) * 0.16), w * 0.6, d + 1, t + 0.15, `${id}${i}`); }
  };
  grow(new THREE.Vector3(0, -12, 0), new THREE.Vector3(0.02, 1, 0).normalize(), 12, 1.25, 0, 0, "o");
  const wood = new Swarm(new THREE.CylinderGeometry(0.62, 1, 1, 8).translate(0, 0.5, 0), lit("#8a4a1c"), br.length), leaves = new Swarm(leafGeo(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), lv.length, [P.olive, "#86b030", "#4f8a1b", P.leaf, "#c6e06a"]), fruit = new Swarm(new THREE.SphereGeometry(0.27, 8, 6).scale(1, 1.35, 1), lit("#3a2f7a"), ol.length); scene.add(wood.mesh, leaves.mesh, fruit.mesh);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(9.5, 60), flat(P.orange)); scene.add(sun);
  const conf = new Swarm(leafGeo(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 260, [P.leaf, P.olive, P.green, P.yellow], "olc"); scene.add(conf.mesh);
  const w = word3d("L’OLIVIER", 1.85, P.white, P.green, 1.5); const wg = new THREE.Group(); wg.add(w.group); w.group.rotation.z = 0.08; scene.add(wg);
  const Yup = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), qn = new THREE.Quaternion();
  return { scene, camera, async update({ f, t }) {
    await hero.set(f);
    const hit = title ? 895 - 806 : 4, g = title ? lin(t, -4, hit, 0, 1.0) : 1.1, k = kick(f, 4), a = title ? -1.4 + t * 0.03 : -0.4 + t * 0.022;
    const D = DIST + 9 - (title ? sm(t, 60, hit, 0, 5) : 4);
    aim(camera, sin(a) * D, 1 + 2 * sin(t / 30), cos(a) * D, 0, 1.5, 0, sin(t / 24) * 0.05);
    hero.mesh.position.set(sin(a) * 7.5, -4.7, cos(a) * 7.5); hero.mesh.rotation.y = a; hero.mesh.scale.setScalar(0.98 + 0.03 * k);
    sun.position.set(-sin(a) * 20, 5, -cos(a) * 20); sun.rotation.y = a; sun.scale.setScalar(1 + 0.05 * k + (t >= hit ? 0.12 : 0)); (sun.material as THREE.MeshBasicMaterial).color.set(t >= hit ? P.pink : P.orange);
    wood.each((o, i) => { const b = br[i], q = cl((g - b.t) / 0.17); d.copy(b.b).sub(b.a); const L = d.length(); o.position.copy(b.a); o.quaternion.copy(qn.setFromUnitVectors(Yup, d.normalize())); const r = max(0.0001, b.w * (0.35 + 0.65 * cl((g - b.t) / 0.5))); o.scale.set(q > 0 ? r : 0.0001, max(0.0001, L * q), q > 0 ? r : 0.0001); });
    leaves.each((o, i) => { const l = lv[i], q = back(g, l.t, l.t + 0.09); o.position.copy(l.p); o.rotation.set(l.q.x + sin(t / 6 + i) * 0.25, l.q.y, l.q.z); o.scale.setScalar(g < l.t ? 0.0001 : max(0.0001, l.s * q * (1 + 0.1 * k))); });
    fruit.each((o, i) => { o.position.copy(ol[i].p); o.scale.setScalar(g < ol[i].t ? 0.0001 : 1); });
    burst(conf, t - hit, { x: sin(a) * 2, y: 0, z: cos(a) * 2, v: 1.3, g: 0.01, seed: "olc", size: 1.7, view: a });
    wg.position.set(sin(a) * 9.5, -2.5, cos(a) * 9.5); wg.rotation.y = a + sin(t / 14) * 0.16;
    w.letters.forEach((l, i) => { const z = t < hit + i * 0.6 ? 0 : back(t, hit + i * 0.6, hit + i * 0.6 + 8); l.scale.setScalar(max(0.001, z)); l.position.z = (1 - z) * 9; l.position.y = 0.25 * exp(-(((f % 19.2) - i * 0.8) ** 2) / 6); });
  } };
};

/* 8 — La foule : des milliers d'elle, puis plus personne */
export const crowd = (): World => {
  const scene = new THREE.Scene(); lights(scene); fog(scene, "#7a2bff", 60, 190);
  const camera = cam(); const K = 8, W = 270, H = 330;
  const lives = Array.from({ length: K }, () => new Live("stk", W, H, (c, img) => c.drawImage(img, 0, 0, 1080, 1320, 0, 0, W, H)));
  const hero = new Hero(); scene.add(hero.mesh);
  const spots: { x: number; z: number; d: number; r: number }[] = [];
  for (let r = 0; r < 34; r++) for (let c = -17; c <= 17; c++) { const x = c * 8.6 + (r % 2) * 4.3, z = -r * 7.4 + 30; if (abs(x) < 5 && abs(z) < 4) continue; spots.push({ x, z, d: Math.hypot(x, z), r: R(`sp${r},${c}`) }); }
  const sets = lives.map((l, j) => { const own = spots.filter((_, i) => i % K === j), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 11).translate(0, 5.5, 0), new THREE.MeshBasicMaterial({ map: l.tex, alphaTest: 0.5, side: THREE.DoubleSide }), own.length); m.frustumCulled = false; scene.add(m); return { m, own }; });
  const tiles = new Swarm(new THREE.PlaneGeometry(8.3, 7.1).rotateX(-PI / 2), new THREE.MeshBasicMaterial(), spots.length, POP, "ti"); scene.add(tiles.mesh);
  const floorM = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-PI / 2), flat("#2a0f8e")); floorM.position.y = -0.1; scene.add(floorM);
  const spot = new THREE.Mesh(new THREE.ConeGeometry(9, 60, 40, 1, true).translate(0, 30, 0), glow("#fff6c0", 0.22)); scene.add(spot);
  const o = new THREE.Object3D();
  return { scene, camera, async update({ f, t }) {
    await Promise.all([hero.set(f), ...lives.map((l, i) => l.set(max(0, f - i * 9)))]);
    const gone = beat(50) - beat(48), solo = beat(52.5) - beat(48), k = kick(f, 4), fly = sm(t, -4, 34), dive = sm(t, solo - 10, solo + 6);
    const cy = 8 + 40 * fly * (1 - dive) + 1.7 * dive, cz = 24 + 34 * fly * (1 - dive);
    aim(camera, sin(t / 22) * 14 * (1 - dive), cy, cz + DIST * 0.08 * dive, 0, 6.5 - 1.5 * fly * (1 - dive) + 3.2 * dive, -14 * fly * (1 - dive), sin(t / 20) * 0.08 * (1 - dive));
    hero.mesh.position.set(0, 2.6 + 4.7 * dive + abs(sin(t * 0.33)) * 0.5, 0); hero.mesh.scale.setScalar(1);
    sets.forEach(({ m, own }) => { own.forEach((s, i) => {
      const wave = max(0, sin(s.d * 0.14 - t * 0.42)) * 3.4, inn = back(t, s.d * 0.12 - 5, s.d * 0.12 + 4), leave = gone + (1 - cl(s.d / 170)) * 34 + s.r * 9, u = max(0, t - leave);
      o.position.set(s.x, wave + u * u * 0.55 - (1 - inn) * 11, s.z); o.rotation.set(0, u * 0.5, 0); o.scale.setScalar(u > 16 || inn < 0.02 || Math.hypot(s.x - camera.position.x, s.z - camera.position.z, 7 - camera.position.y) < 15 ? 0.0001 : 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; });
    tiles.each((q, i) => { const s = spots[i], leave = gone + (1 - cl(s.d / 170)) * 34 + s.r * 9; q.position.set(s.x, 0, s.z); q.scale.setScalar(max(0.0001, (t > leave ? 1 - lin(t, leave, leave + 8) : 1) * (0.88 + 0.12 * kick(f + s.d * 0.3)))); });
    spot.visible = t > gone + 20; spot.scale.set(1 + 0.05 * k, 1, 1 + 0.05 * k);
  } };
};

/* 9 — Couloir d'écrans à pleine vitesse */
export const tunnel = (): World => {
  const scene = new THREE.Scene(); fog(scene, "#0b0b10", 30, 120);
  const camera = cam(); const K = 6;
  const screen = (i: number, w: number, h: number, iw: number, ih: number) => new Live(i % 2 ? "stk" : "bg", w, h, (c, img) => {
    c.fillStyle = POP[i]; c.fillRect(0, 0, w, h); const m = i % 2 ? 0 : 14; c.save(); c.beginPath(); c.rect(m, m, w - 2 * m, h - 2 * m); c.clip(); c.drawImage(img, (w - iw) / 2, -4, iw, ih); c.restore();
    if (i % 2) { c.lineWidth = 14; c.strokeStyle = "#fff"; c.strokeRect(7, 7, w - 14, h - 14); }
  });
  const lives = Array.from({ length: K }, (_, i) => screen(i, 600, 341, 600, 640)), tall = Array.from({ length: K }, (_, i) => screen(i, 341, 600, 420, 1080));
  const nx = new THREE.Vector3(), uy = new THREE.Vector3(), xx = new THREE.Vector3(), mm = new THREE.Matrix4();
  const S = 18, panels: { m: THREE.Mesh; s: number; w: number }[] = [];
  for (let s = 0; s < S; s++) for (let w = 0; w < 6; w++) { const m = new THREE.Mesh(w % 3 === 1 ? new THREE.PlaneGeometry(6.6, 11.6) : new THREE.PlaneGeometry(11.6, 6.6), new THREE.MeshBasicMaterial({ map: (w % 3 === 1 ? tall : lives)[(s + w * 2) % K].tex, side: THREE.DoubleSide })); scene.add(m); panels.push({ m, s, w }); }
  const neon = Array.from({ length: S }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(7.4, 0.13, 6, 6), flat(POP[i % 7])); scene.add(m); return m; });
  const hero = new Hero(); scene.add(hero.mesh);
  return { scene, camera, async update({ f, t }) {
    await Promise.all([hero.set(f), ...[...lives, ...tall].map((l, i) => l.set(max(0, f - (i % K) * 6)))]);
    const k = kick(f, 4), adv = t * 0.95 + floor(t / 19.2) * 9 + outX(t % 19.2, 0, 14, 0, 9), roll = t * 0.02 + 0.5 * sin(t / 16);
    aim(camera, sin(t / 9) * 1.3, cos(t / 11) * 1.3, 0, sin(t / 9 + 0.8) * 2, cos(t / 11 + 0.8) * 2, -30, roll);
    const L = 12.4, tot = S * L;
    panels.forEach(({ m, s, w }) => { const z = 9 - (((s * L - adv) % tot) + tot) % tot, a = (w / 6) * PI * 2 + PI / 6; m.position.set(cos(a) * 6.6, sin(a) * 6.6, z); const up = cos(a) < -0.01 ? -1 : 1; nx.set(-cos(a), -sin(a), 0); if (w % 3 === 1) uy.set(0, 0, sin(a) > 0 ? 1 : -1); else uy.set(-sin(a) * up, cos(a) * up, 0); xx.crossVectors(uy, nx); m.quaternion.setFromRotationMatrix(mm.makeBasis(xx, uy, nx)); m.scale.setScalar(0.92 + 0.06 * kick(f + s * 4)); });
    neon.forEach((m, s) => { m.position.z = 4.5 - (((s * L - adv) % tot) + tot) % tot; });
    const z = -lin(t, 0, 77, 46, 25); hero.mesh.position.set(sin(t / 9 + 0.8) * 1.2, -1.6 * 1, z); hero.mesh.rotation.z = roll; hero.mesh.scale.setScalar(0.62 + 0.03 * k);
  } };
};

export { X, Y };
