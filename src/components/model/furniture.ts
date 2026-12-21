/**
 * Low-poly furniture and props. Every builder returns a Group centred on the
 * origin, standing on y = 0, with its front facing +z.
 */
import * as THREE from "three";
import { at, blob, box, cone, cyl, cylinderGeometry, GOLD, group, mat, rbox, textTexture, torusGeometry, UNIT_BOX, WARM_LIGHT, CHROME } from "./kit";

export interface Style {
  /** Main upholstery colour. */
  fabric: string;
  /** Cushions / throws. */
  accent: string;
  /** Wood tone for tables, frames, legs. */
  wood: string;
  /** Metal finish for legs and lamps. */
  metal: "gold" | "black" | "wood";
  level: number;
}

const legMat = (s: Style) =>
  s.metal === "gold" ? GOLD() : s.metal === "black" ? mat("#2a2f36", { rough: 0.5 }) : mat(s.wood);

export function sofa(s: Style, width = 2.2) {
  const g = group();
  const fabric = mat(s.fabric, { rough: s.level >= 3 ? 0.55 : 0.9 });
  const seat = mat(shade(s.fabric, 0.06), { rough: s.level >= 3 ? 0.55 : 0.9 });
  const legH = s.level === 0 ? 0.04 : 0.1;
  g.add(rbox(width, 0.36, 0.92, 0.07, fabric, 0, legH, 0));
  g.add(rbox(width, 0.5, 0.24, 0.08, fabric, 0, legH + 0.32, -0.34));
  for (const side of [-1, 1]) {
    g.add(rbox(0.22, 0.3, 0.92, 0.08, fabric, side * (width / 2 - 0.11), legH + 0.3, 0));
    for (const zz of [-0.36, 0.36]) {
      g.add(cyl(0.025, 0.02, legH, legMat(s), side * (width / 2 - 0.12), 0, zz, 8));
    }
  }
  const n = width > 2 ? 3 : 2;
  const inner = width - 0.44;
  for (let i = 0; i < n; i++) {
    const cw = inner / n - 0.03;
    g.add(rbox(cw, 0.12, 0.66, 0.05, seat, -inner / 2 + cw / 2 + i * (inner / n) + 0.015, legH + 0.34, 0.08));
  }
  if (s.level >= 1) {
    const pillow = mat(s.accent, { rough: 0.9 });
    const count = s.level >= 2 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const p = rbox(0.38, 0.34, 0.13, 0.06, i === 1 && count === 3 ? mat(shade(s.accent, -0.12)) : pillow, -inner / 2 + 0.3 + i * ((inner - 0.6) / Math.max(count - 1, 1)), legH + 0.44, -0.18);
      p.rotation.x = -0.25;
      p.rotation.z = (i - 1) * 0.12;
      g.add(p);
    }
  }
  if (s.level >= 3) {
    const throwMat = mat("#f2e6dd", { rough: 0.95 });
    const t = box(0.55, 0.03, 0.8, throwMat, width / 2 - 0.55, legH + 0.47, 0.1);
    t.rotation.z = 0.06;
    g.add(t);
  }
  return g;
}

export function armchair(s: Style) {
  const g = sofa(s, 1.05);
  return g;
}

export function coffeeTable(s: Style) {
  if (s.level >= 3) {
    return group(
      cyl(0.52, 0.52, 0.06, mat("#f4f1ed", { rough: 0.25 }), 0, 0.36, 0, 32),
      cyl(0.18, 0.28, 0.36, GOLD(), 0, 0, 0, 24),
      cyl(0.08, 0.1, 0.12, mat("#2f5d4f"), 0.18, 0.42, 0.05, 12),
      blob(0.09, mat("#e9a8bf"), 0.18, 0.6, 0.05, 0)
    );
  }
  const wood = mat(s.wood, { rough: 0.7 });
  const g = group(rbox(1.1, 0.07, 0.6, 0.03, wood, 0, 0.36, 0));
  if (s.level === 0) {
    g.add(box(1.1, 0.36, 0.6, mat("#b9b2aa"), 0, 0, 0));
  } else {
    for (const x of [-0.48, 0.48]) for (const z of [-0.24, 0.24]) g.add(box(0.05, 0.36, 0.05, legMat(s), x, 0, z));
    if (s.level >= 2) {
      g.add(box(0.3, 0.05, 0.22, mat("#2c4e63"), -0.2, 0.43, 0));
      g.add(box(0.28, 0.04, 0.2, mat("#f0d7c8"), -0.2, 0.48, 0));
      g.add(cyl(0.07, 0.06, 0.16, mat("#ffffff", { rough: 0.3 }), 0.25, 0.43, 0.05, 12));
    }
  }
  return g;
}

export function rug(w: number, d: number, color: string, pattern?: string, round = false) {
  if (round) {
    const g = group(cyl(w / 2, w / 2, 0.02, mat(color, { rough: 1 }), 0, 0, 0, 40));
    if (pattern) g.add(cyl(w / 2 - 0.18, w / 2 - 0.18, 0.022, mat(pattern, { rough: 1 }), 0, 0, 0, 40));
    return g;
  }
  const g = group(box(w, 0.02, d, mat(color, { rough: 1 }), 0, 0, 0, false));
  if (pattern) {
    g.add(box(w - 0.3, 0.022, d - 0.3, mat(pattern, { rough: 1 }), 0, 0, 0, false));
    g.add(box(w - 0.6, 0.024, d - 0.6, mat(color, { rough: 1 }), 0, 0, 0, false));
  }
  return g;
}

export function tvUnit(s: Style, width = 1.7) {
  const unit = s.level === 0 ? mat("#cfc9c2") : mat(s.level >= 3 ? "#2b2f35" : s.wood, { rough: 0.6 });
  const g = group(box(width, 0.45, 0.42, unit, 0, 0.04, 0));
  g.add(box(width * 0.72, 0.62, 0.05, mat("#16191d", { rough: 0.3 }), 0, 0.5, -0.08));
  g.add(box(width * 0.68, 0.56, 0.01, mat("#1f2f3d", { rough: 0.15, emissive: "#2a4a66", emissiveIntensity: 0.35 }), 0, 0.53, -0.05));
  if (s.level >= 2) {
    g.add(cyl(0.08, 0.06, 0.22, mat("#e6dcd1"), width / 2 - 0.2, 0.49, 0, 12));
    g.add(blob(0.12, mat("#5f8f6a", { flat: true }), width / 2 - 0.2, 0.8, 0, 0));
  }
  return g;
}

export function chair(s: Style) {
  const seatMat = s.level >= 3 ? mat(s.accent, { rough: 0.6 }) : mat(s.level === 0 ? "#bdb6ae" : s.wood);
  const g = group(rbox(0.44, 0.06, 0.44, 0.02, seatMat, 0, 0.44, 0));
  g.add(rbox(0.44, 0.42, 0.05, 0.02, seatMat, 0, 0.5, -0.2));
  for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) g.add(box(0.035, 0.44, 0.035, legMat(s), x, 0, z));
  return g;
}

export function diningTable(s: Style, seats = 4) {
  const top = s.level >= 3 ? mat("#f4f1ed", { rough: 0.25 }) : mat(s.level === 0 ? "#cdc6bd" : s.wood, { rough: 0.65 });
  const g = group(rbox(1.4, 0.06, 0.85, 0.02, top, 0, 0.74, 0));
  for (const x of [-0.62, 0.62]) for (const z of [-0.34, 0.34]) g.add(box(0.05, 0.74, 0.05, legMat(s), x, 0, z));
  const spots: [number, number, number][] = [
    [-0.35, -0.65, 0],
    [0.35, -0.65, 0],
    [-0.35, 0.65, Math.PI],
    [0.35, 0.65, Math.PI],
  ];
  spots.slice(0, seats).forEach(([x, z, r]) => g.add(at(chair(s), x, 0, z, r)));
  if (s.level >= 2) {
    g.add(cyl(0.08, 0.06, 0.2, mat("#ffffff", { rough: 0.2 }), 0, 0.8, 0, 12));
    g.add(blob(0.1, mat("#e58aa9"), 0, 1.06, 0, 0));
  }
  return g;
}

export function kitchen(s: Style, length = 2.6) {
  const cabinets =
    s.level === 0 ? mat("#e9e6e1") : s.level === 1 ? mat("#f1ede7") : s.level === 2 ? mat("#5f7f7a") : mat("#22354a");
  const top = s.level >= 2 ? mat("#f6f3ef", { rough: 0.25 }) : mat(s.level === 1 ? s.wood : "#d4cec7", { rough: 0.6 });
  const g = group(box(length, 0.86, 0.6, cabinets, 0, 0, 0));
  g.add(box(length + 0.04, 0.05, 0.64, top, 0, 0.86, 0.01));
  for (let x = -length / 2 + 0.3; x < length / 2; x += 0.6) {
    g.add(box(0.12, 0.02, 0.01, s.level >= 3 ? GOLD() : CHROME(), x, 0.72, 0.305));
  }
  g.add(box(0.55, 0.012, 0.45, mat("#1c1f23", { rough: 0.3 }), length / 2 - 0.55, 0.91, 0));
  g.add(box(0.48, 0.02, 0.38, CHROME(), -length / 2 + 0.6, 0.905, 0.02));
  g.add(cyl(0.015, 0.015, 0.28, s.level >= 3 ? GOLD() : CHROME(), -length / 2 + 0.6, 0.91, -0.2, 8));
  // Fridge at the end of the run.
  g.add(box(0.68, 1.95, 0.64, s.level >= 2 ? cabinets : mat("#f4f4f2"), length / 2 + 0.36, 0, 0));
  if (s.level >= 1) {
    g.add(cyl(0.09, 0.08, 0.2, mat("#f6efe8"), 0.15, 0.91, -0.1, 12));
  }
  return g;
}

export function bed(s: Style, width = 1.6) {
  const g = group();
  const frameMat = s.level === 0 ? mat("#cfc8bf") : s.level >= 3 ? mat(s.fabric, { rough: 0.55 }) : mat(s.wood, { rough: 0.7 });
  g.add(rbox(width + 0.12, 0.3, 2.12, 0.04, frameMat, 0, 0.06, 0));
  g.add(rbox(width, 0.22, 2.0, 0.06, mat("#fbfaf8", { rough: 0.95 }), 0, 0.34, 0.02));
  const duvet = s.level === 0 ? "#e7e4df" : s.level === 1 ? "#ebe1d6" : s.level === 2 ? "#f3ece6" : "#f7f2ec";
  g.add(rbox(width + 0.06, 0.1, 1.45, 0.05, mat(duvet, { rough: 0.95 }), 0, 0.52, 0.32));
  for (const x of width > 1.3 ? [-width / 4, width / 4] : [0]) {
    g.add(rbox(width > 1.3 ? width / 2 - 0.12 : width - 0.2, 0.14, 0.38, 0.06, mat("#ffffff", { rough: 0.95 }), x, 0.55, -0.72));
  }
  const headH = s.level === 0 ? 0.55 : s.level >= 3 ? 1.35 : 0.95;
  const head = rbox(width + 0.2, headH, 0.12, 0.05, s.level >= 2 ? mat(s.level >= 3 ? "#2c4a66" : s.accent, { rough: 0.85 }) : frameMat, 0, 0.1, -1.08);
  g.add(head);
  if (s.level >= 2) {
    g.add(rbox(width + 0.08, 0.04, 0.55, 0.02, mat(s.level >= 3 ? "#c2335f" : shade(s.accent, -0.1), { rough: 0.95 }), 0, 0.6, 0.72));
    g.add(rbox(0.4, 0.28, 0.12, 0.05, mat(s.accent), 0, 0.6, -0.48));
  }
  return g;
}

export function bedsideTable(s: Style, withLamp = true) {
  const g = group(box(0.46, 0.5, 0.4, s.level === 0 ? mat("#d8d2ca") : mat(s.level >= 3 ? "#f4f1ed" : s.wood, { rough: 0.6 }), 0, 0, 0));
  if (withLamp) {
    g.add(cyl(0.05, 0.07, 0.22, s.level >= 3 ? GOLD() : mat("#e8dfd5"), 0, 0.5, 0, 12));
    g.add(cone(0.16, 0.2, WARM_LIGHT(), 0, 0.68, 0, 18));
  }
  return g;
}

export function wardrobe(s: Style, width = 1.4) {
  const body = s.level === 0 ? mat("#e3ded8") : s.level >= 3 ? mat("#22354a") : mat(s.level === 2 ? "#e9e2da" : s.wood, { rough: 0.65 });
  const g = group(box(width, 2.05, 0.6, body, 0, 0, 0));
  g.add(box(0.012, 1.95, 0.02, mat("#5b5550"), 0, 0.05, 0.3));
  for (const x of [-0.06, 0.06]) g.add(box(0.025, 0.3, 0.03, s.level >= 3 ? GOLD() : CHROME(), x, 0.95, 0.31));
  return g;
}

export function plant(size: "small" | "medium" | "tall" = "medium", potColor = "#e9e1d8") {
  const green = mat("#4f8a62", { flat: true });
  const green2 = mat("#6aa77b", { flat: true });
  if (size === "small") {
    return group(cyl(0.12, 0.09, 0.22, mat(potColor), 0, 0, 0, 12), blob(0.2, green, 0, 0.38, 0, 0));
  }
  if (size === "tall") {
    return group(
      cyl(0.2, 0.15, 0.4, mat(potColor), 0, 0, 0, 14),
      cyl(0.03, 0.03, 0.9, mat("#7a5b3e"), 0, 0.4, 0, 6),
      blob(0.34, green, 0.05, 1.35, 0, 0),
      blob(0.28, green2, -0.18, 1.1, 0.1, 0),
      blob(0.24, green, 0.16, 1.62, -0.05, 0)
    );
  }
  return group(cyl(0.18, 0.13, 0.34, mat(potColor), 0, 0, 0, 14), blob(0.3, green, 0, 0.62, 0, 0), blob(0.22, green2, 0.12, 0.85, 0.05, 0));
}

export function floorLamp(s: Style) {
  const metal = s.level >= 3 ? GOLD() : mat("#2a2f36", { rough: 0.5 });
  return group(cyl(0.16, 0.18, 0.04, metal, 0, 0, 0, 16), cyl(0.02, 0.02, 1.5, metal, 0, 0.04, 0, 8), cone(0.22, 0.3, WARM_LIGHT(), 0, 1.45, 0, 18));
}

/** Ceiling light, hung from `height`. */
export function pendant(s: Style, height = 2.6) {
  if (s.level === 0) {
    return group(cyl(0.008, 0.008, 0.6, mat("#222"), 0, height - 0.6, 0, 4), blob(0.07, WARM_LIGHT(), 0, height - 0.66, 0, 1));
  }
  if (s.level >= 3) {
    const g = group(cyl(0.01, 0.01, 0.55, GOLD(), 0, height - 0.55, 0, 6));
    const ring = new THREE.Mesh(torusGeometry(0.42, 0.025), GOLD());
    ring.rotation.x = Math.PI / 2;
    ring.position.y = height - 0.62;
    g.add(ring);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.add(blob(0.06, WARM_LIGHT(), Math.cos(a) * 0.42, height - 0.55, Math.sin(a) * 0.42, 1));
    }
    return g;
  }
  const shadeMat = s.level === 2 ? mat(s.accent) : mat("#f1ebe4");
  return group(cyl(0.008, 0.008, 0.7, mat("#222"), 0, height - 0.7, 0, 4), cone(0.24, 0.26, shadeMat, 0, height - 0.96, 0, 18), blob(0.06, WARM_LIGHT(), 0, height - 0.95, 0, 1));
}

/** Framed artwork facing +z, bottom at y = 0. */
export function art(w: number, h: number, colors: string[], gilt = false) {
  const frame = gilt ? GOLD() : mat("#2a2f36", { rough: 0.5 });
  const g = group(box(w, h, 0.04, frame, 0, 0, 0));
  g.add(box(w - 0.08, h - 0.08, 0.045, mat("#f7f1ea"), 0, 0.04, 0.002));
  colors.forEach((c, i) => {
    const bw = (w - 0.2) * (i === 0 ? 0.6 : 0.4);
    const bh = (h - 0.2) * (i === 0 ? 0.55 : 0.4);
    g.add(box(bw, bh, 0.05, mat(c), (i === 0 ? -1 : 1) * (w - 0.2) * 0.18, 0.1 + (i === 0 ? 0 : (h - 0.2) * 0.45), 0.003));
  });
  return g;
}

export function mirror(w: number, h: number) {
  return group(rbox(w, h, 0.05, Math.min(w, h) / 2.2, GOLD(), 0, 0, 0), rbox(w - 0.1, h - 0.1, 0.055, Math.min(w, h) / 2.4, mat("#dfe8ee", { rough: 0.05, metal: 0.9 }), 0, 0.05, 0.003));
}

export function movingBoxes(count = 3) {
  const card = mat("#c99c6b", { rough: 0.9 });
  const tape = mat("#e6cfa9", { rough: 0.6 });
  const g = group();
  const spots: [number, number, number, number][] = [
    [0, 0, 0, 0.1],
    [0.62, 0, 0.1, -0.15],
    [0.25, 0.48, 0.05, 0.35],
    [-0.6, 0, -0.05, 0.2],
  ];
  spots.slice(0, count).forEach(([x, y, z, r]) => {
    const b = group(box(0.55, 0.46, 0.5, card, 0, 0, 0), box(0.56, 0.005, 0.08, tape, 0, 0.46, 0));
    g.add(at(b, x, y, z, r));
  });
  return g;
}

export function suitcase(color = "#d3356e") {
  return group(rbox(0.42, 0.62, 0.24, 0.05, mat(color, { rough: 0.5 }), 0, 0.06, 0), box(0.2, 0.18, 0.03, mat("#2a2f36"), 0, 0.68, 0), cyl(0.03, 0.03, 0.06, mat("#2a2f36"), -0.14, 0, 0.08, 8), cyl(0.03, 0.03, 0.06, mat("#2a2f36"), 0.14, 0, 0.08, 8));
}

// ---------------------------------------------------------------- outdoors

export function car(color = "#d3356e") {
  const body = mat(color, { rough: 0.35, metal: 0.25 });
  const g = group(rbox(1.72, 0.55, 3.9, 0.18, body, 0, 0.28, 0));
  g.add(rbox(1.5, 0.5, 2.0, 0.16, body, 0, 0.75, -0.15));
  g.add(rbox(1.52, 0.36, 1.86, 0.12, mat("#1d2733", { rough: 0.15, metal: 0.4 }), 0, 0.8, -0.15));
  for (const x of [-0.82, 0.82]) {
    for (const z of [-1.25, 1.3]) {
      const w = new THREE.Mesh(cylinderGeometry(0.34, 0.34, 0.24, 16), mat("#22262b", { rough: 0.9 }));
      w.rotation.z = Math.PI / 2;
      w.position.set(x, 0.34, z);
      w.castShadow = true;
      g.add(w);
    }
  }
  for (const x of [-0.6, 0.6]) {
    g.add(box(0.32, 0.12, 0.04, mat("#fff8e6", { emissive: "#fff1c4", emissiveIntensity: 0.8 }), x, 0.48, 1.95));
    g.add(box(0.32, 0.1, 0.04, mat("#b3122f", { emissive: "#ff2a4a", emissiveIntensity: 0.4 }), x, 0.5, -1.95));
  }
  return g;
}

export function tree(kind: "round" | "pine" = "round", scale = 1) {
  const g =
    kind === "pine"
      ? group(cyl(0.12, 0.16, 0.7, mat("#7a5b3e"), 0, 0, 0, 8), cone(0.9, 1.6, mat("#3f7a57", { flat: true }), 0, 0.6, 0, 7), cone(0.7, 1.3, mat("#4d8c64", { flat: true }), 0, 1.4, 0, 7))
      : group(cyl(0.13, 0.18, 1.1, mat("#7a5b3e"), 0, 0, 0, 8), blob(0.95, mat("#5c9670", { flat: true }), 0, 1.75, 0, 1), blob(0.65, mat("#6daa7f", { flat: true }), 0.45, 2.25, 0.2, 0));
  g.scale.setScalar(scale);
  return g;
}

export function hedge(length: number, depth = 0.7) {
  return group(rbox(length, 0.75, depth, 0.25, mat("#5a9169", { flat: true }), 0, 0, 0));
}

export function flowers(width: number) {
  const g = group(box(width, 0.18, 0.5, mat("#8a6a52"), 0, 0, 0));
  const colors = ["#e58aa9", "#f4d06f", "#ffffff", "#d3356e"];
  for (let i = 0; i < Math.floor(width / 0.28); i++) {
    g.add(blob(0.09, mat(colors[i % colors.length]), -width / 2 + 0.18 + i * 0.28, 0.27, (i % 2) * 0.16 - 0.08, 0));
  }
  return g;
}

export function lampPost() {
  const metal = mat("#2c3640", { rough: 0.5 });
  const g = group(cyl(0.07, 0.1, 3.4, metal, 0, 0, 0, 8));
  g.add(box(0.9, 0.06, 0.08, metal, 0.4, 3.35, 0));
  g.add(box(0.36, 0.1, 0.22, WARM_LIGHT(), 0.78, 3.27, 0));
  return g;
}

const signFaces = new Map<string, THREE.MeshStandardMaterial>();

export function sign(label: string, bg: string, fg: string, w = 1.1, h = 0.62, postH = 1.5) {
  const key = `${label}|${bg}|${fg}|${w}|${h}`;
  let face = signFaces.get(key);
  if (!face) {
    face = new THREE.MeshStandardMaterial({ map: textTexture(label, bg, fg, 256, Math.round((256 * h) / w)), roughness: 0.6 });
    signFaces.set(key, face);
  }
  const edge = mat(bg);
  const board = new THREE.Mesh(UNIT_BOX, [edge, edge, edge, edge, face, face]);
  board.scale.set(w, h, 0.06);
  board.position.set(0, postH + h / 2, 0);
  board.castShadow = true;
  return group(cyl(0.04, 0.04, postH + h * 0.6, mat("#e9e4de"), 0, 0, -0.05, 8), board);
}

export function bench() {
  const wood = mat("#a7754f", { rough: 0.8 });
  const metal = mat("#2c3640");
  const g = group();
  for (let i = 0; i < 3; i++) g.add(box(1.6, 0.05, 0.12, wood, 0, 0.44, -0.18 + i * 0.16));
  for (let i = 0; i < 2; i++) g.add(box(1.6, 0.12, 0.04, wood, 0, 0.62 + i * 0.16, -0.27));
  for (const x of [-0.7, 0.7]) g.add(box(0.05, 0.44, 0.5, metal, x, 0, -0.06));
  return g;
}

export function payMachine() {
  return group(rbox(0.5, 1.35, 0.38, 0.06, mat("#2b4a63"), 0, 0, 0), box(0.32, 0.22, 0.02, mat("#bfe3ff", { emissive: "#8fd0ff", emissiveIntensity: 0.6 }), 0, 0.95, 0.19), box(0.16, 0.03, 0.02, mat("#d3356e"), 0, 0.7, 0.19));
}

export function skip() {
  const yellow = mat("#f2b632", { rough: 0.6 });
  const g = group();
  const inner = new THREE.Mesh(cylinderGeometry(1.15, 0.85, 0.85, 4), yellow);
  inner.rotation.y = Math.PI / 4;
  inner.castShadow = true;
  const body = group(inner);
  body.scale.set(1.5, 1, 0.75);
  body.position.y = 0.43;
  g.add(body);
  g.add(box(0.5, 0.25, 0.4, mat("#9c8f84"), -0.4, 0.7, 0));
  g.add(box(0.7, 0.1, 0.2, mat("#c99c6b"), 0.3, 0.84, 0.1));
  return g;
}

/** Scaffolding along a wall: `length` along x, `height` tall, standing 0.5m out from it (+z). */
export function scaffold(length: number, height: number) {
  const pole = mat("#9aa4ad", { rough: 0.4, metal: 0.6 });
  const plank = mat("#c99c6b");
  const g = group();
  const bays = Math.max(2, Math.round(length / 2));
  const step = length / bays;
  for (let i = 0; i <= bays; i++) {
    for (const z of [0, 0.9]) g.add(cyl(0.035, 0.035, height, pole, -length / 2 + i * step, 0, z, 6));
  }
  for (let y = 1.3; y < height; y += 1.3) {
    g.add(box(length, 0.06, 0.95, plank, 0, y, 0.45));
    g.add(box(length, 0.04, 0.04, pole, 0, y + 0.9, 0.9));
  }
  return g;
}

// ---------------------------------------------------------------- helpers

/** Lighten (amount > 0) or darken (amount < 0) a hex colour. */
export function shade(hex: string, amount: number) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amount)));
  return `#${c.getHexString()}`;
}
