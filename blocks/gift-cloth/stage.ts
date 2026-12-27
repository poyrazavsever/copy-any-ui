import { foldRound, folds } from "./cloth";
import { type Cloth, printed } from "./cloths";
import { Painter } from "./draw";
import { type ShapeId, shapes } from "./shapes";

/*
 * Runs the table: works out the foldings, plays them, turns the present. It only draws when something
 * has changed, so a page left alone costs nothing.
 */

const known = new Map<ShapeId, Float32Array[]>();
const WRAP = 4.6;
const UNWRAP = 0.9;
export const HOME = { yaw: -0.5, pitch: 0.46 };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const spring = (n: number) => {
  const t = clamp(n) - 1;
  return 1 + 2.9 * t ** 3 + 1.9 * t ** 2;
};
const soon = () => new Promise((done) => setTimeout(done, 0));

/** The colours of the root as the graphics card wants them. */
export function palette(root: HTMLElement) {
  const css = getComputedStyle(root);
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const text = (name: string) => css.getPropertyValue(name).trim();
  const parts = (name: string) => {
    if (!c) return [1, 1, 1];
    c.fillStyle = text(name);
    c.fillRect(0, 0, 1, 1);
    return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n / 255);
  };
  return { text, parts };
}

type Tell = { at: (at: number) => void; ready: () => void; lost: () => void };

export function makeStage(canvas: HTMLCanvasElement, root: HTMLElement, tell: Tell) {
  const { text, parts } = palette(root);
  const painter = new Painter(canvas, {
    shade: parts("--sec-shade"),
    dusk: parts("--sec-dusk"),
    card: parts("--sec-paper"),
    lid: parts("--sec-paper"),
    tape: parts("--sec-plum"),
    glass: parts("--sec-glass"),
    cork: parts("--sec-cork"),
    glaze: parts("--sec-cobalt"),
    inside: parts("--sec-paper"),
  });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let shape: ShapeId = "box";
  let next: { shape: ShapeId; cloth: Cloth } | null = null;
  let at = 1;
  let play: "wrap" | "unwrap" | null = null;
  let born = 1;
  let [yaw, pitch] = [HOME.yaw, HOME.pitch];
  let spin = 0;
  let held = false;
  let frame = 0;
  let before = 0;
  let shown = false;
  let stopped = false;

  const work = async (id: ShapeId) => {
    if (known.has(id)) return;
    const run = foldRound(shapes[id]);
    let until = performance.now() + 10;
    for (;;) {
      const step = run.next();
      if (step.done) {
        known.set(id, step.value);
        return;
      }
      if (performance.now() < until) continue;
      await soon();
      if (stopped) return;
      until = performance.now() + 10;
    }
  };

  const wear = (cloth: Cloth) => painter.dress(printed(cloth, text), parts(cloth.back));

  const paint = () => {
    const frames = known.get(shape);
    if (!frames) return;
    const tall = shape === "bottle";
    const near = ease((at - 0.22) / 0.52);
    painter.draw(
      {
        frames,
        at,
        knot: at < 0.865 ? 0 : spring((at - 0.865) / 0.135),
        gift: spring(born),
        shape,
      },
      {
        yaw,
        pitch,
        wide: 4.3 + ((tall ? 2.7 : 2.3) - 4.3) * near,
        middle: 0.25 + ((tall ? 1.95 : 0.92) - 0.25) * near,
      },
    );
    if (shown) return;
    shown = true;
    tell.ready();
  };

  const change = () => {
    if (!next) return;
    if (next.shape !== shape) born = calm.matches ? 1 : 0;
    shape = next.shape;
    wear(next.cloth);
    next = null;
  };

  const run = (time: number) => {
    frame = 0;
    const dt = Math.min(0.05, (time - before) / 1000 || 0.016);
    before = time;
    let busy = false;
    if (play === "unwrap") {
      at = Math.max(0, at - dt / UNWRAP);
      busy = true;
      if (at === 0) {
        change();
        play = "wrap";
      }
      tell.at(at);
    } else if (play === "wrap" && known.has(shape)) {
      if (born >= 0.8) at = Math.min(1, at + dt / WRAP);
      busy = at < 1;
      if (!busy) play = null;
      tell.at(at);
    }
    if (born < 1) {
      born = Math.min(1, born + dt / 0.45);
      busy = true;
    }
    if (!held && Math.abs(spin) > 0.02) {
      yaw += spin * dt;
      spin *= Math.exp(-dt * 3.2);
      busy = true;
    }
    paint();
    if (busy) ask();
  };
  const ask = () => {
    if (frame || stopped || document.hidden) return;
    if (!play && !spin) before = performance.now();
    frame = requestAnimationFrame(run);
  };
  const fit = () => {
    const sharp = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [canvas.clientWidth, canvas.clientHeight].map((n) => Math.round(n * sharp));
    if (!w || (canvas.width === w && canvas.height === h)) return;
    canvas.width = w;
    canvas.height = h;
    paint();
  };
  const sizes = new ResizeObserver(fit);
  sizes.observe(canvas);
  const wake = () => ask();
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", tell.lost);

  return {
    /** First picture: wrapped and tied. The other presents are worked out while nothing happens. */
    async start(first: ShapeId, cloth: Cloth) {
      shape = first;
      wear(cloth);
      await work(first);
      if (stopped) return;
      fit();
      paint();
      for (const id of Object.keys(shapes) as ShapeId[]) if (!stopped) await work(id);
      ask();
    },
    /** Another cloth or present: open the old one, change it, fold the new one. */
    async wrap(to: ShapeId, cloth: Cloth) {
      next = { shape: to, cloth };
      if (calm.matches) {
        await work(to);
        change();
        play = null;
        at = 1;
        tell.at(at);
        ask();
        return;
      }
      before = performance.now();
      play = "unwrap";
      ask();
    },
    /** The slider. */
    seek(to: number) {
      change();
      play = null;
      born = 1;
      at = to;
      ask();
    },
    turn(dx: number, dy: number, speed: number) {
      held = true;
      yaw += dx;
      pitch = clamp(pitch + dy, 0.12, 1.25);
      spin = speed;
      ask();
    },
    letGo() {
      held = false;
      if (calm.matches) spin = 0;
      before = performance.now();
      ask();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", tell.lost);
      painter.close();
    },
  };
}
export type Stage = ReturnType<typeof makeStage>;

/** Which of the five steps a moment belongs to. */
export const stepAt = (at: number) => {
  if (at < 0.02) return 0;
  if (at > 0.995) return 5;
  const n = folds.findIndex(([, end]) => at < end - 0.015);
  return n < 0 ? 4 : n + 1;
};
