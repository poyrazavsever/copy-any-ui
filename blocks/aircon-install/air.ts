import type { Room, Side } from "./sum";

/**
 * The air in the room: a small grid of temperatures carried round by one slow draught.
 * Cool air leaves the unit at the top left, runs along the ceiling, drops at the window and
 * comes back over the floor. The loop stops as soon as the room has settled.
 */

const W = 96;
const H = 40;
const SUN: Record<Side, number> = { north: 0, east: 0.6, south: 0.8, west: 1 };
const WARMEST: Record<Side, number> = { north: 27, east: 28, south: 29, west: 30 };
const SET_TO = 21;
const TRAILS = 30;
const TAIL = 16;

export type AirState = Room & { on: boolean };
type Trail = { x: number; y: number; life: number; path: number[] };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const bump = (x: number) => Math.exp(-x * x);

export function createAir(
  canvas: HTMLCanvasElement,
  first: AirState,
  still: boolean,
  onDegrees: (degrees: number) => void,
) {
  const ctx = canvas.getContext("2d");
  const small = document.createElement("canvas");
  small.width = W;
  small.height = H;
  const smallCtx = small.getContext("2d");
  if (!ctx || !smallCtx) return null;

  const css = getComputedStyle(canvas);
  const ink = css.getPropertyValue("--page-air").trim() || "white";
  const image = smallCtx.createImageData(W, H);
  const colours = readColours(css);

  let now = new Float32Array(W * H);
  let next = new Float32Array(W * H);
  const cool = new Float32Array(W * H);
  const hot = new Float32Array(W * H);
  const vx = new Float32Array(W * H);
  const vy = new Float32Array(W * H);

  let state = first;
  let draught = first.on ? 1 : 0;
  let shown = first.on && !still ? 1 : 0;
  let clock = 0;
  let rest = 0;
  let settled = false;
  let onScreen = true;
  let frame = 0;
  let last = 0;

  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const u = i / (W - 1);
      const v = j / (H - 1);
      const at = j * W + i;
      const jet = 0.42 * bump((v - 0.17) / 0.12) * Math.exp(-u * 1.6);
      vx[at] = (0.3 * Math.cos(Math.PI * v) * Math.sin(Math.PI * u) + jet) * W;
      vy[at] = -0.42 * Math.sin(Math.PI * v) * Math.cos(Math.PI * u ** 1.4) * H;
      hot[at] = 0.82 + 0.18 * (1 - v);
    }
  }

  const trails: Trail[] = Array.from({ length: TRAILS }, (_, i) => ({
    x: 0.05 + 0.03 * (i % 3),
    y: 0.12 + 0.012 * (i % 9),
    life: -i * 0.22,
    path: [],
  }));

  function aim() {
    const sun = SUN[state.side];
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const u = i / (W - 1);
        const v = j / (H - 1);
        const window = 0.62 * sun * bump((1 - u) * 5) * bump((v - 0.42) / 0.3);
        const ceiling = (state.roof ? 0.34 : 0.08) * Math.exp(-v * 9) * clamp(u * 3 - 0.3, 0, 1);
        cool[j * W + i] = clamp(0.03 + window + ceiling, 0, 1);
      }
    }
  }

  function sample(field: Float32Array, x: number, y: number) {
    const cx = clamp(x, 0, W - 1.001);
    const cy = clamp(y, 0, H - 1.001);
    const i = Math.floor(cx);
    const j = Math.floor(cy);
    const fx = cx - i;
    const fy = cy - j;
    const at = j * W + i;
    const top = field[at] * (1 - fx) + field[at + 1] * fx;
    const low = field[at + W] * (1 - fx) + field[at + W + 1] * fx;
    return top * (1 - fy) + low * fy;
  }

  function step(dt: number) {
    clock += dt;
    /* Once the room is cool the draught dies down, so the picture comes to rest without a jump. */
    if (rest > 0 || (state.on && warmth() < 0.012)) rest += dt;
    draught += ((state.on && !rest ? 1 : 0) - draught) * Math.min(1, dt * 1.8);
    const speed = state.on ? 0.012 * clock ** 1.5 + 2 * rest : 0.12 + 0.12 * clock;
    const pull = Math.min(1, speed * dt);
    const goal = state.on ? cool : hot;
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const at = j * W + i;
        const carried = sample(now, i - vx[at] * draught * dt, j - vy[at] * draught * dt);
        next[at] = carried + (goal[at] - carried) * pull;
      }
    }
    if (state.on && !rest) {
      for (let j = 4; j < 10; j++) for (let i = 0; i < 4; i++) next[j * W + i] = 0;
    }
    [now, next] = [next, now];
  }

  function warmth() {
    let above = 0;
    let range = 0;
    for (let at = 0; at < now.length; at++) {
      above += now[at] - cool[at];
      range += hot[at] - cool[at];
    }
    return clamp(above / range, 0, 1);
  }

  function report() {
    const top = WARMEST[state.side] + (state.roof ? 1 : 0);
    onDegrees(SET_TO + (top - SET_TO) * warmth());
  }

  function moveTrails(dt: number) {
    for (const one of trails) {
      one.life += dt;
      if (one.life < 0) continue;
      const gx = one.x * (W - 1);
      const gy = one.y * (H - 1);
      one.x += (sample(vx, gx, gy) / W) * draught * dt;
      one.y += (sample(vy, gx, gy) / H) * draught * dt;
      one.path.push(one.x, one.y);
      if (one.path.length > TAIL * 2) one.path.splice(0, 2);
      if (one.life > 5.5) {
        one.life = -Math.random() * 1.2;
        one.x = 0.05;
        one.y = 0.12 + Math.random() * 0.1;
        one.path = [];
      }
    }
  }

  function paint() {
    if (!ctx || !smallCtx) return;
    const data = image.data;
    for (let at = 0; at < now.length; at++) {
      const from = Math.round(clamp(now[at], 0, 1) * 255) * 4;
      data[at * 4] = colours[from];
      data[at * 4 + 1] = colours[from + 1];
      data[at * 4 + 2] = colours[from + 2];
      data[at * 4 + 3] = 255;
    }
    smallCtx.putImageData(image, 0, 0);
    const { width, height } = canvas;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = 1;
    ctx.drawImage(small, 0.5, 0.5, W - 1, H - 1, 0, 0, width, height);
    if (shown < 0.01) return;
    ctx.strokeStyle = ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(1.5, height / 150);
    for (const one of trails) {
      const { path, life } = one;
      if (path.length < 6) continue;
      const fade = clamp(life * 1.5, 0, 1) * clamp((5.5 - life) * 1.2, 0, 1);
      ctx.globalAlpha = 0.85 * shown * fade;
      ctx.beginPath();
      ctx.moveTo(path[0] * width, path[1] * height);
      for (let k = 2; k < path.length; k += 2) ctx.lineTo(path[k] * width, path[k + 1] * height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function tick(time: number) {
    frame = 0;
    const dt = clamp((time - last) / 1000, 0.001, 0.08);
    last = time;
    if (!settled) {
      const steps = dt > 0.04 ? 2 : 1;
      for (let n = 0; n < steps; n++) step(dt / steps);
      const goal = state.on ? cool : hot;
      let gap = 0;
      for (let at = 0; at < now.length; at += 3) gap = Math.max(gap, Math.abs(now[at] - goal[at]));
      if (gap < 0.02 || clock > 20) {
        now.set(goal);
        settled = true;
      }
      report();
    }
    shown += ((state.on && !settled && !rest ? 1 : 0) - shown) * Math.min(1, dt * 2.5);
    moveTrails(dt);
    paint();
    if (!settled || shown > 0.01) run();
  }

  function run() {
    if (still || frame || !onScreen || document.hidden) return;
    if (!last || performance.now() - last > 200) last = performance.now() - 16;
    frame = requestAnimationFrame(tick);
  }

  function settleNow() {
    now.set(state.on ? cool : hot);
    settled = true;
    report();
    paint();
  }

  /** Adds warmth where it really comes in, then lets the draught deal with it. */
  function warm(cx: number, cy: number, rx: number, ry: number, amount: number) {
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const near = bump((i / W - cx) / rx) * bump((j / H - cy) / ry);
        now[j * W + i] = clamp(now[j * W + i] + amount * near, 0, 1);
      }
    }
  }

  function set(to: AirState) {
    const old = state;
    state = to;
    aim();
    if (still) return settleNow();
    if (to.side !== old.side) warm(1, 0.45, 0.35, 0.5, SUN[to.side]);
    if (to.roof && !old.roof) warm(0.5, 0, 0.8, 0.4, 0.9);
    if (to.people > old.people) warm(0.3, 0.6, 0.2, 0.4, 0.7);
    if (to.area > old.area) warm(0.9, 0.6, 0.5, 0.9, 0.25);
    clock = to.on === old.on ? Math.min(clock, 2) : 0;
    rest = 0;
    settled = false;
    run();
  }

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    paint();
  });
  const watch = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen) cancel();
    else if (!settled || shown > 0.01) run();
  });
  const wake = () => {
    if (document.hidden) cancel();
    else if (!settled || shown > 0.01) run();
  };
  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  aim();
  now.set(hot);
  if (still) settleNow();
  else {
    /* The page opens with the first cool air already on its way. */
    for (let n = 0; n < 54; n++) {
      step(1 / 30);
      moveTrails(1 / 30);
    }
    report();
  }
  resize.observe(canvas);
  watch.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  run();

  return {
    set,
    destroy() {
      cancel();
      resize.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
    },
  };
}

/** 256 steps from the cool colour through the pale one to the warm one, in any CSS format. */
function readColours(css: CSSStyleDeclaration) {
  const strip = document.createElement("canvas");
  strip.width = 256;
  strip.height = 1;
  const ctx = strip.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Uint8ClampedArray(1024).fill(230);
  const fade = ctx.createLinearGradient(0, 0, 256, 0);
  fade.addColorStop(0, css.getPropertyValue("--page-cool").trim() || "#7fd3e8");
  fade.addColorStop(0.5, css.getPropertyValue("--page-pale").trim() || "#f7f3ea");
  fade.addColorStop(1, css.getPropertyValue("--page-warm").trim() || "#ffa468");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 256, 1);
  return ctx.getImageData(0, 0, 256, 1).data;
}
