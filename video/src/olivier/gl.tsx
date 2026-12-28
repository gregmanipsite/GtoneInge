// Petit moteur 3D pour Remotion : une image de la vidéo = un état de la scène, donc rendu 100 % reproductible.
import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import ANTON3D from "./anton3d.json";
import { BODY, head } from "./kit";

export type Tick = { f: number; t: number }; // f : image de la chanteuse ; t : temps écoulé dans la scène
export type World = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; update: (k: Tick) => Promise<void> | void };

// 1 unité = 100 px. Caméra à DIST : le plan z = 0 est à l'échelle exacte de l'écran.
export const FOV = 40;
export const DIST = 9.6 / Math.tan((FOV / 2) * (Math.PI / 180));
export const X = (px: number) => (px - 540) / 100;
export const Y = (px: number) => (960 - px) / 100;

let renderer: THREE.WebGLRenderer | null = null;
const getRenderer = () => {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.setSize(1080, 1920, false);
    renderer.setClearColor(0x000000, 0);
  }
  return renderer;
};
const worlds = new Map<string, World>();

export const GL: React.FC<{ id: string; make: () => World; f: number; t: number; style?: React.CSSProperties }> = ({ id, make, f, t, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [first] = useState(() => delayRender(`3D ${id}`, { timeoutInMilliseconds: 90000 }));
  useLayoutEffect(() => {
    const wait = delayRender(`3D ${id} ${f}`, { timeoutInMilliseconds: 90000 });
    let live = true;
    (async () => {
      if (!worlds.has(id)) worlds.set(id, make());
      const w = worlds.get(id)!;
      await w.update({ f, t });
      if (live && ref.current) {
        const r = getRenderer();
        r.setSize(1080, 1920, false);
        r.render(w.scene, w.camera);
        const c = ref.current.getContext("2d")!;
        c.clearRect(0, 0, 1080, 1920);
        c.drawImage(r.domElement, 0, 0);
      }
      continueRender(wait);
      continueRender(first);
    })();
    return () => { live = false; continueRender(wait); };
  }, [id, f, t, make, first]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0, ...style }} />;
};

export const cam = (x = 0, y = 0, z = DIST, tx = 0, ty = 0, tz = 0) => {
  const c = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.1, 900);
  c.position.set(x, y, z);
  c.lookAt(tx, ty, tz);
  return c;
};
export const aim = (c: THREE.PerspectiveCamera, x: number, y: number, z: number, tx: number, ty: number, tz: number, roll = 0) => {
  c.position.set(x, y, z);
  c.up.set(0, 1, 0);
  c.lookAt(tx, ty, tz);
  c.rotateZ(roll);
};
export const lights = (s: THREE.Scene, amb = 1.5, dir = 2.4) => {
  s.add(new THREE.AmbientLight(0xffffff, amb));
  const d = new THREE.DirectionalLight(0xffffff, dir);
  d.position.set(-6, 14, 20);
  s.add(d);
};

/* ---------- la chanteuse dans la scène ---------- */
const images = new Map<string, Promise<HTMLImageElement>>();
export const picture = (layer: "bg" | "cut" | "stk", f: number) => {
  const n = String(Math.max(0, Math.min(BODY, Math.round(f)))).padStart(4, "0");
  const url = staticFile(`assets/olivier/${layer}/${n}.${layer === "bg" ? "jpg" : "webp"}`);
  if (!images.has(url)) {
    if (images.size > 24) images.delete(images.keys().next().value!);
    images.set(url, (async () => { const i = new Image(); i.src = url; await i.decode(); return i; })());
  }
  return images.get(url)!;
};
/** Texture qu'on redessine à chaque image (w x h : taille réduite pour les foules). */
export class Live {
  canvas = document.createElement("canvas");
  tex: THREE.CanvasTexture;
  constructor(public layer: "bg" | "cut" | "stk", w = 1080, h = 1920, public paint?: (c: CanvasRenderingContext2D, img: HTMLImageElement, f: number) => void) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.premultiplyAlpha = true;
    this.tex.anisotropy = 4;
  }
  async set(f: number) {
    const img = await picture(this.layer, f);
    const c = this.canvas.getContext("2d")!;
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.paint) this.paint(c, img, f);
    else c.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
    this.tex.needsUpdate = true;
  }
}
const premult = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation } as const;
export class Hero {
  live: Live;
  mesh: THREE.Mesh;
  constructor(layer: "cut" | "stk" = "stk") {
    this.live = new Live(layer);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 19.2), new THREE.MeshBasicMaterial({ map: this.live.tex, depthWrite: false, side: THREE.DoubleSide, ...premult }));
    this.mesh.renderOrder = 5;
  }
  set(f: number) { return this.live.set(f); }
}
/** Silhouette d'une seule couleur (échos). */
export const silhouette = (live: Live, color: string) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 19.2), new THREE.ShaderMaterial({
    uniforms: { m: { value: live.tex }, c: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 u;uniform sampler2D m;uniform vec3 c;void main(){float a=texture2D(m,u).a;if(a<.02)discard;gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}",
  }));
  return m;
};
export const faceAt = (f: number) => { const h = head(f); return { x: X(h.x), y: Y(h.y) }; };

/* ---------- lettres en relief ---------- */
const font = new Font(ANTON3D as never);
const flat = (c: string) => new THREE.MeshBasicMaterial({ color: c });
const lit = (c: string) => new THREE.MeshLambertMaterial({ color: c });
export { flat, lit };
export type Letter = THREE.Group & { userData: { x: number; i: number } };
/** Mot en 3D : une lettre = un objet, centré, avec contour noir et tranche colorée. */
export const word3d = (text: string, size: number, front: string, side: string, depth = 1.1, outline = "#0b0b10", gap = 0.05) => {
  const g = new THREE.Group();
  const letters: Letter[] = [];
  let x = 0;
  [...text].forEach((ch, i) => {
    const adv = ((ANTON3D.glyphs as Record<string, { ha: number }>)[ch]?.ha ?? 500) / ANTON3D.resolution * size;
    if (ch !== " ") {
      const l = new THREE.Group() as Letter;
      const face = new TextGeometry(ch, { font, size, depth, curveSegments: 5, bevelEnabled: false });
      const back = new TextGeometry(ch, { font, size, depth: depth * 0.96, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.02, bevelSize: size * 0.045, bevelSegments: 1 });
      for (const q of [face, back]) q.translate(-adv / 2, -size * 0.43, 0);
      l.add(new THREE.Mesh(face, [flat(front), lit(side)]));
      l.add(new THREE.Mesh(back, [flat(outline), lit(side)]));
      l.userData = { x: x + adv / 2, i };
      letters.push(l);
      g.add(l);
    }
    x += (ch === " " ? size * 0.28 : adv) + size * gap;
  });
  letters.forEach((l) => { l.userData.x -= (x - size * gap) / 2; l.position.x = l.userData.x; });
  return { group: g, letters, width: x };
};

/* ---------- objets ---------- */
export const heartGeo = (depth = 0.5) => {
  const s = new THREE.Shape();
  s.moveTo(0, -1); s.bezierCurveTo(-1.5, 0.1, -1.05, 1.05, -0.5, 1); s.bezierCurveTo(-0.2, 1, 0, 0.8, 0, 0.6);
  s.bezierCurveTo(0, 0.8, 0.2, 1, 0.5, 1); s.bezierCurveTo(1.05, 1.05, 1.5, 0.1, 0, -1);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -depth / 2);
};
export const leafGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(0.5, 0.3, 1, 0); s.quadraticCurveTo(0.5, -0.3, 0, 0);
  return new THREE.ShapeGeometry(s, 5);
};
/** Beaucoup d'objets identiques, chacun avec sa couleur et sa position calculée à chaque image. */
export class Swarm {
  mesh: THREE.InstancedMesh;
  private o = new THREE.Object3D();
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, public n: number, colors?: string[], seed = "s") {
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.frustumCulled = false;
    if (colors) for (let i = 0; i < n; i++) this.mesh.setColorAt(i, new THREE.Color(colors[Math.floor(random(`${seed}c${i}`) * colors.length)]));
  }
  each(fn: (o: THREE.Object3D, i: number) => void) {
    for (let i = 0; i < this.n; i++) {
      this.o.position.set(0, 0, 0); this.o.rotation.set(0, 0, 0); this.o.scale.setScalar(1);
      fn(this.o, i);
      this.o.updateMatrix();
      this.mesh.setMatrixAt(i, this.o.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
export const R = (s: string | number) => random(`g${s}`);
export const confetti = (n: number, seed: string) => new Swarm(new THREE.PlaneGeometry(0.42, 0.24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n, ["#ff1a8c", "#ffe100", "#1b2dff", "#12b85a", "#ffffff", "#ff6a00", "#8fe3ff"], seed);
/** Explosion puis chute : t en images depuis le départ. */
export const burst = (s: Swarm, t: number, o: { x?: number; y?: number; z?: number; v?: number; g?: number; seed?: string; size?: number; view?: number } = {}) => {
  const { x = 0, y = 0, z = 0, v = 1, g = 0.012, seed = "b", size = 1, view = 0 } = o;
  s.each((m, i) => {
    if (t < 0) { m.scale.setScalar(0.0001); return; }
    const a = R(`${seed}a${i}`) * 6.283, e = R(`${seed}e${i}`) * 2 - 1, k = Math.sqrt(1 - e * e), sp = v * (0.35 + R(`${seed}s${i}`) * 0.9);
    const d = (1 - Math.exp(-t * 0.09)) / 0.09;
    m.position.set(x + Math.cos(a) * k * sp * d, y + e * sp * d + 0.25 * sp * d - g * t * t * 0.5, z + Math.sin(a) * k * sp * d);
    const depth = m.position.x * Math.sin(view) + m.position.z * Math.cos(view), side = m.position.x * Math.cos(view) - m.position.z * Math.sin(view);
    const face = depth > 0 && Math.abs(side) < 4 && m.position.y > -4.5 && m.position.y < 6; // jamais devant le visage
    m.rotation.set(t * 0.2 * (0.4 + R(i)), t * 0.16 + i, t * 0.1);
    m.scale.setScalar(face ? 0.0001 : size * (0.6 + R(`${seed}z${i}`) * 0.9));
  });
};
