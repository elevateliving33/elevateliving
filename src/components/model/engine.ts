/**
 * The interactive property model: a three.js scene that rebuilds the parts
 * that change as the landlord answers, animates between states, drops the
 * walls facing the camera to show the interior, and lets people drag to
 * look around. Loaded lazily on the client only.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  building,
  confetti,
  extras,
  footprint,
  interior,
  plinth,
  portfolio,
  ROOM_COLORS,
  yard,
  type BuildingParts,
  type InteriorParts,
} from "./builders";
import { floorTexture } from "./kit";
import type { ModelState } from "./state";

const FOV = 30;
const EXTERIOR_PHI = 1.02;
const INTERIOR_PHI = 0.82;
const DEFAULT_THETA = 0.62;
/** Close-up on the home: how much of its bounding sphere fills the frame, and where the camera aims. */
const HOME_FIT = 1.28;
const HOME_TARGET_Y = 0.5;
const HOME_TARGET_Z = 0.05;

const easeOutBack = (t: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInCubic = (t: number) => t * t * t;

interface ScaleTween {
  obj: THREE.Object3D;
  /** The object's natural scale (boxes use scale for their size). */
  base: THREE.Vector3;
  from: number;
  to: number;
  start: number;
  duration: number;
  ease: (t: number) => number;
  done?: () => void;
}

function addLights(scene: THREE.Scene, shadowSize: number) {
  scene.add(new THREE.HemisphereLight("#ffffff", "#d8c4cf", 1.35));
  const sun = new THREE.DirectionalLight("#fff4ea", 2.3);
  sun.position.set(14, 24, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const cam = sun.shadow.camera;
  cam.left = -24;
  cam.right = 24;
  cam.top = 24;
  cam.bottom = -24;
  cam.near = 1;
  cam.far = 80;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#dfe8ff", 0.45);
  fill.position.set(-12, 10, -8);
  scene.add(fill);
}

function makeRenderer(canvas?: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, canvas, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

function environment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  return env;
}

/** Natural scale of every animated object, so tweens never distort boxes. */
const baseScales = new WeakMap<THREE.Object3D, THREE.Vector3>();
function baseScale(obj: THREE.Object3D) {
  let base = baseScales.get(obj);
  if (!base) {
    base = obj.scale.clone();
    baseScales.set(obj, base);
  }
  return base;
}

function buildingKey(s: ModelState) {
  const { W, D } = footprint(s);
  return `${s.type}|${W}|${D}`;
}

function windowGlow(s: ModelState) {
  if (s.celebrate) return 1.1;
  if (s.use === "lived-in" || s.use === "airbnb") return 0.9;
  if (s.use === "vacant" || s.use === "refurb") return 0;
  return 0.18;
}

export interface EngineOptions {
  reducedMotion: boolean;
  /** Start in showcase mode (see setShowcase). */
  showcase?: boolean;
}

/** Showcase turntable speed, in radians per second (a full turn takes about 35 s). */
const SHOWCASE_SPIN = 0.18;

export class PropertyEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400);
  private controls: OrbitControls;
  private timer = new THREE.Timer();
  private frame = 0;
  private visible = true;
  private disposed = false;
  private tweens: ScaleTween[] = [];
  private state: ModelState;
  private opts: EngineOptions;
  private observer: ResizeObserver;
  private io: IntersectionObserver;

  private parts: BuildingParts | null = null;
  private inside: InteriorParts | null = null;
  private yardObj: THREE.Object3D | null = null;
  private extrasObj: THREE.Object3D | null = null;
  private portfolioObj: THREE.Object3D | null = null;
  private confettiObj: THREE.Object3D | null = null;
  private keys = { building: "", interior: "", yard: "", extras: "", portfolio: "" };

  private reveal = 0;
  private radius = 40;
  private target = new THREE.Vector3(0, 2, -1);
  private phiTransition = 0;
  private interacted = false;
  private swayApplied = 0;
  private expanded = false;
  /** Hero showcase: the whole plot, turning slowly on a transparent page. */
  private showcase = false;
  private dragging = false;
  /** Share of the canvas covered by overlays (title above, controls below). */
  private insets = { top: 0, bottom: 0 };
  private host: HTMLElement | null = null;
  private zoomFactor = 1;
  private idleFrames = 0;
  private wallTargetsDirty = true;
  private glowTarget = 0.18;
  private roomTarget: { wall: THREE.Color; accent: THREE.Color; floor: THREE.Color } | null = null;
  private onInteract?: () => void;

  constructor(container: HTMLElement, initial: ModelState, opts: EngineOptions, onInteract?: () => void) {
    this.state = initial;
    this.opts = opts;
    this.showcase = Boolean(opts.showcase);
    this.onInteract = onInteract;
    this.renderer = makeRenderer();
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.75 : 2));
    this.renderer.domElement.className = "block h-full w-full outline-none";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(this.renderer.domElement);

    this.scene.environment = environment(this.renderer);
    this.scene.environmentIntensity = 0.35;
    addLights(this.scene, coarse ? 1024 : 2048);
    this.scene.add(plinth());

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.rotateSpeed = 0.7;
    this.controls.minPolarAngle = 0.45;
    this.controls.maxPolarAngle = 1.32;
    // Horizontal drags spin the model; vertical swipes still scroll the page.
    this.renderer.domElement.style.touchAction = "pan-y";
    this.controls.addEventListener("start", () => {
      this.interacted = true;
      this.dragging = true;
      this.onInteract?.();
    });
    this.controls.addEventListener("end", () => {
      this.dragging = false;
    });
    this.controls.addEventListener("change", () => {
      this.idleFrames = 0;
      this.wallTargetsDirty = true;
    });

    const offset = new THREE.Vector3().setFromSphericalCoords(this.radius, EXTERIOR_PHI, DEFAULT_THETA);
    this.camera.position.copy(this.target).add(offset);
    this.controls.target.copy(this.target);

    // Resize to whichever container holds the canvas now (it moves for "Enlarge").
    this.observer = new ResizeObserver(() => {
      const holder = this.renderer.domElement.parentElement;
      if (holder) this.resize(holder);
    });
    this.observer.observe(container);
    this.io = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.kick();
    });
    this.io.observe(container);
    document.addEventListener("visibilitychange", this.kick);
    this.resize(container);

    this.apply(initial, true);
    this.radius = this.radiusFor(initial) * 1.25;
    this.loop();
  }

  // ------------------------------------------------------------ public API

  setState(next: ModelState) {
    this.apply(next, false);
    this.kick();
  }

  /** Move the canvas into another container (used by "Enlarge model"). */
  attach(container: HTMLElement) {
    if (this.renderer.domElement.parentElement === container) return;
    container.appendChild(this.renderer.domElement);
    this.observer.disconnect();
    this.observer.observe(container);
    this.io.disconnect();
    this.io.observe(container);
    this.resize(container);
  }

  /**
   * Frame the model in the space left between overlays: `top` and `bottom`
   * are the fractions of the canvas height they cover.
   */
  setInsets(top: number, bottom: number) {
    const next = { top: THREE.MathUtils.clamp(top, 0, 0.45), bottom: THREE.MathUtils.clamp(bottom, 0, 0.3) };
    if (Math.abs(next.top - this.insets.top) < 0.005 && Math.abs(next.bottom - this.insets.bottom) < 0.005) return;
    this.insets = next;
    if (this.host) this.resize(this.host);
  }

  setExpanded(expanded: boolean) {
    this.expanded = expanded;
    if (this.host) this.resize(this.host);
    this.controls.enableZoom = false;
    this.renderer.domElement.style.touchAction = expanded ? "none" : "pan-y";
    this.zoomFactor = 1;
    if (expanded) {
      this.renderer.domElement.addEventListener("wheel", this.onWheel, { passive: false });
    } else {
      this.renderer.domElement.removeEventListener("wheel", this.onWheel);
    }
    this.kick();
  }

  /**
   * Showcase (the hero, before the form opens): frame the whole plot with no
   * overlays and turn it slowly. Leaving it eases the camera back to the
   * current step's framing, so the model appears to move into place.
   */
  setShowcase(on: boolean) {
    if (this.showcase === on) return;
    this.showcase = on;
    // Pick the idle sway up from where it is now, so the turn doesn't jump.
    if (!on) this.swayApplied = Math.sin(this.timer.getElapsed() * 0.32) * 0.24;
    if (this.host) this.resize(this.host);
    this.kick();
  }

  /** Spin the model (keyboard buttons). */
  rotateBy(radians: number) {
    this.interacted = true;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const s = new THREE.Spherical().setFromVector3(offset);
    s.theta += radians;
    this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(s));
    this.wallTargetsDirty = true;
    this.kick();
  }

  resetView() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const s = new THREE.Spherical().setFromVector3(offset);
    s.theta = DEFAULT_THETA;
    s.phi = this.state.focus === "interior" ? INTERIOR_PHI : EXTERIOR_PHI;
    this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(s));
    this.zoomFactor = 1;
    this.wallTargetsDirty = true;
    this.kick();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.io.disconnect();
    document.removeEventListener("visibilitychange", this.kick);
    this.renderer.domElement.removeEventListener("wheel", this.onWheel);
    this.controls.dispose();
    for (const p of [this.parts?.owned, this.inside?.owned]) {
      p?.forEach((m) => m.dispose());
    }
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  // ------------------------------------------------------------ state → scene

  private apply(next: ModelState, first: boolean) {
    const prev = this.state;
    this.state = next;
    const now = performance.now();
    const motion = !this.opts.reducedMotion;

    const bKey = buildingKey(next);
    const buildingChanged = bKey !== this.keys.building;
    if (buildingChanged) {
      const old = this.parts;
      if (old) {
        this.popOut(old.root, () => {
          old.owned.forEach((m) => m.dispose());
        });
      }
      this.parts = building(next);
      this.scene.add(this.parts.root);
      this.keys.building = bKey;
      this.keys.interior = "";
      this.keys.yard = "";
      this.keys.extras = "";
      this.roomTarget = null;
      if (motion) this.popIn(this.parts.root, now, 0, 560);
      this.wallTargetsDirty = true;
    }
    const parts = this.parts!;

    // Interior.
    const iKey = `${bKey}|${next.finish}|${next.furnishing}|${next.plan}|${next.bedrooms === 0}`;
    if (iKey !== this.keys.interior) {
      const old = this.inside;
      if (old) {
        this.popOut(old.group, () => old.owned.forEach((m) => m.dispose()));
        for (const d of old.decor) this.popOut(d.obj);
      }
      this.inside = interior(next, parts);
      parts.root.add(this.inside.group);
      for (const d of this.inside.decor) parts.walls[d.wall].add(d.obj);
      this.keys.interior = iKey;
      if (motion && !first) {
        this.staggerIn(this.inside.group, now);
        this.inside.decor.forEach((d, i) => this.popIn(d.obj, now, 120 + i * 40, 420));
      }
    }

    // Room colours fade between finishes.
    if (buildingChanged || prev.finish !== next.finish) {
      const room = ROOM_COLORS[next.finish] ?? ROOM_COLORS[2];
      this.roomTarget = {
        wall: new THREE.Color(room.wall),
        accent: new THREE.Color(room.accent),
        floor: new THREE.Color(room.floor),
      };
      const tex = room.texture ? floorTexture(room.texture) : null;
      const map = parts.floorMat.map;
      if (tex && (!map || map.source !== tex.source)) {
        map?.dispose();
        const clone = tex.clone();
        clone.repeat.set(parts.W / (room.texture === "herringbone" ? 2.5 : 4), parts.D / (room.texture === "herringbone" ? 2.5 : 4));
        clone.needsUpdate = true;
        parts.floorMat.map = clone;
        parts.floorMat.needsUpdate = true;
      } else if (!tex && map) {
        map.dispose();
        parts.floorMat.map = null;
        parts.floorMat.needsUpdate = true;
      }
      if (!motion || first) this.snapRoom();
    }

    // Yard & parking.
    const yKey = `${bKey}|${next.parking}`;
    if (yKey !== this.keys.yard) {
      if (this.yardObj) this.popOut(this.yardObj);
      this.yardObj = yard(next, parts);
      this.scene.add(this.yardObj);
      this.keys.yard = yKey;
      if (motion) this.staggerIn(this.yardObj, now, first ? 300 : 0);
    }

    const eKey = `${bKey}|${next.use}`;
    if (eKey !== this.keys.extras) {
      if (this.extrasObj) this.popOut(this.extrasObj);
      this.extrasObj = extras(next, parts);
      this.scene.add(this.extrasObj);
      this.keys.extras = eKey;
      if (motion) this.staggerIn(this.extrasObj, now);
    }

    const pKey = String(next.portfolio);
    if (pKey !== this.keys.portfolio) {
      if (this.portfolioObj) this.popOut(this.portfolioObj);
      this.portfolioObj = portfolio(next.portfolio);
      this.scene.add(this.portfolioObj);
      this.keys.portfolio = pKey;
      if (motion) this.staggerIn(this.portfolioObj, now, 0, 160);
    }

    if (next.celebrate && !prev.celebrate && motion) {
      if (this.confettiObj) this.scene.remove(this.confettiObj);
      this.confettiObj = confetti();
      this.confettiObj.userData.born = now;
      this.scene.add(this.confettiObj);
    }

    this.glowTarget = windowGlow(next);
    if (!motion || first) {
      for (const m of parts.windowMats) m.emissiveIntensity = this.glowTarget;
    }

    if (prev.focus !== next.focus || first) {
      this.phiTransition = 1.4;
      this.wallTargetsDirty = true;
    }
    if (!motion) {
      this.reveal = next.focus === "interior" ? 1 : 0;
    }
  }

  private snapRoom() {
    if (!this.parts || !this.roomTarget) return;
    this.parts.wallMat.color.copy(this.roomTarget.wall);
    this.parts.accentMat.color.copy(this.roomTarget.accent);
    this.parts.floorMat.color.copy(this.roomTarget.floor);
  }

  // ------------------------------------------------------------ animation

  private popIn(obj: THREE.Object3D, now: number, delay = 0, duration = 460) {
    const base = baseScale(obj);
    obj.scale.copy(base).multiplyScalar(0.001);
    this.tweens.push({ obj, base, from: 0.001, to: 1, start: now + delay, duration, ease: easeOutBack });
  }

  private staggerIn(group: THREE.Object3D, now: number, baseDelay = 0, step = 28) {
    group.children.forEach((child, i) => this.popIn(child, now, baseDelay + Math.min(i * step, 700), 440));
  }

  private popOut(obj: THREE.Object3D, done?: () => void) {
    const remove = () => {
      obj.removeFromParent();
      done?.();
    };
    if (this.opts.reducedMotion) {
      remove();
      return;
    }
    const base = baseScale(obj);
    const current = base.x ? obj.scale.x / base.x : 1;
    this.tweens = this.tweens.filter((t) => t.obj !== obj);
    this.tweens.push({ obj, base, from: current, to: 0.001, start: performance.now(), duration: 220, ease: easeInCubic, done: remove });
  }

  private kick = () => {
    this.idleFrames = 0;
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.zoomFactor = THREE.MathUtils.clamp(this.zoomFactor * Math.exp(e.deltaY * 0.0012), 0.45, 1.6);
    this.kick();
  };

  private activeInsets() {
    return this.expanded || this.showcase ? { top: 0, bottom: 0 } : this.insets;
  }

  /** Whole-plot framing: the enlarged view and the hero showcase. */
  private get wide() {
    return this.expanded || this.showcase;
  }

  private radiusFor(s: ModelState) {
    const aspect = this.camera.aspect || 1;
    const fullV = THREE.MathUtils.degToRad(FOV);
    const hFov = 2 * Math.atan(Math.tan(fullV / 2) * aspect);
    // Only the band between the overlays is available for the model.
    const { top, bottom } = this.activeInsets();
    const vFov = 2 * Math.atan(Math.tan(fullV / 2) * Math.max(0.5, 1 - top - bottom));
    const fit = Math.min(vFov, hFov) / 2;
    const p = this.parts;
    let r: number;
    let k = 0.9;
    if (s.focus === "interior" && p) {
      r = Math.hypot(p.W, p.D) / 2 + 0.6;
      k = 1.06;
    } else if (s.portfolio >= 1) {
      r = s.portfolio >= 2 ? 24 : 21;
    } else if (this.showcase) {
      // Turntable: the plot's full diagonal (24 x 20 plinth), so no corner is clipped as it turns.
      r = 16.2;
      k = 1;
    } else if (this.expanded || !p) {
      // Enlarged: the whole plot, with a little room around it.
      r = 14.2;
      k = 1;
    } else if (s.focus === "site") {
      // The home and the front of the plot, where the parking is.
      r = 10.5;
    } else {
      // The home itself fills the frame; the plot runs off into the vignette.
      r = Math.hypot(p.W, p.D, p.height) / 2;
      k = HOME_FIT;
    }
    return (r / Math.sin(fit)) * k;
  }

  private targetFor(s: ModelState) {
    const p = this.parts;
    if (s.focus === "interior" && p) {
      return new THREE.Vector3(p.cx, 0.9, p.cz + 0.3);
    }
    if (this.showcase && s.portfolio === 0) {
      // Turn about the middle of the plot, so it spins in place.
      return new THREE.Vector3(0, s.type === "apartment" ? 2.2 : 1.2, 0);
    }
    if (s.focus === "exterior" && s.portfolio === 0 && !this.wide && p) {
      return new THREE.Vector3(p.cx, p.height * HOME_TARGET_Y, p.cz + p.D * HOME_TARGET_Z);
    }
    if (s.focus === "site" && s.portfolio === 0 && !this.wide) {
      return new THREE.Vector3(0, s.type === "apartment" ? 2.2 : 1.3, 0.4);
    }
    return new THREE.Vector3(0, s.type === "apartment" ? 2.8 : 1.8, s.portfolio >= 2 ? -3.4 : -1);
  }

  private resize(container: HTMLElement) {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    this.host = container;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Centre the model in the band between the overlays.
    const { top, bottom } = this.activeInsets();
    const shift = ((top - bottom) / 2) * h;
    if (Math.abs(shift) > 0.5) this.camera.setViewOffset(w, h, 0, -shift, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.kick();
    // Resizing clears the canvas, and this runs after the frame's render (from
    // the ResizeObserver): draw now, or a resizing panel would flash empty.
    if (this.parts) this.renderer.render(this.scene, this.camera);
  }

  private loop = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.loop);
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.visible || document.hidden) return;
    const now = performance.now();
    const t = this.timer.getElapsed();
    const motion = !this.opts.reducedMotion;
    let active = this.tweens.length > 0;

    // Scale tweens.
    if (this.tweens.length) {
      const remaining: ScaleTween[] = [];
      for (const tw of this.tweens) {
        const p = (now - tw.start) / tw.duration;
        if (p < 0) {
          remaining.push(tw);
          continue;
        }
        const k = Math.min(1, p);
        tw.obj.scale.copy(tw.base).multiplyScalar(Math.max(0.001, tw.from + (tw.to - tw.from) * tw.ease(k)));
        if (k < 1) remaining.push(tw);
        else tw.done?.();
      }
      this.tweens = remaining;
    }

    const parts = this.parts;
    const s = this.state;
    const k = 1 - Math.exp(-dt * 4.5);

    // Reveal (roof lift + upper fade) for interior views.
    const revealTarget = s.focus === "interior" ? 1 : 0;
    if (Math.abs(this.reveal - revealTarget) > 0.001) {
      this.reveal += (revealTarget - this.reveal) * (motion ? Math.min(1, dt * 3.2) : 1);
      if (Math.abs(this.reveal - revealTarget) < 0.002) this.reveal = revealTarget;
      active = true;
    }
    if (parts) {
      const r = this.reveal;
      parts.upper.position.y = r * r * 7;
      parts.upper.visible = r < 0.985;
      for (const m of parts.upperMats) m.opacity = 1 - r;

      // Walls facing the camera drop for interior views.
      const view = this.camera.position.clone().sub(this.controls.target).setY(0).normalize();
      for (const wall of Object.values(parts.walls)) {
        const normal = wall.userData.normal as THREE.Vector3;
        const facing = normal.dot(view) > 0.18;
        const goal = facing ? 1 - r * 0.86 : 1;
        const cur = wall.scale.y;
        if (Math.abs(cur - goal) > 0.002) {
          wall.scale.y = cur + (goal - cur) * (motion ? Math.min(1, dt * 7) : 1);
          active = true;
        }
      }

      // Window glow + room colours.
      for (const m of parts.windowMats) {
        if (Math.abs(m.emissiveIntensity - this.glowTarget) > 0.005) {
          m.emissiveIntensity += (this.glowTarget - m.emissiveIntensity) * Math.min(1, dt * 3);
          active = true;
        }
      }
      if (this.roomTarget) {
        parts.wallMat.color.lerp(this.roomTarget.wall, Math.min(1, dt * 4));
        parts.accentMat.color.lerp(this.roomTarget.accent, Math.min(1, dt * 4));
        parts.floorMat.color.lerp(this.roomTarget.floor, Math.min(1, dt * 4));
        const c = parts.floorMat.color;
        const g = this.roomTarget.floor;
        if (Math.abs(c.r - g.r) + Math.abs(c.g - g.g) + Math.abs(c.b - g.b) < 0.003) {
          this.snapRoom();
          this.roomTarget = null;
        }
        active = true;
      }
    }

    // Ghost furniture breathes.
    if (this.inside?.ghost && motion) {
      this.inside.ghost.opacity = 0.3 + 0.14 * Math.sin(t * 2.6);
      active = true;
    }

    // Portfolio satellites float gently.
    if (this.portfolioObj && motion && this.portfolioObj.children.length) {
      for (const sat of this.portfolioObj.children) {
        const f = sat.userData.float as { baseY: number; phase: number } | undefined;
        if (f) sat.position.y = f.baseY + Math.sin(t * 0.9 + f.phase) * 0.18;
      }
      active = true;
    }

    // Confetti.
    if (this.confettiObj) {
      const age = (now - (this.confettiObj.userData.born as number)) / 1000;
      for (const piece of this.confettiObj.children) {
        piece.position.y -= (piece.userData.fall as number) * dt;
        const [a, b] = piece.userData.spin as [number, number];
        piece.rotation.x += a * dt;
        piece.rotation.z += b * dt;
        if (piece.position.y < 0.1) piece.position.y = 0.1;
      }
      if (age > 7) {
        this.scene.remove(this.confettiObj);
        this.confettiObj = null;
      }
      active = true;
    }

    // Camera: ease radius/target toward the current focus; keep user rotation.
    const radiusGoal = this.radiusFor(s) * (this.expanded ? this.zoomFactor * 1.02 : 1);
    const targetGoal = this.targetFor(s);
    const offset = this.camera.position.clone().sub(this.controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    if (Math.abs(sph.radius - radiusGoal) > 0.01) {
      sph.radius += (radiusGoal - sph.radius) * (motion ? k : 1);
      active = true;
    }
    if (this.phiTransition > 0) {
      const phiGoal = s.focus === "interior" ? INTERIOR_PHI : EXTERIOR_PHI;
      sph.phi += (phiGoal - sph.phi) * (motion ? k : 1);
      this.phiTransition -= dt;
      active = true;
    }
    if (this.showcase && motion) {
      // Turntable; pauses while someone drags it.
      if (!this.dragging) sph.theta += dt * SHOWCASE_SPIN;
      this.wallTargetsDirty = true;
      active = true;
    } else if (!this.interacted && motion) {
      const sway = Math.sin(t * 0.32) * 0.24;
      sph.theta += sway - this.swayApplied;
      this.swayApplied = sway;
      this.wallTargetsDirty = true;
      active = true;
    }
    if (this.controls.target.distanceTo(targetGoal) > 0.005) {
      this.controls.target.lerp(targetGoal, motion ? k : 1);
      active = true;
    }
    this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(sph));
    this.controls.update(dt);

    if (active || this.wallTargetsDirty) this.idleFrames = 0;
    this.wallTargetsDirty = false;
    if (this.idleFrames++ > 3) return;
    this.renderer.render(this.scene, this.camera);
  };
}

// -------------------------------------------------------------------- thumbnails

export type ThumbSpec =
  | { kind: "room"; finish: number; furnishing: ModelState["furnishing"]; plan: ModelState["plan"]; hd?: boolean }
  | { kind: "parking"; parking: ModelState["parking"] }
  | { kind: "type"; type: ModelState["type"] };

export function thumbKey(spec: ThumbSpec) {
  return JSON.stringify(spec);
}

class ThumbRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1.5, 0.5, 300);
  private stage = new THREE.Group();
  private base = plinth();
  private cache = new Map<string, Promise<string>>();
  private queue: Promise<unknown> = Promise.resolve();
  private width = 480;
  private height = 320;

  constructor() {
    const canvas = document.createElement("canvas");
    this.renderer = makeRenderer(canvas);
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(this.width, this.height, false);
    this.scene.environment = environment(this.renderer);
    this.scene.environmentIntensity = 0.35;
    addLights(this.scene, 1024);
    this.scene.add(this.stage);
  }

  get(spec: ThumbSpec): Promise<string> {
    const key = thumbKey(spec);
    let p = this.cache.get(key);
    if (!p) {
      p = this.queue.then(() => new Promise<string>((resolve) => setTimeout(() => resolve(this.draw(spec)), 0)));
      this.queue = p.catch(() => undefined);
      this.cache.set(key, p);
    }
    return p;
  }

  private draw(spec: ThumbSpec): string {
    this.stage.clear();
    // Large renders (e.g. the before/after slider) are drawn at twice the size.
    const scale = spec.kind === "room" && spec.hd ? 2 : 1;
    this.renderer.setSize(this.width * scale, this.height * scale, false);
    const owned: Set<THREE.Material>[] = [];
    let target: THREE.Vector3;
    let radius: number;
    let theta = DEFAULT_THETA;
    let phi = 1.0;

    if (spec.kind === "room") {
      const state: ModelState = {
        type: "other",
        bedrooms: 1,
        finish: spec.finish,
        parking: "unset",
        portfolio: 0,
        use: "",
        furnishing: spec.furnishing,
        plan: spec.plan,
        focus: "interior",
        celebrate: false,
      };
      const parts = building(state);
      parts.upper.visible = false;
      parts.walls.front.scale.y = 0.14;
      parts.walls.right.scale.y = 0.14;
      const room = ROOM_COLORS[spec.finish] ?? ROOM_COLORS[2];
      parts.wallMat.color.set(room.wall);
      parts.accentMat.color.set(room.accent);
      parts.floorMat.color.set(room.floor);
      if (room.texture) {
        const tex = floorTexture(room.texture).clone();
        tex.repeat.set(parts.W / (room.texture === "herringbone" ? 2.5 : 4), parts.D / (room.texture === "herringbone" ? 2.5 : 4));
        tex.needsUpdate = true;
        parts.floorMat.map = tex;
      } else {
        parts.floorMat.map = null;
      }
      const inside = interior(state, parts);
      parts.root.add(inside.group);
      for (const d of inside.decor) parts.walls[d.wall].add(d.obj);
      for (const m of parts.windowMats) m.emissiveIntensity = 0.2;
      this.stage.add(parts.root);
      owned.push(parts.owned, inside.owned);
      target = new THREE.Vector3(parts.cx, 0.6, parts.cz + 0.2);
      radius = 21;
      phi = 0.86;
    } else if (spec.kind === "parking") {
      const state: ModelState = {
        type: "house",
        bedrooms: 2,
        finish: 2,
        parking: spec.parking,
        portfolio: 0,
        use: "",
        furnishing: "full",
        plan: "",
        focus: "exterior",
        celebrate: false,
      };
      const parts = building(state);
      this.stage.add(parts.root, yard(state, parts), this.base);
      owned.push(parts.owned);
      target = new THREE.Vector3(0.5, 0.5, 3.2);
      radius = 50;
      phi = 0.92;
      theta = 0.5;
    } else {
      const state: ModelState = {
        type: spec.type,
        bedrooms: 2,
        finish: 2,
        parking: "unset",
        portfolio: 0,
        use: "",
        furnishing: "full",
        plan: "",
        focus: "exterior",
        celebrate: false,
      };
      const parts = building(state);
      for (const m of parts.windowMats) m.emissiveIntensity = 0.3;
      this.stage.add(parts.root);
      owned.push(parts.owned);
      target = new THREE.Vector3(0, spec.type === "apartment" ? 4.5 : 2.6, -3.2);
      // Pulled back so the building stays whole when the tile crops the render to a wide strip.
      radius = spec.type === "apartment" ? 58 : 46;
    }

    this.camera.position.copy(target).add(new THREE.Vector3().setFromSphericalCoords(radius, phi, theta));
    this.camera.lookAt(target);
    this.renderer.render(this.scene, this.camera);
    const url = this.renderer.domElement.toDataURL("image/png");
    for (const set of owned) set.forEach((m) => m.dispose());
    this.stage.clear();
    return url;
  }
}

let thumbs: ThumbRenderer | null = null;

export function renderThumbnail(spec: ThumbSpec): Promise<string> {
  thumbs ??= new ThumbRenderer();
  return thumbs.get(spec);
}

export function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
