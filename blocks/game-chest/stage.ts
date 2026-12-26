/* The box itself: where every part stands, how it answers the hand, what happens when it opens. */

import { type Drawn, type Mat, makeRenderer, type Part } from "./gl";
import { type Box, roundBox, STRIDE, things, type V3 } from "./mesh";
import { paintSheet } from "./paint";
import { drawn as reallyDrawn } from "./ready";
import type { Sounds } from "./sound";
import { type Chest, gives, type PanelId, panels } from "./state";

/* The box is 2.6 wide, 1.5 high and 1.7 deep, standing on 0. */
const frame: Box[] = [
  { at: [0, 0.03, 0], size: [2.38, 0.06, 1.48] },
  { at: [0, 0.72, -0.8], size: [2.38, 1.36, 0.1] },
  { at: [-1.13, 0.72, 0], size: [0.1, 1.32, 1.46] },
  { at: [1.13, 0.72, 0], size: [0.1, 1.32, 1.46] },
  { at: [0, 0.72, 0.68], size: [2.3, 1.32, 0.1] },
  { at: [0, 0.1, 0], size: [2.2, 0.08, 1.4], skin: { felt: true } },
  { at: [0, 0.7, -0.725], size: [2.18, 1.2, 0.03], skin: { felt: true } },
  { at: [-1.065, 0.7, 0], size: [0.03, 1.2, 1.4], skin: { felt: true } },
  { at: [1.065, 0.7, 0], size: [0.03, 1.2, 1.4], skin: { felt: true } },
];
const G = 0.007;
const plates: Record<PanelId, Box> = {
  right: { at: [1.25, 0.75, 0], size: [0.1 - G, 1.5 - G, 1.7], skin: { side: true } },
  left: { at: [-1.25, 0.75, 0], size: [0.1 - G, 1.5 - G, 1.7], skin: { side: true } },
  sill: { at: [0, 0.13, 0.8], size: [2.4 - G, 0.26 - G, 0.1], skin: { front: true } },
  front: { at: [0, 0.88, 0.8], size: [2.4 - G, 1.24 - G, 0.1], skin: { front: true } },
  lid: { at: [0, 1.45, -0.05], size: [2.4 - G, 0.1, 1.6 - G], skin: { top: true } },
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const REST = -0.5;
const NEAR = 9.5;

type Spring = { x: number; v: number; to: number };
const spring = (x: number): Spring => ({ x, v: 0, to: x });
/** Moves a spring on and tells whether it still moves. */
function step(s: Spring, stiff: number, damp: number, dt: number) {
  s.v += ((s.to - s.x) * stiff - s.v * damp) * dt;
  s.x += s.v * dt;
  if (Math.abs(s.to - s.x) + Math.abs(s.v) * 0.05 < 0.0004) {
    s.x = s.to;
    s.v = 0;
    return false;
  }
  return true;
}

export type Stage = {
  show: (c: Chest) => void;
  /** Turns the box so that this panel can be seen, and lights it up. */
  face: (id: PanelId | null) => void;
  knock: (id: PanelId) => void;
  stop: () => void;
};

export async function makeStage(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  still: HTMLElement,
  tags: HTMLElement[],
  sounds: Sounds,
  on: { push: (id: PanelId) => void; ready: () => void; lost: () => void },
  gone: AbortSignal,
): Promise<Stage | null> {
  const style = getComputedStyle(root);
  const light = (name: string) => {
    const n = Number.parseInt(style.getPropertyValue(name).trim().slice(1), 16);
    return [16, 8, 0].map((s) => (((n >> s) & 255) / 255) ** 2.2) as V3;
  };

  const data: number[] = [];
  const keep = (points: number[]): Part => {
    const from = data.length / STRIDE;
    for (const v of points) data.push(v);
    return { from, count: points.length / STRIDE };
  };
  const body = keep(frame.flatMap((b) => roundBox(b, 0.012)));
  const plate = Object.fromEntries(
    panels.map((p) => [p.id, keep(roundBox(plates[p.id], 0.02))]),
  ) as Record<PanelId, Part>;
  const items = [things.acorn, things.top, things.bell].map(keep);
  const quad = (p: number[][], uv: number[][]) =>
    keep([0, 1, 2, 0, 2, 3].flatMap((k) => [...p[k], 0, 1, 0, ...uv[k], 0, 0, 0, 0]));
  const ground = quad(
    [
      [-5, 0, 5],
      [5, 0, 5],
      [5, 0, -5],
      [-5, 0, -5],
    ],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  );
  const beam = quad(
    [
      [-0.62, 0, 0],
      [0.62, 0, 0],
      [1.9, 2.3, 0],
      [-1.9, 2.3, 0],
    ],
    [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ],
  );

  const deep = style.getPropertyValue("--sec-fg").trim();
  const n = Number.parseInt(deep.slice(1), 16);
  const colours = {
    dark: [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as V3,
    lit: light("--sec-bg"),
    sky: light("--sec-light"),
  };
  const made = await makeRenderer(canvas, new Float32Array(data), paintSheet(style), colours, gone);
  if (!made) return null;

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let chest: Chest | null = null;
  const at = Object.fromEntries(panels.map((p) => [p.id, spring(0)])) as Record<PanelId, Spring>;
  const mark = Object.fromEntries(panels.map((p) => [p.id, spring(0)])) as Record<PanelId, Spring>;
  const turn = spring(REST);
  const tilt = spring(0.42);
  const glow = spring(0);
  const lift = spring(0);
  const jolt = spring(0);
  const rise = items.map(() => spring(0));
  let opened = 0;
  let chimed = 0;
  let frameId = 0;
  let last = 0;
  let clock = 0;
  let seen = true;
  let first = true;

  /* Where the picture of the box lies decides where the box is drawn: 6 units to its width. */
  let w = 1;
  let h = 1;
  let cx = 0;
  let cy = 0;
  let unit = 100;

  const target = () => 0.78 + lift.x * 0.72;

  const place = (p: V3, y = turn.x): V3 => {
    const c = Math.cos(y);
    const s = Math.sin(y);
    return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]];
  };
  const project = (p: V3): [number, number] => {
    const c = Math.cos(tilt.x);
    const s = Math.sin(tilt.x);
    const y = p[1] - target();
    const d = NEAR - (y * s + p[2] * c);
    const f = (unit * NEAR) / d;
    return [cx + p[0] * f, cy - (y * c - p[2] * s) * f];
  };
  const camera = (): Mat => {
    const c = Math.cos(tilt.x);
    const s = Math.sin(tilt.x);
    const t = target();
    const f = unit * NEAR;
    const ox = (2 * cx) / w - 1;
    const oy = 1 - (2 * cy) / h;
    /* depth = NEAR + t s - s y - c z */
    const near = 4;
    const far = 16;
    const a = (far + near) / (far - near);
    const b = (-2 * far * near) / (far - near);
    const k = NEAR + t * s;
    return new Float32Array([
      (2 * f) / w,
      0,
      0,
      0,
      ox * -s,
      oy * -s + (2 * f * c) / h,
      a * -s,
      -s,
      ox * -c,
      oy * -c - (2 * f * s) / h,
      a * -c,
      -c,
      ox * k,
      oy * k - (2 * f * t * c) / h,
      a * k + b,
      k,
    ]);
  };
  const eye = (): V3 => [0, target() + Math.sin(tilt.x) * NEAR, Math.cos(tilt.x) * NEAR];

  const matrix = (yaw: number, size: number, o: V3, lean = 0): Mat => {
    const c = Math.cos(yaw) * size;
    const s = Math.sin(yaw) * size;
    const lc = Math.cos(lean);
    const ls = Math.sin(lean);
    /* turned round itself first, then leaned over to the side */
    return new Float32Array([
      c * lc,
      c * ls,
      -s,
      0,
      -ls * size,
      lc * size,
      0,
      0,
      s * lc,
      s * ls,
      c,
      0,
      o[0],
      o[1],
      o[2],
      1,
    ]);
  };

  function render() {
    if (!made) return;
    const drop = jolt.x * 0.02;
    const parts: Drawn[] = [{ part: body, model: matrix(turn.x, 1, [0, drop, 0]) }];
    for (const p of panels) {
      const k = at[p.id].x;
      const o = place([p.slide[0] * k, p.slide[1] * k, p.slide[2] * k]);
      parts.push({
        part: plate[p.id],
        model: matrix(turn.x, 1, [o[0], o[1] + drop, o[2]]),
        mark: mark[p.id].x,
      });
    }
    const mouth = place([0.5, 0.5, 0]);
    items.forEach((part, i) => {
      const r = rise[i].x;
      if (r <= 0.001) return;
      const goal: V3 = [(i - 1) * 1.35, 2.3, 0.25];
      const side = r * r * (3 - 2 * r);
      const p: V3 = [
        mouth[0] + (goal[0] - mouth[0]) * side,
        mouth[1] +
          (goal[1] - mouth[1]) * (1 - (1 - Math.min(1, r)) ** 2) +
          Math.sin(clock * 1.5 + i * 2) * 0.035 * r,
        mouth[2] + (goal[2] - mouth[2]) * side,
      ];
      const spin = i === 1 ? clock * 1.5 : Math.sin(clock * 0.9 + i) * 0.5;
      const lean =
        i === 1
          ? 0.2 * Math.sin(clock * 1.9) + 0.12
          : i === 2
            ? Math.sin(clock * 2.3) * 0.13
            : 0.16;
      parts.push({
        part,
        model: matrix(spin + (1 - r) * 5, 0.35 + 0.68 * Math.min(1, r), p, lean),
        item: true,
      });
      const tag = tags[i];
      if (tag) {
        const [x, y] = project([goal[0], goal[1] + 0.6, goal[2]]);
        tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    });
    const m = place([0.52, 1.42, 0]);
    made.draw(
      {
        drawn: parts,
        view: camera(),
        eye: eye(),
        turn: turn.x,
        glow: glow.x,
        lamp: place([0.5, 0.42, 0]),
        beam: matrix(0, 1, [m[0], m[1], m[2] - 0.15]),
        time: clock,
      },
      { ground, beam },
    );
  }

  const loop = (now: number) => {
    frameId = 0;
    if (!seen || document.hidden) return;
    const real = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const dt = calm.matches ? 0.034 : real;
    let busy = false;
    for (let k = 0; k < (calm.matches ? 400 : 2); k++) {
      busy = false;
      const q = dt / 2;
      for (const p of panels) {
        if (held?.id !== p.id)
          busy = step(at[p.id], p.id === "lid" ? 34 : 210, p.id === "lid" ? 10.5 : 23, q) || busy;
        busy = step(mark[p.id], 90, 18, q) || busy;
      }
      busy = step(turn, turning ? 60 : 22, turning ? 15 : 7.5, q) || busy;
      busy = step(tilt, 40, 11, q) || busy;
      busy = step(glow, 9, 6, q) || busy;
      busy = step(lift, 16, 8, q) || busy;
      busy = step(jolt, 900, 26, q) || busy;
      for (const r of rise) busy = step(r, 26, 7.4, q) || busy;
    }
    if (!calm.matches) clock += real;
    if (chest && chest.phase !== "shut") {
      const age = calm.matches ? 99 : (now - opened) / 1000;
      rise.forEach((r, i) => {
        const to = chest?.phase === "open" && age > 0.55 + i * 0.42 ? 1 : 0;
        if (to !== r.to) {
          r.to = to;
          busy = true;
          if (to && chimed <= i) {
            chimed = i + 1;
            sounds.chime(i);
          }
        }
        tags[i]?.toggleAttribute("data-up", r.to === 1 && r.x > 0.7);
      });
      /* They hang in the air for a while, then rest. */
      if (chest.phase === "open" && age < 24 && !calm.matches) busy = true;
    }
    render();
    if (first) {
      first = false;
      reallyDrawn(made.gl).then((ok) => ok && on.ready());
    }
    if (busy || held) frameId = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (frameId) return;
    last = performance.now();
    frameId = requestAnimationFrame(loop);
  };

  const fit = () => {
    const a = canvas.getBoundingClientRect();
    const b = still.getBoundingClientRect();
    if (!a.width) return;
    w = a.width;
    h = a.height;
    cx = b.left - a.left + b.width / 2;
    cy = b.top - a.top + b.height / 2;
    unit = b.width / 6;
    const s = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * s);
    canvas.height = Math.round(h * s);
    render();
    wake();
  };

  /* ---------- the hand ---------- */

  /** Turned into the space of the box, which panel lies under this point? */
  const under = (x: number, y: number): PanelId | null => {
    const c = Math.cos(tilt.x);
    const s = Math.sin(tilt.x);
    const e = eye();
    const dx = (x - cx) / (unit * NEAR);
    const dy = -(y - cy) / (unit * NEAR);
    const ray: V3 = [dx, dy * c - s, -dy * s - c];
    const o = place(e, -turn.x);
    const d = place(ray, -turn.x);
    let best: PanelId | null = null;
    let near = 1e9;
    for (const p of panels) {
      const b = plates[p.id];
      let lo = 0;
      let hi = 1e9;
      for (let i = 0; i < 3; i++) {
        const mid = b.at[i] + p.slide[i] * at[p.id].x;
        const t1 = (mid - b.size[i] / 2 - o[i]) / d[i];
        const t2 = (mid + b.size[i] / 2 - o[i]) / d[i];
        lo = Math.max(lo, Math.min(t1, t2));
        hi = Math.min(hi, Math.max(t1, t2));
      }
      if (lo < hi && lo < near) {
        near = lo;
        best = p.id;
      }
    }
    return best;
  };

  type Held = { id: PanelId; along: [number, number]; from: number; way: number };
  let held: Held | null = null;
  let turning = false;
  let hand: {
    id: number;
    x: number;
    y: number;
    px: number;
    hit: PanelId | null;
    far: boolean;
  } | null = null;

  const local = (e: { clientX: number; clientY: number }) => {
    const a = canvas.getBoundingClientRect();
    return [e.clientX - a.left, e.clientY - a.top] as const;
  };

  const down = (e: PointerEvent) => {
    if (e.button || hand) return;
    const [x, y] = local(e);
    hand = { id: e.pointerId, x, y, px: x, hit: under(x, y), far: false };
    if (hand.hit || e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const [x, y] = local(e);
    if (!hand || hand.id !== e.pointerId) {
      if (e.pointerType === "mouse") {
        const hit = chest?.phase === "shut" ? under(x, y) : null;
        canvas.style.cursor = hit ? (chest && gives(chest, hit) ? "grab" : "pointer") : "";
      }
      return;
    }
    const mx = x - hand.x;
    const my = y - hand.y;
    if (!hand.far) {
      if (Math.hypot(mx, my) < 7) return;
      hand.far = true;
      const way = hand.hit && chest ? gives(chest, hand.hit) : 0;
      if (hand.hit && way) {
        const p = panels.find((q) => q.id === hand?.hit);
        if (p) {
          const o = plates[p.id].at;
          const a = project(place(o));
          const b = project(place([o[0] + p.slide[0], o[1] + p.slide[1], o[2] + p.slide[2]]));
          const v: [number, number] = [b[0] - a[0], b[1] - a[1]];
          const same =
            Math.abs(mx * v[0] + my * v[1]) / (Math.hypot(...v) * Math.hypot(mx, my) || 1);
          if (same > 0.62) held = { id: p.id, along: v, from: way > 0 ? 0 : 1, way };
        }
      }
      if (!held) turning = true;
      canvas.style.cursor = "grabbing";
      hand.x = x;
      hand.y = y;
      hand.px = x;
      return;
    }
    if (held) {
      const [vx, vy] = held.along;
      const want = clamp(held.from + (mx * vx + my * vy) / (vx * vx + vy * vy), -0.02, 1.02);
      const s = at[held.id];
      /* Wood drags: the panel comes after the finger, never quite with it. */
      s.x += (want - s.x) * 0.34;
      s.v = 0;
      const done = held.way > 0 ? s.x > 0.93 : s.x < 0.07;
      wake();
      if (done) {
        const { id } = held;
        held = null;
        hand.hit = null;
        hand.far = true;
        turning = false;
        on.push(id);
        hand = null;
        canvas.style.cursor = "";
      }
      return;
    }
    turn.to = clamp(turn.to + (x - hand.px) * 0.0085, -1.35, 1.35);
    hand.px = x;
    wake();
  };
  const up = (e: PointerEvent) => {
    if (!hand || hand.id !== e.pointerId) return;
    const { hit, far } = hand;
    hand = null;
    canvas.style.cursor = "";
    if (held) {
      const s = at[held.id];
      const id = held.id;
      const through = held.way > 0 ? s.x > 0.5 : s.x < 0.5;
      s.to = held.from;
      held = null;
      if (through && e.type === "pointerup") on.push(id);
    } else if (turning) turn.to = clamp(turn.x + turn.v * 0.16, -1.35, 1.35);
    else if (hit && !far && e.type === "pointerup" && chest?.phase === "shut") on.push(hit);
    turning = false;
    wake();
  };
  /* On a phone the page still scrolls, unless the finger comes down on the box itself. */
  const touch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (e.touches.length === 1 && t && chest?.phase === "shut" && under(...local(t)))
      e.preventDefault();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("touchstart", touch, { passive: false });
  const lost = (e: Event) => {
    e.preventDefault();
    on.lost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const watch = new ResizeObserver(fit);
  watch.observe(canvas);
  const look = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  look.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  fit();

  return {
    show: (c) => {
      const was = chest;
      chest = c;
      panels.forEach((p, i) => {
        const to = i < c.moved ? 1 : 0;
        const s = at[p.id];
        if (s.to !== to || s.x !== to) {
          s.to = to;
          if (was && was.moved !== c.moved && Math.abs(c.moved - was.moved) === 1) {
            mark[p.id].to = 0;
            jolt.v = 7;
            sounds.click();
          }
        }
      });
      if (c.phase !== "shut" && was?.phase === "shut") {
        opened = performance.now();
        chimed = 0;
        turn.to = -0.34;
      }
      if (c.phase === "shut" && was && was.phase !== "shut") {
        turn.to = REST;
        for (const r of rise) r.to = 0;
        for (const t of tags) t.removeAttribute("data-up");
      }
      glow.to = c.phase === "shut" ? 0 : c.phase === "open" ? 1 : 0.35;
      lift.to = c.phase === "open" ? 1 : 0;
      tilt.to = c.phase === "shut" ? 0.42 : 0.36;
      wake();
    },
    face: (id) => {
      const p = panels.find((q) => q.id === id);
      if (p) turn.to = (p.turn * Math.PI) / 180;
      for (const q of panels) mark[q.id].to = q.id === id ? 1 : 0;
      wake();
    },
    knock: (id) => {
      const p = panels.find((q) => q.id === id);
      if (!p) return;
      const s = at[id];
      s.v = (s.to ? -1 : 1) * (0.5 / Math.hypot(...p.slide));
      sounds.knock();
      wake();
    },
    stop: () => {
      cancelAnimationFrame(frameId);
      watch.disconnect();
      look.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("touchstart", touch);
      canvas.removeEventListener("webglcontextlost", lost);
      made.stop();
    },
  };
}
