"use client";

import { RotateCw } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Dial, millimetres } from "./dial";
import {
  CURL_FLOATS,
  type Curl,
  curlMesh,
  type Mat,
  mul,
  rotate,
  STRIDE,
  translate,
} from "./geometry";
import { MOUTH } from "./plane-parts";
import { BOARD, CELLS, createScene, type Layout, type Loose, type Scene } from "./scene";
import s from "./wood-plane.module.css";

const CM = 8; // one unit in the scene is eight centimetres
/** The wood opens up as it curls, so the roll shows more than the way the plane has gone. */
const OPEN = 1.5;
const MAX_PILE = 7;
const FALL = 0.95;

type V3 = [number, number, number];
type Shaving = Loose & {
  curl: Curl;
  /** seconds since it left the plane, or -1 while it is still being cut */
  age: number;
  pos: V3;
  start: V3;
  end: V3;
  turn: V3;
  radius: number;
  leaving: boolean;
};

// Where shavings come to rest (x as a share of the plane's way) and how they lie. Fixed, not random.
const SPOTS: { x: number; z: number; turn: V3 }[] = [
  { x: 0.42, z: 1.45, turn: [0.1, 0.5, -1.2] },
  { x: 0.02, z: 1.55, turn: [-0.15, -0.6, -2.4] },
  { x: 0.8, z: 1.7, turn: [0.2, 1.15, -0.6] },
  { x: 0.24, z: 1.95, turn: [0.12, -1.0, -3.4] },
  { x: 0.6, z: 1.9, turn: [-0.2, 0.15, -2.0] },
  { x: -0.2, z: 1.4, turn: [0.15, 0.9, -1.0] },
  { x: 0.98, z: 1.45, turn: [0.1, -0.4, -2.8] },
];

const centre = (m: Float32Array, n: number): V3 => {
  let [x, y, z] = [0, 0, 0];
  for (let i = 0; i < n; i += STRIDE * 6) {
    x += m[i];
    y += m[i + 1];
    z += m[i + 2];
  }
  const k = n / (STRIDE * 6);
  return [x / k, y / k, z / k];
};

const ease = (t: number) => 1 - (1 - t) ** 3;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function layoutFor(w: number, h: number): Layout {
  if (w >= 900) {
    const scale = Math.min(w * 0.114, h * 0.2);
    return { w, h, scale, cx: w * 0.55, cy: h * 0.69, yaw: 0.38, pitch: 0.32 };
  }
  const phone = w < 640;
  const scale = phone ? clamp(w * 0.19, 66, 104) : w * 0.142;
  return {
    w,
    h,
    scale,
    cx: w * 0.5,
    cy: h * (phone ? 0.62 : 0.74),
    yaw: phone ? 0.6 : 0.5,
    pitch: 0.4,
  };
}

class Workshop {
  x = 0;
  v = 0;
  target = 0;
  min = -2;
  max = 2;
  lift = 0;
  thick = 0.3;
  sway = 0;
  swayV = 0;
  face = 1;
  turning = -1;
  back = 0;
  cut: Shaving | null = null;
  pile: Shaving[] = [];
  spot = 0;
  dragging = false;
  masks = [new Uint8Array(CELLS), new Uint8Array(CELLS)];
  stroke = new Uint8Array(CELLS);
  raf = 0;
  last = 0;
  visible = true;
  glide: { from: number; to: number; at: number } | null = null;

  constructor(
    readonly scene: Scene,
    readonly calm: boolean,
    readonly report: (x: number, length: number) => void,
  ) {}

  get blade() {
    return this.x + MOUTH;
  }

  row() {
    return this.face > 0 ? 0 : 1;
  }

  cells(a: number, b: number) {
    const f = (x: number) => ((x - BOARD.x0) / (BOARD.x1 - BOARD.x0)) * CELLS;
    return [clamp(Math.floor(f(a)), 0, CELLS), clamp(Math.floor(f(b)), 0, CELLS)];
  }

  smooth(a: number, b: number) {
    const [i0, i1] = this.cells(a, b);
    const m = this.masks[this.row()];
    for (let i = i0; i < i1; i++) {
      if (this.stroke[i]) continue;
      this.stroke[i] = 1;
      m[i] += (255 - m[i]) * 0.8;
    }
    this.scene.mask(this.row(), m);
  }

  shaving(length: number, from: number): Shaving {
    return {
      mesh: new Float32Array(CURL_FLOATS),
      floats: 0,
      version: 0,
      model: translate(0, 0, 0),
      thick: this.thick,
      fade: 1,
      curl: { length, thick: this.thick, held: 1, sway: 0, from, face: this.face },
      age: -1,
      pos: [0, 0, 0],
      start: [0, 0, 0],
      end: [0, 0, 0],
      turn: [0, 0, 0],
      radius: 0,
      leaving: false,
    };
  }

  /** The curl looks at the camera through its own rotation, so its layers are sorted correctly. */
  build(sh: Shaving) {
    const w = this.scene.view();
    const m = sh.model;
    const view = [0, 1, 2].map(
      (c) => m[c * 4] * w[0] + m[c * 4 + 1] * w[1] + m[c * 4 + 2] * w[2],
    ) as V3;
    sh.floats = curlMesh(sh.curl, view, sh.mesh);
    sh.version++;
  }

  release(now = false) {
    const sh = this.cut;
    this.cut = null;
    this.stroke.fill(0);
    if (!sh || sh.curl.length < 0.4) return;
    const spot = SPOTS[this.spot++ % SPOTS.length];
    const c = centre(sh.mesh, sh.floats);
    sh.start = [sh.model[12] + c[0], sh.model[13] + c[1], c[2]];
    sh.turn = spot.turn;
    this.settle(sh, this.min + spot.x * (this.max - this.min) + 0.2, spot.z);
    sh.age = now || this.calm ? FALL : 0;
    this.pile.push(sh);
    const extra = this.pile.filter((p) => !p.leaving).length - MAX_PILE;
    for (const p of this.pile.filter((q) => !q.leaving).slice(0, Math.max(0, extra)))
      p.leaving = true;
  }

  /** Finds the height at which the loose curl touches the floor, or the curls already there. */
  settle(sh: Shaving, x: number, z: number) {
    sh.curl.held = 0;
    sh.curl.sway = 0;
    this.build(sh);
    const c = centre(sh.mesh, sh.floats);
    const r = this.turnOf(sh, 1);
    let low = 9;
    let wide = 0;
    for (let i = 0; i < sh.floats; i += STRIDE) {
      const [a, b, d] = [sh.mesh[i] - c[0], sh.mesh[i + 1] - c[1], sh.mesh[i + 2] - c[2]];
      low = Math.min(low, r[1] * a + r[5] * b + r[9] * d);
      wide = Math.max(wide, Math.hypot(a, b));
    }
    sh.radius = wide;
    const floor = -BOARD.h - low;
    let y = floor;
    for (const p of this.pile) {
      const d = Math.hypot(p.end[0] - x, p.end[2] - z);
      const reach = (p.radius + wide) * 0.8;
      if (d < reach) y = Math.max(y, Math.min(floor + 0.42, p.end[1] + (1 - d / reach) * p.radius));
    }
    sh.end = [x, y, z];
  }

  turnOf(sh: Shaving, t: number): Mat {
    const [a, b, c] = sh.turn;
    return mul(rotate("y", b * t), mul(rotate("x", a * t), rotate("z", c * t)));
  }

  pose(sh: Shaving) {
    if (sh.age < 0) {
      sh.model = mul(
        translate(this.x + MOUTH + 0.115, this.lift + 0.04, 0),
        rotate("z", this.tilt()),
      );
      sh.curl.thick = this.thick;
      sh.thick = this.thick;
      sh.curl.sway = this.sway;
      this.build(sh);
      return;
    }
    const t = clamp(sh.age / FALL, 0, 1);
    const q = Math.min(1, t / 0.6);
    const e = ease(t);
    sh.curl.held = 1 - ease(q);
    const [sx, sy, sz] = sh.start;
    const [ex, ey, ez] = sh.end;
    let y = sy + (ey - sy) * q * q + 4 * 0.42 * q * (1 - q);
    if (t > 0.6) {
      const k = (t - 0.6) / 0.4;
      y = ey + 0.4 * k * (1 - k) * (1 - k);
      sh.curl.sway = -0.12 * Math.sin(k * Math.PI * 2) * (1 - k);
    }
    const r = this.turnOf(sh, e);
    sh.model = r;
    this.build(sh);
    const c = centre(sh.mesh, sh.floats);
    sh.model = mul(
      translate(sx + (ex - sx) * e, y, sz + (ez - sz) * Math.min(1, e * 1.06)),
      mul(r, translate(-c[0], -c[1], -c[2])),
    );
  }

  tilt() {
    return this.turning >= 0 ? 0 : this.lift * 0.5;
  }

  turnBoard() {
    if (this.turning >= 0) return;
    this.release();
    const next = this.face > 0 ? 1 : 0;
    this.masks[next].fill(0);
    this.scene.mask(next, this.masks[next]);
    this.turning = this.calm ? 0.999 : 0;
    this.wake();
  }

  step(dt: number) {
    if (this.glide) {
      this.glide.at = Math.min(1, this.glide.at + dt / 1.9);
      this.target = this.glide.from + (this.glide.to - this.glide.from) * inOut(this.glide.at);
      if (this.glide.at === 1) this.glide = null;
    }
    // Thick shavings push back: the plane follows the hand a little later.
    const w = this.cut ? 21 - 9 * this.thick : 26;
    const before = this.x;
    this.v += (w * w * (this.target - this.x) - 2 * w * this.v) * dt;
    this.x = clamp(this.x + this.v * dt, this.min, this.max);
    if (Math.abs(this.v) < 0.002 && Math.abs(this.target - this.x) < 0.0008) {
      this.v = 0;
      this.x = this.target;
    }
    const dx = this.x - before;

    if (this.turning >= 0) {
      this.turning += dt / 1.15;
      if (this.turning >= 1) {
        this.turning = -1;
        this.face = -this.face;
      }
    } else if (dx > 0) {
      this.back = 0;
      if (!this.cut) this.cut = this.shaving(0, this.blade - dx);
      this.cut.curl.length += dx * OPEN;
      this.smooth(this.blade - dx - 0.02, this.blade);
      if (this.x >= this.max - 0.004) this.release();
    } else if (dx < 0) {
      this.back -= dx;
      if (this.back > 0.1 && this.cut) this.release();
    }
    const up = dx < -0.0004 && this.back > 0.1 ? 0.05 : 0;
    this.lift += (up - this.lift) * Math.min(1, dt * 14);
    if (this.lift < 0.0005) this.lift = 0;

    const pull = clamp(-this.v * 0.05, -0.16, 0.16);
    this.swayV += ((pull - this.sway) * 190 - this.swayV * 9) * dt;
    this.sway += this.swayV * dt;
    if (Math.abs(this.swayV) < 0.002 && Math.abs(this.sway - pull) < 0.0006) {
      this.sway = pull;
      this.swayV = 0;
    }
    for (const p of this.pile) {
      if (p.age < FALL) p.age += dt;
      if (p.leaving) p.fade = Math.max(0, p.fade - dt * 1.6);
    }
    this.pile = this.pile.filter((p) => p.fade > 0);
  }

  busy() {
    return (
      !!this.glide ||
      this.v !== 0 ||
      this.x !== this.target ||
      this.lift > 0 ||
      this.swayV !== 0 ||
      this.turning >= 0 ||
      this.pile.some((p) => p.age < FALL || p.leaving)
    );
  }

  draw() {
    if (this.cut) this.pose(this.cut);
    for (const p of this.pile)
      if (p.age < FALL) this.pose(p);
      else if (p.floats === 0 || p.pos[1] !== p.end[1]) {
        this.pose(p);
        p.pos = p.end;
      }
    const w = this.scene.view();
    const depth = (p: Shaving) =>
      p.age < 0
        ? this.x * w[0] + 0.8 * w[1] + 0.2 * w[2]
        : p.end[0] * w[0] + p.end[1] * w[1] + p.end[2] * w[2];
    const curls = [...this.pile, ...(this.cut ? [this.cut] : [])]
      .filter((c) => c.floats > 0)
      .sort((a, b) => depth(a) - depth(b));
    const t = Math.max(0, this.turning);
    const hop = Math.sin(Math.PI * t);
    this.scene.render({
      planeX: this.x,
      planeLift: this.lift + hop ** 0.7 * 1.02,
      planeTilt: this.tilt() + hop * 0.06,
      boardTurn: (this.face > 0 ? 0 : Math.PI) + inOut(t) * Math.PI,
      boardLift: hop * 0.47,
      face: this.face,
      curls,
    });
    this.report(this.x, this.cut?.curl.length ?? 0);
  }

  frame = (now: number) => {
    this.raf = 0;
    let dt = Math.min(0.12, (now - this.last) / 1000);
    this.last = now;
    while (dt > 0) {
      this.step(Math.min(dt, 0.008));
      dt -= 0.008;
    }
    this.draw();
    if (this.busy() && this.visible) this.raf = requestAnimationFrame(this.frame);
  };

  wake() {
    if (this.raf || !this.visible) return;
    this.last = performance.now() - 8;
    this.raf = requestAnimationFrame(this.frame);
  }

  moveTo(x: number) {
    this.glide = null;
    this.target = clamp(x, this.min, this.max);
    if (this.calm) {
      // No easing: the plane is simply where you put it.
      const go = this.target - this.x;
      if (go > 0) {
        if (!this.cut) this.cut = this.shaving(0, this.blade);
        this.cut.curl.length += go * OPEN;
        this.x = this.target;
        this.smooth(this.blade - go - 0.02, this.blade);
        if (this.x >= this.max - 0.004) this.release();
      } else if (go < 0) {
        this.back -= go;
        if (this.back > 0.1) this.release();
        this.x = this.target;
      }
      if (go > 0) this.back = 0;
    }
    this.wake();
  }
}

export function Bench({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const shop = useRef<Workshop | null>(null);
  const grab = useRef(0);
  const [thick, setThick] = useState(0.3);
  const [cm, setCm] = useState(0);
  const [along, setAlong] = useState(0);
  const [status, setStatus] = useState("");
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const [box, cv, handle] = [stage.current, canvas.current, grip.current];
    if (!box || !cv || !handle) return;
    const rgb = getComputedStyle(box).backgroundColor.match(/[\d.]+/g) ?? ["20", "40", "30"];
    const bg = rgb.slice(0, 3).map((c) => (Number(c) / 255) ** 2.2) as V3;
    let scene: Scene | null = null;
    try {
      scene = createScene(cv, bg);
    } catch (e) {
      console.warn("The plane needs WebGL 2:", e);
    }
    if (!scene) {
      setFlat(true);
      return;
    }
    const stageScene = scene;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = new Workshop(stageScene, calm, (x, length) => {
      setCm(Math.round((length / OPEN) * CM));
      setAlong(Math.round(((x - w.min) / (w.max - w.min)) * 100));
      // Keep the grab area exactly over the plane.
      const pts = [
        [-1.7, 0],
        [1.7, 0],
        [-1.7, 1.4],
        [1.7, 1],
      ].flatMap(([a, b]) => [
        stageScene.project(x + a, b, 0.46),
        stageScene.project(x + a, b, -0.46),
      ]);
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const [l, t] = [Math.min(...xs), Math.min(...ys)];
      handle.style.transform = `translate(${l}px, ${t}px)`;
      handle.style.width = `${Math.max(...xs) - l}px`;
      handle.style.height = `${Math.max(...ys) - t}px`;
    });
    shop.current = w;

    let ready = false;
    const measure = () => {
      const { clientWidth: bw, clientHeight: bh } = box;
      stageScene.resize(layoutFor(bw, bh), Math.min(2, devicePixelRatio || 1));
      const pad = bw >= 900 ? 24 : 6;
      let lo = -3.3;
      while (lo < 0 && stageScene.project(lo - 1.66, 0.3, 0.46)[0] < pad) lo += 0.02;
      // Never drive the handle into the words above it.
      const top = box.getBoundingClientRect();
      const words = [...box.querySelectorAll("[data-words]")].map((n) => n.getBoundingClientRect());
      const hits = (x: number) => {
        const [hx, hy] = stageScene.project(x - 1.3, 1.42, 0);
        return words.some((r) => hx < r.right - top.left + 14 && hy < r.bottom - top.top + 14);
      };
      while (lo < 0 && hits(lo)) lo += 0.02;
      let hi = 2.1;
      while (hi > 0.2 && stageScene.project(hi + 1.68, 0.2, -0.46)[0] > bw - pad) hi -= 0.02;
      w.min = lo;
      w.max = hi;
      if (!ready) {
        ready = true;
        const span = hi - lo;
        // Someone has been at work already: half a pass done, two shavings on the floor.
        w.masks[0].fill(210, 0, w.cells(0, lo + MOUTH + 0.02)[1]);
        w.x = lo + span * 0.2;
        for (const k of [0.95, 0.7]) {
          w.cut = w.shaving(span * k * OPEN, lo + MOUTH);
          w.thick = k > 0.8 ? 0.2 : 0.42;
          w.pose(w.cut);
          w.release(true);
        }
        w.thick = 0.3;
        w.x = lo + span * 0.34;
        w.cut = w.shaving((span * 0.34 + 0.5) * OPEN, lo + MOUTH - 0.5);
        w.smooth(BOARD.x0, w.blade);
        const to = lo + span * 0.72;
        w.target = w.x;
        if (calm) w.moveTo(to);
        else w.glide = { from: w.x, to, at: 0 };
      }
      w.x = clamp(w.x, lo, hi);
      w.target = clamp(w.target, lo, hi);
      for (const p of w.pile) p.pos = [0, 99, 0]; // the angle changed, sort the layers again
      w.draw();
      w.wake();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      w.visible = e.isIntersecting;
      if (w.visible) w.wake();
    });
    io.observe(box);
    const lost = (e: Event) => {
      e.preventDefault();
      setFlat(true);
    };
    cv.addEventListener("webglcontextlost", lost);
    return () => {
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("webglcontextlost", lost);
      cancelAnimationFrame(w.raf);
      w.visible = false;
      shop.current = null;
    };
  }, []);

  /** Position on the board under the pointer: the closest point of the plane's track on screen. */
  const track = (e: PointerEvent) => {
    const w = shop.current;
    const box = stage.current?.getBoundingClientRect();
    if (!w || !box) return 0;
    const [px, py] = [e.clientX - box.left, e.clientY - box.top];
    const a = w.scene.project(-3, 0.4, 0);
    const b = w.scene.project(3, 0.4, 0);
    const dir = [b[0] - a[0], b[1] - a[1]];
    let [lo, hi] = [-5, 5];
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const p = w.scene.project(mid, 0.4, 0);
      if ((px - p[0]) * dir[0] + (py - p[1]) * dir[1] > 0) lo = mid;
      else hi = mid;
    }
    return lo;
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const w = shop.current;
    if (!w || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    w.dragging = true;
    grab.current = w.x - track(e);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const w = shop.current;
    if (w?.dragging) w.moveTo(track(e) + grab.current);
  };
  const up = () => {
    if (shop.current) shop.current.dragging = false;
  };
  const keys = (e: KeyboardEvent) => {
    const w = shop.current;
    if (!w) return;
    const to: Record<string, number> = {
      ArrowRight: w.target + 0.22,
      ArrowUp: w.target + 0.22,
      ArrowLeft: w.target - 0.22,
      ArrowDown: w.target - 0.22,
      PageUp: w.target + 1,
      PageDown: w.target - 1,
      Home: w.min,
      End: w.max,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    w.moveTo(to[e.key]);
  };

  const setDial = (t: number) => {
    setThick(t);
    const w = shop.current;
    if (!w) return;
    w.thick = t;
    w.swayV -= 0.25;
    w.wake();
  };

  return (
    <div className={s.stage} ref={stage}>
      <div aria-hidden="true">
        <canvas ref={canvas} className={s.canvas} />
      </div>
      {children}
      <div
        ref={grip}
        role="slider"
        tabIndex={0}
        aria-label="Push the plane along the board"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={along}
        aria-valuetext={`${along} percent along the board, shaving ${cm} centimetres long`}
        className={s.grip}
        hidden={flat}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
      />
      {!flat && (
        <div className={s.controls}>
          <Dial value={thick} onChange={setDial} />
          <dl className={s.readout}>
            <div>
              <dt>Thickness</dt>
              <dd>{millimetres(thick)} mm</dd>
            </div>
            <div>
              <dt>Shaving</dt>
              <dd>{cm} cm</dd>
            </div>
          </dl>
          <button
            type="button"
            className={s.turn}
            onClick={() => {
              shop.current?.turnBoard();
              setStatus((v) => (v ? "" : "The board is turned over, rough side up."));
            }}
          >
            <RotateCw aria-hidden="true" />
            Turn the board
          </button>
        </div>
      )}
      <p className={s.quiet} role="status">
        {status}
      </p>
    </div>
  );
}
