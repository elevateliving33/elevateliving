/**
 * Scene builders for the property model: the plinth, the building (with
 * walls that can drop away to reveal the interior), the furnished interior,
 * the parking/yard, portfolio "satellites" and situational extras.
 */
import * as THREE from "three";
import {
  at,
  box,
  cone,
  coneGeometry,
  cyl,
  floorTexture,
  freshMat,
  group,
  mat,
  paint,
  softShadowTexture,
  UNIT_BOX,
} from "./kit";
import * as F from "./furniture";
import type { ModelState } from "./state";

// ------------------------------------------------------------------ palette

export const BRAND = { magenta: "#d3356e", magentaDeep: "#b0285a", navy: "#0a2e45", blush: "#f6e3ea" };

export const FINISH_STYLES: F.Style[] = [
  { fabric: "#9ea4aa", accent: "#c9c4be", wood: "#bfb2a3", metal: "black", level: 0 },
  { fabric: "#cdbba6", accent: "#e8d4bf", wood: "#c8a27c", metal: "wood", level: 1 },
  { fabric: "#3f7f86", accent: "#eab2c4", wood: "#a9774f", metal: "black", level: 2 },
  { fabric: "#b8285e", accent: "#f0c9a8", wood: "#6e4b33", metal: "gold", level: 3 },
];

export const ROOM_COLORS = [
  { floor: "#d6d2cc", texture: null, wall: "#ebe8e4", accent: "#ebe8e4" },
  { floor: "#e2c8a6", texture: "planks", wall: "#f4eee7", accent: "#f4eee7" },
  { floor: "#cfa06f", texture: "planks", wall: "#f7eee9", accent: "#bfd0bd" },
  { floor: "#8a5c3c", texture: "herringbone", wall: "#f3eae2", accent: "#1f3b55" },
] as const;

const FACADE = { house: "#f7efe9", apartment: "#f1e6ee", other: "#f4ede4" } as const;
const ROOF = "#c8336a";
const STONE = "#dcd0d6";
const LAWN = "#bcd6bc";
const PATH = "#e9e0d8";

export const PLINTH = { w: 24, d: 20, h: 0.9 };
const WALL_H = 2.6;
const WALL_T = 0.22;
const BASE_Y = 0.12;
const FLOOR_TOP = BASE_Y + 0.1;

// ------------------------------------------------------------------ plinth

export function plinth() {
  const top = mat(BRAND.blush, { rough: 0.95 });
  const side = mat("#dcb5c6", { rough: 0.9 });
  const base = new THREE.Mesh(UNIT_BOX, [side, side, top, side, side, side]);
  base.scale.set(PLINTH.w, PLINTH.h, PLINTH.d);
  base.position.y = -PLINTH.h / 2;
  base.receiveShadow = true;
  const lip = box(PLINTH.w + 0.3, 0.18, PLINTH.d + 0.3, mat("#c99db1"), 0, -PLINTH.h - 0.18, 0, false);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(PLINTH.w * 1.9, PLINTH.d * 1.9),
    new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -PLINTH.h - 1.6;
  return group(base, lip, shadow);
}

// ------------------------------------------------------------------ building

export type WallSide = "front" | "back" | "left" | "right";

export interface BuildingParts {
  root: THREE.Group;
  walls: Record<WallSide, THREE.Group>;
  /** Everything above the ground floor; lifts away for interior views. */
  upper: THREE.Group;
  upperMats: THREE.MeshStandardMaterial[];
  windowMats: THREE.MeshStandardMaterial[];
  wallMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  floorMat: THREE.MeshStandardMaterial;
  owned: Set<THREE.Material>;
  W: number;
  D: number;
  cx: number;
  cz: number;
  doorX: number;
  eaves: number;
  height: number;
}

const HOUSE_W = [7, 7.2, 8, 9, 10, 10.6, 11, 11.4];
const OTHER_W = [8, 8.4, 9, 10, 10.6, 11, 11.4, 11.8];

export function footprint(state: Pick<ModelState, "type" | "bedrooms">) {
  const b = Math.max(0, Math.min(7, state.bedrooms));
  if (state.type === "apartment") return { W: 9, D: 7 };
  if (state.type === "other") return { W: OTHER_W[b], D: 7 };
  return { W: HOUSE_W[b], D: b >= 4 ? 7.6 : 6.8 };
}

export function building(state: ModelState): BuildingParts {
  const { W, D } = footprint(state);
  const cx = 0;
  const cz = -3.2;
  const owned = new Set<THREE.Material>();
  const own = <M extends THREE.Material>(m: M) => {
    owned.add(m);
    return m;
  };

  const facade = mat(FACADE[state.type]);
  const cap = mat("#fbf7f4");
  const trim = state.type === "apartment" ? mat(BRAND.navy, { rough: 0.6 }) : mat("#ffffff", { rough: 0.6 });
  const room = ROOM_COLORS[2];
  const wallMat = own(freshMat(room.wall, { rough: 0.95 }));
  const accentMat = own(freshMat(room.accent, { rough: 0.95 }));
  const floorMat = own(freshMat(room.floor, { rough: 0.7, map: floorTexture("planks") }));
  floorMat.map = floorMat.map!.clone();
  floorMat.map.repeat.set(W / 4, D / 4);
  floorMat.map.needsUpdate = true;
  const windowMat = own(freshMat("#a7c6d6", { rough: 0.12, metal: 0.1, emissive: "#ffc874", emissiveIntensity: 0.15 }));

  const root = group();
  root.position.set(cx, 0, cz);
  root.add(box(W + 0.24, BASE_Y, D + 0.24, mat(STONE), 0, 0, 0));
  const floor = box(W - 2 * WALL_T, 0.1, D - 2 * WALL_T, floorMat, 0, BASE_Y, 0, false);
  root.add(floor);

  const doorX = state.type === "apartment" ? 0 : -W / 2 + Math.min(2.1, W * 0.28);

  // Ground-floor walls: separate groups so they can drop for the cutaway.
  // Box face order: +x, -x, +y, -y, +z, -z.
  const faces = (exteriorIndex: number, interior: THREE.Material) => {
    const list: THREE.Material[] = [facade, facade, cap, facade, facade, facade];
    list[exteriorIndex ^ 1] = interior;
    return list;
  };
  const walls = {} as Record<WallSide, THREE.Group>;
  const makeWall = (side: WallSide) => {
    const g = group();
    let mesh: THREE.Mesh;
    if (side === "front" || side === "back") {
      mesh = new THREE.Mesh(UNIT_BOX, faces(side === "front" ? 4 : 5, wallMat));
      mesh.scale.set(W, WALL_H, WALL_T);
      g.position.set(0, BASE_Y, (side === "front" ? 1 : -1) * (D / 2 - WALL_T / 2));
    } else {
      mesh = new THREE.Mesh(UNIT_BOX, faces(side === "right" ? 0 : 1, side === "left" ? accentMat : wallMat));
      mesh.scale.set(WALL_T, WALL_H, D - 2 * WALL_T);
      g.position.set((side === "right" ? 1 : -1) * (W / 2 - WALL_T / 2), BASE_Y, 0);
    }
    mesh.position.y = WALL_H / 2;
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    g.userData.normal =
      side === "front"
        ? new THREE.Vector3(0, 0, 1)
        : side === "back"
          ? new THREE.Vector3(0, 0, -1)
          : side === "left"
            ? new THREE.Vector3(-1, 0, 0)
            : new THREE.Vector3(1, 0, 0);
    walls[side] = g;
    root.add(g);
    return g;
  };
  (["front", "back", "left", "right"] as WallSide[]).forEach(makeWall);

  const addWindow = (wall: THREE.Group, along: number, w: number, h: number, sill: number, sideways: boolean, m = windowMat) => {
    const frame = sideways ? box(WALL_T + 0.03, h + 0.12, w + 0.12, trim, 0, sill - 0.06, along) : box(w + 0.12, h + 0.12, WALL_T + 0.03, trim, along, sill - 0.06, 0);
    const glass = sideways ? box(WALL_T + 0.06, h, w, m, 0, sill, along, false) : box(w, h, WALL_T + 0.06, m, along, sill, 0, false);
    const ledge = sideways ? box(WALL_T + 0.2, 0.06, w + 0.2, cap, 0, sill - 0.1, along) : box(w + 0.2, 0.06, WALL_T + 0.2, cap, along, sill - 0.1, 0);
    wall.add(frame, glass, ledge);
  };

  // Front: door + windows that avoid it.
  const doorMat = mat(state.type === "apartment" ? "#1d3b53" : BRAND.navy, { rough: 0.5 });
  walls.front.add(box(1.24, 2.3, WALL_T + 0.04, trim, doorX, 0, 0));
  walls.front.add(box(1.04, 2.16, WALL_T + 0.07, doorMat, doorX, 0, 0));
  walls.front.add(box(0.05, 0.05, WALL_T + 0.16, mat("#c9a45c", { metal: 0.7, rough: 0.3 }), doorX + 0.36, 1.05, 0));
  root.add(box(1.6, 0.12, 0.7, mat(STONE), doorX, 0, D / 2 + 0.35));
  for (let x = -W / 2 + 1.3; x <= W / 2 - 1.1; x += 2.3) {
    if (Math.abs(x - doorX) < 1.6) continue;
    addWindow(walls.front, x, 1.25, 1.3, 0.85, false);
  }
  for (let x = -W / 2 + 1.5; x <= W / 2 - 1.2; x += 2.6) addWindow(walls.back, x, 1.2, 1.2, 0.95, false);
  addWindow(walls.left, 0.6, 1.2, 1.25, 0.9, true);
  addWindow(walls.right, -0.4, 1.2, 1.25, 0.9, true);

  // Upper floors + roof.
  const upper = group();
  const upperMats: THREE.MeshStandardMaterial[] = [];
  const fade = (m: THREE.MeshStandardMaterial) => {
    const c = own(m.clone());
    c.transparent = true;
    upperMats.push(c);
    return c;
  };
  const uFacade = fade(facade);
  const uTrim = fade(trim);
  const uCap = fade(cap);
  const uWindow = fade(windowMat);
  const windowMats = [windowMat, uWindow];
  const top = BASE_Y + WALL_H;
  let eaves = top;

  const storey = (y: number, h: number, withBalconies: boolean) => {
    upper.add(box(W, h, D, uFacade, 0, y, 0));
    upper.add(box(W + 0.08, 0.14, D + 0.08, uCap, 0, y - 0.02, 0));
    const winY = y + 0.75;
    for (let x = -W / 2 + 1.3; x <= W / 2 - 1.1; x += 2.3) {
      upper.add(box(1.2, 1.25, 0.06, uTrim, x, winY - 0.06, D / 2 + 0.01));
      upper.add(box(1.04, 1.12, 0.08, uWindow, x, winY, D / 2 + 0.02, false));
      upper.add(box(1.04, 1.12, 0.08, uWindow, x, winY, -D / 2 - 0.02, false));
    }
    for (const s of [-1, 1]) {
      upper.add(box(0.08, 1.12, 1.1, uWindow, s * (W / 2 + 0.02), winY, 0, false));
    }
    if (withBalconies) {
      for (const x of [-W / 4 - 0.3, W / 4 + 0.3]) {
        upper.add(box(2.2, 0.12, 0.9, uCap, x, y, D / 2 + 0.45));
        upper.add(box(2.2, 0.75, 0.05, fade(mat("#bcd8e4", { rough: 0.1 })), x, y + 0.12, D / 2 + 0.88, false));
        upper.add(box(2.24, 0.05, 0.06, uTrim, x, y + 0.87, D / 2 + 0.88));
      }
    }
  };

  const roofMat = fade(mat(ROOF, { rough: 0.7, flat: true }));
  const gable = (y: number, w: number, d: number, rise: number, overhang: number) => {
    const half = d / 2 + overhang;
    const slope = Math.hypot(half, rise);
    const angle = Math.atan2(rise, half);
    for (const s of [-1, 1]) {
      const slab = box(w + overhang * 2, 0.2, slope, roofMat, 0, 0, 0);
      slab.position.set(0, y + rise / 2 + 0.05, (s * half) / 2);
      slab.rotation.x = s * angle;
      upper.add(slab);
    }
    const shape = new THREE.Shape();
    shape.moveTo(-d / 2, 0);
    shape.lineTo(d / 2, 0);
    shape.lineTo(0, rise * (d / 2 / half) * 0.98);
    shape.closePath();
    const fill = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }), uFacade);
    fill.rotation.y = Math.PI / 2;
    fill.position.set(-w / 2, y, 0);
    fill.castShadow = true;
    upper.add(fill);
  };

  let height = top;
  if (state.type === "house") {
    storey(top, 2.5, false);
    eaves = top + 2.5;
    gable(eaves, W, D, 2.3, 0.35);
    upper.add(box(0.7, 1.4, 0.7, fade(mat("#e4d4cc")), W / 2 - 1.6, eaves + 1.1, -D / 4));
    height = eaves + 2.6;
  } else if (state.type === "apartment") {
    const floors = 3;
    for (let i = 0; i < floors; i++) storey(top + i * 2.6, 2.6, true);
    eaves = top + floors * 2.6;
    for (const [w, d, x, z] of [
      [W + 0.1, 0.2, 0, D / 2 - 0.1],
      [W + 0.1, 0.2, 0, -D / 2 + 0.1],
      [0.2, D, -W / 2 + 0.1, 0],
      [0.2, D, W / 2 - 0.1, 0],
    ] as const) {
      upper.add(box(w, 0.5, d, uCap, x, eaves, z));
    }
    upper.add(box(2.6, 1.1, 2, uFacade, W / 4, eaves, -D / 5));
    upper.add(box(2.7, 0.12, 2.1, uTrim, W / 4, eaves + 1.1, -D / 5));
    // Entrance canopy on the ground floor.
    root.add(box(2.4, 0.14, 1.2, mat(BRAND.navy), 0, 2.55, D / 2 + 0.6));
    height = eaves + 1.4;
  } else {
    // Bungalow with a hipped roof.
    // Rotate first (inner), then stretch (outer) so the base stays rectangular.
    const cone4 = new THREE.Mesh(coneGeometry(Math.SQRT1_2, 1, 4), roofMat);
    cone4.rotation.y = Math.PI / 4;
    cone4.castShadow = true;
    const hip = group(cone4);
    hip.scale.set(W + 0.8, 2.2, D + 0.8);
    hip.position.set(0, top + 1.1 + 0.05, 0);
    upper.add(box(W + 0.1, 0.16, D + 0.1, uCap, 0, top - 0.02, 0));
    upper.add(hip);
    height = top + 2.3;
  }
  root.add(upper);

  return { root, walls, upper, upperMats, windowMats, wallMat, accentMat, floorMat, owned, W, D, cx, cz, doorX, eaves, height };
}

// ------------------------------------------------------------------ interior

export interface InteriorParts {
  group: THREE.Group;
  decor: { wall: WallSide; obj: THREE.Object3D }[];
  ghost: THREE.MeshStandardMaterial | null;
  owned: Set<THREE.Material>;
}

type Tag = "fixed" | "core" | "extra";

export function interior(state: ModelState, parts: BuildingParts): InteriorParts {
  const s = FINISH_STYLES[state.finish] ?? FINISH_STYLES[2];
  const w = parts.W - 2 * WALL_T;
  const d = parts.D - 2 * WALL_T;
  const g = group();
  g.position.y = FLOOR_TOP;
  const decor: InteriorParts["decor"] = [];
  const owned = new Set<THREE.Material>();

  const ghostOn = state.plan === "elevate" && state.furnishing !== "full";
  const ghost = ghostOn
    ? new THREE.MeshStandardMaterial({
        color: "#ff7fac",
        emissive: BRAND.magenta,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        roughness: 0.4,
      })
    : null;
  if (ghost) owned.add(ghost);

  const present = (tag: Tag): "solid" | "ghost" | "none" => {
    if (tag === "fixed" || state.furnishing === "full") return "solid";
    if (state.furnishing === "partial" && tag === "core") return "solid";
    return ghost ? "ghost" : "none";
  };
  const place = (tag: Tag, obj: THREE.Object3D, x: number, z: number, rot = 0, y = 0) => {
    const how = present(tag);
    if (how === "none") return;
    if (how === "ghost") paint(obj, ghost!);
    at(obj, x, y, z, rot);
    g.add(obj);
  };
  const hang = (tag: Tag, wall: WallSide, obj: THREE.Object3D) => {
    const how = present(tag);
    if (how === "none") return;
    if (how === "ghost") paint(obj, ghost!);
    decor.push({ wall, obj });
  };

  const studio = state.bedrooms === 0;
  const split = -w / 2 + w * (studio ? 0.56 : 0.58);
  const livingW = split - -w / 2;
  const bedW = w / 2 - split;
  const sofaZ = d * 0.1;

  // Partition between living space and bedroom (cut low, dollhouse style).
  if (!studio) {
    const partition = box(0.12, 1.25, d * 0.6, parts.wallMat, split, 0, -d / 2 + d * 0.3);
    g.add(partition);
  }

  // Kitchen along the back wall.
  const kitchenLen = Math.max(1.6, Math.min(2.6, livingW - 1.5));
  place("fixed", F.kitchen(s, kitchenLen), -w / 2 + kitchenLen / 2 + 0.06, -d / 2 + 0.31);
  place("fixed", F.pendant({ ...s, level: 0 }, 2.55), -w / 2 + 1.7, sofaZ);

  // Living area.
  place("core", F.sofa(s, s.level >= 3 ? 2.4 : 2.2), -w / 2 + 0.52, sofaZ, Math.PI / 2);
  place("extra", F.rug(2.3, 2.7, ...rugColors(s.level)), -w / 2 + 1.75, sofaZ);
  place("extra", F.coffeeTable(s), -w / 2 + 1.65, sofaZ, Math.PI / 2);
  place("extra", F.tvUnit(s), Math.min(split - 0.3, -w / 2 + 3.4), sofaZ, -Math.PI / 2);
  if (s.level >= 1) place("extra", F.floorLamp(s), -w / 2 + 0.32, sofaZ + 1.45);
  if (s.level >= 1 && livingW > 3.4) {
    place("core", F.diningTable(s, livingW > 4.2 ? 4 : 2), -w / 2 + livingW * 0.62, -d / 2 + 1.85);
  }
  if (s.level >= 1) {
    place("extra", F.plant(s.level >= 3 ? "tall" : "medium", s.level >= 3 ? "#f4f1ed" : "#e3d6c9"), -w / 2 + 0.42, d / 2 - 0.42);
  }
  if (s.level >= 2) place("extra", F.pendant(s, 2.55), -w / 2 + livingW * 0.62, -d / 2 + 1.85);
  if (s.level >= 3) place("extra", F.pendant(s, 2.6), -w / 2 + 1.7, sofaZ);

  // Bedroom area.
  const bedWidth = s.level === 0 ? 1.4 : s.level >= 3 ? 1.8 : 1.6;
  const bedX = split + bedW / 2 + (studio ? 0.2 : 0.05);
  place("core", F.bed(s, bedWidth), bedX, -d / 2 + 1.16);
  if (bedW > bedWidth + 1.2) {
    place("extra", F.bedsideTable(s, s.level >= 1), bedX - bedWidth / 2 - 0.36, -d / 2 + 0.28);
    place("extra", F.bedsideTable(s, s.level >= 1), bedX + bedWidth / 2 + 0.36, -d / 2 + 0.28);
  }
  place("core", F.wardrobe(s, 1.4), w / 2 - 0.31, d / 2 - 1.05, -Math.PI / 2);
  if (s.level >= 2) {
    place("extra", F.rug(bedWidth + 0.8, 1.2, ...rugColors(s.level)), bedX, -d / 2 + 2.55);
    place("extra", F.pendant(s, 2.55), bedX, -d / 2 + 1.4);
  }
  if (s.level >= 1) place("extra", F.plant("small", "#efe6dc"), w / 2 - 0.35, -d / 2 + 0.35);

  // Wall decor (attached to the wall groups so it drops with them).
  // Wall-local: walls stand on BASE_Y; the floor top is 0.1 higher.
  const lift = FLOOR_TOP - BASE_Y;
  if (s.level >= 2) {
    const a1 = F.art(1.3, 0.9, s.level >= 3 ? ["#c2335f", "#c9a45c"] : ["#3f7f86", "#eab2c4"], s.level >= 3);
    at(a1, WALL_T / 2 + 0.03, lift + 1.25, sofaZ, Math.PI / 2);
    hang("extra", "left", a1);
    const a2 = F.art(1.0, 0.7, ["#2c4a66", "#e8b4c6"], s.level >= 3);
    at(a2, bedX, lift + 1.6, WALL_T / 2 + 0.03, 0);
    hang("extra", "back", a2);
  }
  if (s.level >= 3) {
    // Panelling on the accent wall.
    for (let z = -d / 2 + 0.5; z < d / 2 - 0.3; z += 0.7) {
      const strip = box(0.04, 1.0, 0.05, mat("#284766"), WALL_T / 2 + 0.02, lift + 0.05, z, false);
      decor.push({ wall: "left", obj: strip });
    }
    decor.push({ wall: "left", obj: box(0.05, 0.05, d - 0.2, F_GOLD(), WALL_T / 2 + 0.03, lift + 1.05, 0, false) });
    const m = F.mirror(0.8, 1.2);
    // Mirror on the back wall of the bedroom, beside the bed.
    const mirrorX = bedX + bedWidth / 2 + 0.9;
    if (mirrorX < w / 2 - 0.5) {
      at(m, mirrorX, lift + 1.0, WALL_T / 2 + 0.03, 0);
      hang("extra", "back", m);
    }
  }

  // Self-furnishing: boxes waiting to be unpacked.
  if (state.plan === "self" && state.furnishing !== "full") {
    g.add(at(F.movingBoxes(3), -w / 2 + 1.9, 0, sofaZ + 0.4, 0.2));
    g.add(at(F.movingBoxes(2), bedX, 0, d / 2 - 0.8, -0.3));
  }

  return { group: g, decor, ghost, owned };
}

function F_GOLD() {
  return mat("#c9a45c", { rough: 0.32, metal: 0.75 });
}

function rugColors(level: number): [string, string | undefined] {
  if (level <= 1) return ["#e3d8cb", undefined];
  if (level === 2) return ["#efe2d6", "#d9a9b8"];
  return ["#f3ebe2", "#c9a45c"];
}

// ------------------------------------------------------------------ yard & parking

export function yard(state: ModelState, parts: BuildingParts) {
  const g = group();
  const doorX = parts.cx + parts.doorX;
  const front = parts.cz + parts.D / 2;
  const back = parts.cz - parts.D / 2;
  const edge = PLINTH.d / 2 - 0.3;
  const sideEdge = PLINTH.w / 2 - 0.3;
  const lawn = mat(LAWN, { rough: 1 });
  const path = mat(PATH, { rough: 0.95 });

  const kind = state.parking;
  const zEnd = kind === "street" ? 5.5 : kind === "private" || kind === "paid" ? 4.3 : edge;
  const drive = kind === "driveway" ? { x0: parts.cx + parts.W / 2 + 0.45, x1: parts.cx + parts.W / 2 + 3.75 } : null;

  // Front lawns either side of the path.
  const lawnBox = (x0: number, x1: number, z0: number, z1: number) => {
    if (x1 - x0 < 0.3 || z1 - z0 < 0.3) return;
    g.add(box(x1 - x0, 0.05, z1 - z0, lawn, (x0 + x1) / 2, 0, (z0 + z1) / 2, false));
  };
  lawnBox(-sideEdge, doorX - 0.75, front + 0.25, zEnd);
  lawnBox(doorX + 0.75, drive ? drive.x0 - 0.3 : sideEdge, front + 0.25, zEnd);
  if (drive) lawnBox(drive.x1 + 0.3, sideEdge, front + 0.25, zEnd);
  // Back garden + side strips.
  lawnBox(-sideEdge, sideEdge, -PLINTH.d / 2 + 0.3, back - 0.35);
  lawnBox(-sideEdge, parts.cx - parts.W / 2 - 0.4, back - 0.35, front + 0.25);
  lawnBox(drive ? drive.x1 + 0.3 : parts.cx + parts.W / 2 + 0.4, sideEdge, back - 0.35, front + 0.25);
  if (drive) lawnBox(parts.cx + parts.W / 2 + 0.4, drive.x0 - 0.3, back - 0.35, front + 0.25);
  // Path from the door.
  g.add(box(1.3, 0.07, zEnd - (front + 0.7), path, doorX, 0, (front + 0.7 + zEnd) / 2, false));

  // Trees in the back garden.
  g.add(at(F.tree("pine", 1.05), -9.2, 0.05, -8.3));
  g.add(at(F.tree("round", 0.9), 9.4, 0.05, -8.1));

  if (kind === "street") {
    g.add(box(PLINTH.w - 0.6, 0.12, 1.45, mat("#ddd7d2"), 0, 0, 6.25, false));
    g.add(box(PLINTH.w - 0.6, 0.16, 0.14, mat("#c4bcb6"), 0, 0, 6.98, false));
    g.add(box(PLINTH.w - 0.6, 0.05, 2.75, mat("#5d6670", { rough: 0.95 }), 0, 0, 8.45, false));
    for (let x = -10.5; x <= 10.5; x += 2.6) g.add(box(1.2, 0.06, 0.14, mat("#f4f1ea"), x, 0, 8.45, false));
    g.add(at(F.car(BRAND.magenta), 3, 0.05, 7.75, Math.PI / 2));
    g.add(at(F.car("#2c4a66"), -6.4, 0.05, 7.75, Math.PI / 2));
    g.add(at(F.lampPost(), -8.4, 0.12, 6.1));
    g.add(at(F.tree("round", 0.7), 8.8, 0.12, 6.1));
  } else if (kind === "driveway" && drive) {
    const len = edge - (back + 1);
    g.add(box(drive.x1 - drive.x0, 0.07, len, mat("#d6cbc2", { rough: 0.9 }), (drive.x0 + drive.x1) / 2, 0, back + 1 + len / 2, false));
    for (let z = back + 1.6; z < edge; z += 1.1) {
      g.add(box(drive.x1 - drive.x0 - 0.2, 0.075, 0.05, mat("#c8bcb2"), (drive.x0 + drive.x1) / 2, 0, z, false));
    }
    g.add(at(F.car(BRAND.magenta), (drive.x0 + drive.x1) / 2, 0.07, front + 1.4));
    g.add(at(F.hedge(drive.x0 - 0.4 - (doorX + 0.9), 0.6), (drive.x0 - 0.4 + doorX + 0.9) / 2, 0.05, edge - 0.4));
    g.add(at(F.tree("round", 0.8), -8.2, 0.05, 5.6));
  } else if (kind === "private" || kind === "paid") {
    const depth = edge - 4.4;
    g.add(box(PLINTH.w - 0.6, 0.05, depth, mat("#66707a", { rough: 0.95 }), 0, 0, 4.4 + depth / 2, false));
    for (let i = 0; i <= 7; i++) {
      g.add(box(0.1, 0.06, depth - 1.3, mat("#f4f1ea"), -10.5 + i * 3, 0, 4.4 + (depth - 1.3) / 2 + 0.4, false));
    }
    const cars = kind === "paid" ? [[-6, BRAND.magenta], [3, "#2c4a66"], [9, "#f1ece6"]] : [[-3, BRAND.magenta], [6, "#2c4a66"]];
    for (const [x, color] of cars as [number, string][]) g.add(at(F.car(color), x, 0.05, 7.1));
    for (let x = -11; x <= 11; x += 1.6) {
      if (Math.abs(x - doorX) < 1) continue;
      g.add(cyl(0.09, 0.09, 0.5, mat(kind === "paid" ? "#f2b632" : "#e9e4de"), x, 0.05, 4.4, 10));
    }
    if (kind === "paid") {
      g.add(at(F.sign("P  £", BRAND.magenta, "#ffffff"), -10.6, 0.05, 4.9, 0.2));
      g.add(at(F.payMachine(), 10.4, 0.05, 5.1, -0.4));
    } else {
      g.add(at(F.sign("P", "#1f5fa8", "#ffffff", 0.7, 0.7), -10.6, 0.05, 4.9, 0.2));
      g.add(at(F.sign("RESIDENTS", BRAND.navy, "#ffffff", 1.4, 0.45, 1.2), 10.4, 0.05, 4.9, -0.3));
    }
  } else if (kind === "none") {
    g.add(at(F.hedge(doorX - 0.9 + sideEdge, 0.7), (doorX - 0.9 - sideEdge) / 2, 0.05, edge - 0.45));
    g.add(at(F.hedge(sideEdge - doorX - 0.9, 0.7), (sideEdge + doorX + 0.9) / 2, 0.05, edge - 0.45));
    g.add(at(F.tree("round", 1), -7.6, 0.05, 4.8));
    g.add(at(F.tree("round", 0.85), 7.4, 0.05, 5.6));
    g.add(at(F.tree("pine", 0.8), 9.8, 0.05, 2.4));
    g.add(at(F.bench(), 4.2, 0.05, 6.2, Math.PI));
    g.add(at(F.flowers(Math.max(1, parts.W / 2 - 1.2)), parts.cx + parts.W / 4 + 0.5, 0.05, front + 0.45));
  } else {
    g.add(at(F.tree("round", 0.9), -7.8, 0.05, 5));
    g.add(at(F.flowers(Math.max(1, parts.W / 2 - 1.2)), parts.cx + parts.W / 4 + 0.5, 0.05, front + 0.45));
  }

  return g;
}

// ------------------------------------------------------------------ extras

export function extras(state: ModelState, parts: BuildingParts) {
  const g = group();
  const front = parts.cz + parts.D / 2;
  const doorX = parts.cx + parts.doorX;
  if (state.use === "vacant") {
    g.add(at(F.sign("TO LET", "#ffffff", BRAND.magenta, 1.3, 0.6, 1.3), parts.cx + parts.W / 2 - 1.1, 0.05, front + 1.7, -0.25));
  } else if (state.use === "airbnb") {
    g.add(at(F.suitcase(BRAND.magenta), doorX + 0.95, 0.12, front + 0.5, -0.3));
    g.add(at(F.suitcase("#2c4a66"), doorX + 1.45, 0.12, front + 0.65, 0.25));
  } else if (state.use === "refurb") {
    g.add(at(F.scaffold(parts.W + 0.8, parts.eaves + 0.4), parts.cx, 0.05, front + 0.12));
    g.add(at(F.skip(), doorX - 3.2, 0.05, front + 3.3, 0.1));
  } else if (state.use === "lived-in") {
    g.add(at(F.plant("medium", "#2c4a66"), doorX + 0.95, 0.12, front + 0.45));
    g.add(at(F.plant("medium", "#2c4a66"), doorX - 0.95, 0.12, front + 0.45));
  }
  return g;
}

// ------------------------------------------------------------------ portfolio

const SATELLITES: [number, number, number, number, string, "house" | "flat"][] = [
  [-17.2, -1.1, -1.5, 0.3, BRAND.magenta, "house"],
  [17.2, -1.4, -2.5, -0.3, "#2c4a66", "flat"],
  [-12.5, -2.2, -15.5, 0.15, "#e58aa9", "flat"],
  [13, -2.6, -15, -0.2, BRAND.magentaDeep, "house"],
];

export function portfolio(level: number) {
  const g = group();
  const count = level >= 2 ? 4 : level === 1 ? 2 : 0;
  SATELLITES.slice(0, count).forEach(([x, y, z, r, roof, kind]) => {
    const sat = group();
    const top = mat(BRAND.blush, { rough: 0.95 });
    const side = mat("#dcb5c6", { rough: 0.9 });
    const base = new THREE.Mesh(UNIT_BOX, [side, side, top, side, side, side]);
    base.scale.set(8, 0.6, 7.5);
    base.position.y = -0.3;
    base.receiveShadow = true;
    sat.add(base);
    sat.add(box(7.2, 0.04, 2.4, mat(LAWN), 0, 0, 2.3, false));
    if (kind === "house") sat.add(miniHouse(roof));
    else sat.add(miniFlat(roof));
    sat.add(at(F.tree("round", 0.6), 2.8, 0, 2.4));
    at(sat, x, y, z, r);
    sat.userData.float = { baseY: y, phase: x * 0.3 };
    g.add(sat);
  });
  return g;
}

function miniHouse(roof: string) {
  const g = group(box(4.4, 4.4, 3.6, mat("#f7efe9"), 0, 0, -0.6));
  const glass = mat("#a7c6d6", { rough: 0.15 });
  for (const x of [-1.2, 1.2]) for (const y of [0.9, 2.9]) g.add(box(0.8, 0.9, 0.06, glass, x, y, 1.21, false));
  g.add(box(0.8, 1.6, 0.08, mat(BRAND.navy), 0, 0, 1.22));
  const half = 2.05;
  const rise = 1.6;
  const ang = Math.atan2(rise, half);
  for (const s of [-1, 1]) {
    const slab = box(4.8, 0.16, Math.hypot(half, rise), mat(roof, { flat: true }), 0, 0, 0);
    slab.position.set(0, 4.4 + rise / 2, -0.6 + (s * half) / 2);
    slab.rotation.x = s * ang;
    g.add(slab);
  }
  const shape = new THREE.Shape();
  shape.moveTo(-1.8, 0);
  shape.lineTo(1.8, 0);
  shape.lineTo(0, 1.4);
  shape.closePath();
  const fill = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 4.4, bevelEnabled: false }), mat("#f7efe9"));
  fill.rotation.y = Math.PI / 2;
  fill.position.set(-2.2, 4.4, -0.6);
  g.add(fill);
  return g;
}

function miniFlat(accent: string) {
  const g = group(box(4, 6.6, 3.4, mat("#f1e6ee"), 0, 0, -0.6));
  const glass = mat("#a7c6d6", { rough: 0.15 });
  for (let y = 0.6; y < 6; y += 1.6) for (const x of [-1.1, 1.1]) g.add(box(0.9, 0.9, 0.06, glass, x, y, 1.12, false));
  g.add(box(4.1, 0.3, 3.5, mat(accent), 0, 6.6, -0.6));
  g.add(cone(0.2, 0.5, mat("#5c9670", { flat: true }), 1.4, 6.9, -1.2, 6));
  return g;
}

// ------------------------------------------------------------------ celebration

export function confetti() {
  const g = group();
  const colors = [BRAND.magenta, "#f4d06f", "#ffffff", "#2c4a66", "#e58aa9"];
  for (let i = 0; i < 90; i++) {
    const piece = box(0.22, 0.03, 0.12, mat(colors[i % colors.length], { rough: 0.6 }), 0, 0, 0, false);
    piece.position.set((Math.random() - 0.5) * 22, 9 + Math.random() * 14, (Math.random() - 0.5) * 18);
    piece.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    piece.userData.spin = [Math.random() * 4 - 2, Math.random() * 4 - 2];
    piece.userData.fall = 2.2 + Math.random() * 2.4;
    g.add(piece);
  }
  return g;
}
