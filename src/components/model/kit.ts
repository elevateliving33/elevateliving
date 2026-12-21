/**
 * Small three.js toolkit for the property model: cached geometries and
 * materials, plus helpers that place meshes with their base on `y`.
 * Browser-only (imported lazily by the model engine).
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const geometries = new Map<string, THREE.BufferGeometry>();
const materials = new Map<string, THREE.MeshStandardMaterial>();
const textures = new Map<string, THREE.Texture>();

function cachedGeometry<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = geometries.get(key);
  if (!g) {
    g = make();
    geometries.set(key, g);
  }
  return g as T;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export const UNIT_BOX = cachedGeometry("box", () => new THREE.BoxGeometry(1, 1, 1));

export function roundedBoxGeometry(w: number, h: number, d: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
  return cachedGeometry(`rbox:${r2(w)}:${r2(h)}:${r2(d)}:${r2(radius)}`, () => new RoundedBoxGeometry(w, h, d, 2, radius));
}

export function cylinderGeometry(rt: number, rb: number, h: number, seg = 18) {
  return cachedGeometry(`cyl:${r2(rt)}:${r2(rb)}:${r2(h)}:${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
}

export function blobGeometry(r: number, detail = 1) {
  return cachedGeometry(`ico:${r2(r)}:${detail}`, () => new THREE.IcosahedronGeometry(r, detail));
}

export function coneGeometry(r: number, h: number, seg = 18) {
  return cachedGeometry(`cone:${r2(r)}:${r2(h)}:${seg}`, () => new THREE.ConeGeometry(r, h, seg));
}

export function torusGeometry(r: number, tube: number) {
  return cachedGeometry(`torus:${r2(r)}:${r2(tube)}`, () => new THREE.TorusGeometry(r, tube, 8, 28));
}

export interface MatOptions {
  rough?: number;
  metal?: number;
  emissive?: string;
  emissiveIntensity?: number;
  flat?: boolean;
  map?: THREE.Texture;
}

/** Shared, cached material — never mutate the result. */
export function mat(color: string, o: MatOptions = {}): THREE.MeshStandardMaterial {
  const key = `${color}|${o.rough ?? 0.82}|${o.metal ?? 0}|${o.emissive ?? ""}|${o.emissiveIntensity ?? 0}|${o.flat ? 1 : 0}|${o.map?.uuid ?? ""}`;
  let m = materials.get(key);
  if (!m) {
    m = freshMat(color, o);
    materials.set(key, m);
  }
  return m;
}

/** A material of your own, for anything that animates (colour, opacity…). */
export function freshMat(color: string, o: MatOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: o.rough ?? 0.82,
    metalness: o.metal ?? 0,
    emissive: o.emissive ?? "#000000",
    emissiveIntensity: o.emissiveIntensity ?? 0,
    flatShading: o.flat ?? false,
    map: o.map ?? null,
  });
}

export const GOLD = () => mat("#c9a45c", { rough: 0.32, metal: 0.75 });
export const CHROME = () => mat("#d9dde2", { rough: 0.25, metal: 0.8 });
export const WARM_LIGHT = () => mat("#fff1d6", { emissive: "#ffd08a", emissiveIntensity: 1.4, rough: 0.5 });

type AnyMaterial = THREE.Material | THREE.Material[];

function finish(mesh: THREE.Mesh, cast = true): THREE.Mesh {
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

/** Box with its base at `y`. */
export function box(w: number, h: number, d: number, m: AnyMaterial, x = 0, y = 0, z = 0, cast = true) {
  const mesh = new THREE.Mesh(UNIT_BOX, m);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y + h / 2, z);
  return finish(mesh, cast);
}

/** Rounded box with its base at `y`. */
export function rbox(w: number, h: number, d: number, r: number, m: AnyMaterial, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(roundedBoxGeometry(w, h, d, r), m);
  mesh.position.set(x, y + h / 2, z);
  return finish(mesh);
}

/** Cylinder with its base at `y`. */
export function cyl(rt: number, rb: number, h: number, m: AnyMaterial, x = 0, y = 0, z = 0, seg = 18) {
  const mesh = new THREE.Mesh(cylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y + h / 2, z);
  return finish(mesh);
}

/** Low-poly blob (foliage, cushions…) centred at the given point. */
export function blob(r: number, m: AnyMaterial, x = 0, y = 0, z = 0, detail = 1) {
  const mesh = new THREE.Mesh(blobGeometry(r, detail), m);
  mesh.position.set(x, y, z);
  return finish(mesh);
}

export function cone(r: number, h: number, m: AnyMaterial, x = 0, y = 0, z = 0, seg = 18) {
  const mesh = new THREE.Mesh(coneGeometry(r, h, seg), m);
  mesh.position.set(x, y + h / 2, z);
  return finish(mesh);
}

export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}

export function at<T extends THREE.Object3D>(obj: T, x: number, y: number, z: number, rotY = 0): T {
  obj.position.set(x, y, z);
  obj.rotation.y = rotY;
  return obj;
}

/** Flat label texture for signs. */
export function textTexture(text: string, bg: string, fg: string, w = 256, h = 128) {
  const key = `text:${text}:${bg}:${fg}:${w}:${h}`;
  let t = textures.get(key);
  if (!t) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.round(h * 0.52)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillText(text, w / 2, h / 2 + h * 0.03);
    t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    textures.set(key, t);
  }
  return t;
}

/** Soft radial shadow under the floating plinth. */
export function softShadowTexture() {
  const key = "soft-shadow";
  let t = textures.get(key);
  if (!t) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(4,18,30,0.55)");
    g.addColorStop(0.55, "rgba(4,18,30,0.22)");
    g.addColorStop(1, "rgba(4,18,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    t = new THREE.CanvasTexture(canvas);
    textures.set(key, t);
  }
  return t;
}

/** Floor textures: planks or herringbone, drawn once and tinted by the material colour. */
export function floorTexture(kind: "planks" | "herringbone") {
  const key = `floor:${kind}`;
  let t = textures.get(key);
  if (!t) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(0,0,0,0.16)";
    ctx.lineWidth = 2;
    if (kind === "planks") {
      const rows = 8;
      for (let i = 0; i <= rows; i++) {
        const y = (i * size) / rows;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
        const offset = (i % 2) * (size / 3);
        for (let x = offset; x < size; x += (size * 2) / 3) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + size / rows);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(0,0,0,${0.02 + Math.random() * 0.04})`;
        ctx.fillRect(Math.random() * size, Math.floor(Math.random() * rows) * (size / rows) + 2, 40 + Math.random() * 60, size / rows - 4);
      }
    } else {
      const s = 32;
      ctx.save();
      for (let row = -2; row < size / s + 2; row++) {
        for (let col = -2; col < size / s + 2; col++) {
          const x = col * s;
          const y = row * s;
          ctx.fillStyle = (row + col) % 2 ? "rgba(0,0,0,0.07)" : "rgba(0,0,0,0)";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + s, y + s);
          ctx.lineTo(x + s, y + s * 1.5);
          ctx.lineTo(x, y + s * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    textures.set(key, t);
  }
  return t;
}

/** Replace every mesh material in a subtree (used for "ghost" furniture). */
export function paint(obj: THREE.Object3D, m: THREE.Material, cast = false) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.material = m;
      mesh.castShadow = cast;
    }
  });
  return obj;
}

/** Dispose materials created with freshMat in a subtree (shared ones are left alone). */
export function disposeFresh(obj: THREE.Object3D, owned: Set<THREE.Material>) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of list) {
      if (owned.has(m)) {
        m.dispose();
        owned.delete(m);
      }
    }
  });
}
