import { advance, type Fall, push, raise, type Scene, standing, tall, wide } from "./row";
import { camera, face, floor, onto, type Pt, pieces, shadows } from "./view";

export type Phase = "ready" | "down" | "open";

export type Table = {
  push: (i: number) => void;
  raise: () => void;
  /** Straight to the last piece. */
  last: () => void;
  hint: (on: boolean) => void;
  /** The piece under a point of the page, or -1. */
  find: (clientX: number, clientY: number) => number;
  stop: () => void;
};

const ease = (t: number) => 1 - (1 - t) ** 4;
const DT = 1 / 480;

/**
 * Runs the row on a canvas. When the last piece is flat, the form (a DOM element of the same
 * colour) takes its place and unfolds from the ground to where the stylesheet wants it.
 */
export function makeTable(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  button: HTMLElement,
  form: HTMLElement,
  tell: (p: Phase) => void,
): Table {
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let scene: Scene = wide;
  let fall: Fall = standing(wide.pieces.length);
  let scale = 1;
  let ox = 0;
  let oy = 0;
  let frame = 0;
  let before = 0;
  let owed = 0;
  let lean = 0;
  let leaning = false;
  let phase: Phase = "ready";
  /** 0 the form lies on the ground, 1 it faces you. */
  let shown = 0;
  let opening = false;
  let closing = false;
  let colours = { floor: "", riser: "", shadow: "", ink: "", font: "" };

  const end = () => scene.pieces.length - 1;
  const say = (p: Phase) => {
    if (p !== phase) tell(p);
    phase = p;
  };
  const px = ([x, y]: Pt): Pt => [ox + x * scale, oy + y * scale];

  const fit = () => {
    const css = getComputedStyle(stage);
    const next = css.getPropertyValue("--tall").trim() === "1" ? tall : wide;
    if (next !== scene) {
      scene = next;
      const was = phase;
      fall = standing(scene.pieces.length);
      if (was !== "ready") finish();
    }
    colours = {
      floor: css.getPropertyValue("--dom-floor"),
      riser: css.getPropertyValue("--dom-riser"),
      shadow: css.getPropertyValue("--dom-shadow"),
      ink: css.getPropertyValue("--dom-ink"),
      font: css.getPropertyValue("--font-display"),
    };
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // The same rule as "xMidYMax meet" of the still.
    scale = Math.min(w / scene.box[0], h / scene.box[1]);
    ox = (w - scene.box[0] * scale) / 2;
    oy = h - scene.box[1] * scale;
    draw();
  };

  /** All pieces lie as they would after the fall. */
  const finish = () => {
    fall = standing(scene.pieces.length);
    push(fall, 0);
    for (let i = 0; i < 480 * 12; i++) if (!advance(scene.pieces, fall, DT) && i > 480) break;
    fall.speed.fill(0);
    shown = 1;
    opening = false;
    closing = false;
  };

  const trace = (pts: Pt[]) => {
    pts.forEach(([x, y], i) => {
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
  };

  const draw = () => {
    const dpr = canvas.width / stage.clientWidth;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    ctx.lineJoin = "round";
    ctx.lineWidth = scene.tall ? 1.4 : 2.4;
    const angle = fall.angle;
    if (lean && angle[0] < lean) angle[0] = lean;
    const skip = shown > 0 ? end() : -1;
    for (const f of floor(scene)) {
      ctx.fillStyle = f.fill.includes("riser") ? colours.riser : colours.floor;
      ctx.beginPath();
      trace(f.pts);
      ctx.fill();
    }
    ctx.fillStyle = colours.shadow;
    ctx.beginPath();
    for (const q of shadows(scene, angle, skip)) trace(q);
    ctx.fill();
    for (const list of pieces(scene, angle, skip))
      for (const f of list) {
        ctx.beginPath();
        trace(f.pts);
        ctx.fillStyle = f.fill;
        ctx.fill();
        if (f.soft) continue;
        ctx.strokeStyle = f.fill;
        ctx.stroke();
      }

    // The word on the first piece follows its broad side.
    const first = scene.pieces[0];
    const on = face(scene, first, angle[0]);
    const o = on(0.56, 0);
    const r = on(0.56, -0.5);
    const u = on(1.06, 0);
    const l = on(0.56, 0.5);
    const right = l[0] > r[0] ? l : r;
    const left = l[0] > r[0] ? r : l;
    ctx.save();
    ctx.transform(
      (right[0] - left[0]) / 100,
      (right[1] - left[1]) / 100,
      (o[0] - u[0]) / 50,
      (o[1] - u[1]) / 50,
      o[0],
      o[1],
    );
    ctx.fillStyle = colours.ink;
    ctx.font = `700 40px ${colours.font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Mid-push it still reads "Push"; the new word shows once the piece is down.
    const again = phase !== "ready" && (angle[0] > 0.6 || !fall.speed[0]);
    ctx.fillText(again ? "Again" : "Push", 0, 2);
    ctx.restore();

    // The button lies over that piece, wherever it is now.
    const w = first.w / 2;
    const c = [on(0, -w), on(0, w), on(first.h, w), on(first.h, -w)].map(px);
    const xs = c.map((q) => q[0]);
    const ys = c.map((q) => q[1]);
    const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
    const [bw, bh] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
    const grow = Math.max(0, 44 - bh) / 2;
    button.style.cssText = `left:${x0}px;top:${y0 - grow}px;width:${bw}px;height:${bh + grow * 2}px`;

    // The form, on its way between the ground and the screen.
    form.style.visibility = shown > 0 ? "visible" : "hidden";
    if (shown > 0 && shown < 1) {
      const p = scene.pieces[end()];
      const cam = camera(scene);
      const flat = (z: number, x: number) => px(cam(p.x + x, p.y + p.d, p.z - z));
      const from = [flat(0, -p.w / 2), flat(0, p.w / 2), flat(p.h, p.w / 2), flat(p.h, -p.w / 2)];
      const fw = form.offsetWidth;
      const fh = form.offsetHeight;
      const t = ease(shown);
      const [l0, t0] = [form.offsetLeft, form.offsetTop];
      const to: Pt[] = [
        [0, 0],
        [fw, 0],
        [fw, fh],
        [0, fh],
      ];
      const arc = Math.sin(Math.PI * Math.min(1, t)) * -26;
      const q = to.map(([x, y], i): Pt => {
        const [a, b] = [from[i][0] - l0, from[i][1] - t0];
        return [a + (x - a) * t, b + (y - b) * t + arc];
      });
      form.style.transform = onto(fw, fh, q);
    } else form.style.transform = "";
    form.style.setProperty("--shown", String(shown));
  };

  const step = (dt: number) => {
    let busy = false;
    const last = end();
    const goal = leaning && fall.angle[0] < 0.1 && phase !== "open" ? 0.075 : 0;
    if (Math.abs(goal - lean) > 0.0005) {
      lean += (goal - lean) * Math.min(1, dt * 14);
      busy = true;
      if (Number.isNaN(fall.lift[0]) && fall.speed[0] === 0) fall.angle[0] = lean;
    } else if (lean !== goal) {
      lean = goal;
      if (fall.speed[0] === 0 && Number.isNaN(fall.lift[0])) fall.angle[0] = goal;
    }
    if (closing) {
      shown = Math.max(0, shown - dt * 2.8);
      busy = true;
      if (!shown) {
        closing = false;
        raise(fall);
      }
      return busy;
    }
    owed += dt;
    // The first frame may come before any time has passed: that is not the end of the movement.
    if (owed < DT) busy = true;
    while (owed >= DT) {
      // A leaning first piece is held by the pointer, not falling.
      const held = lean > 0 && fall.speed[0] === 0;
      const keep = fall.angle[0];
      if (held) fall.angle[0] = 0;
      if (advance(scene.pieces, fall, DT)) busy = true;
      if (held) fall.angle[0] = keep;
      owed -= DT;
    }
    if (!opening && shown === 0 && fall.angle[last] > 1.5 && Number.isNaN(fall.lift[last]))
      opening = true;
    if (opening) {
      busy = true;
      shown = Math.min(1, shown + dt * 1.5);
      if (shown === 1) {
        opening = false;
        say("open");
      }
    }
    return busy;
  };

  const run = (now: number) => {
    const dt = Math.min(0.034, Math.max(0, now - before) / 1000);
    before = now;
    const busy = step(dt);
    draw();
    frame = busy ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(run);
  };

  const ro = new ResizeObserver(fit);
  ro.observe(stage);
  fit();
  // Letters on the canvas need the web font.
  document.fonts?.ready.then(() => !frame && draw());
  stage.dataset.live = "";

  const start = (i: number) => {
    if (calm.matches) {
      finish();
      draw();
      say("open");
      return;
    }
    if (closing) return;
    lean = 0;
    leaning = false;
    const rising = fall.lift.some((v) => !Number.isNaN(v));
    if (rising || fall.angle[i] < 0.2) say(phase === "open" ? "open" : "down");
    push(fall, i);
    wake();
  };

  return {
    push: start,
    last: () => start(end()),
    raise: () => {
      say("ready");
      if (calm.matches) {
        fall = standing(scene.pieces.length);
        shown = 0;
        draw();
        return;
      }
      opening = false;
      if (shown > 0) closing = true;
      else raise(fall);
      wake();
    },
    hint: (on) => {
      if (calm.matches || on === leaning) return;
      leaning = on && phase === "ready";
      wake();
    },
    find: (clientX, clientY) => {
      const box = stage.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      const cam = camera(scene);
      let best = -1;
      let near = Math.max(16, scene.px * scale * 0.36);
      scene.pieces.forEach((p, i) => {
        if (fall.angle[i] > 0.2 || (i === end() && shown > 0)) return;
        const [u, v] = px(cam(p.x, p.y + p.h * 0.5, p.z));
        const far = Math.hypot((u - x) / (p.w > 1.5 ? 2.4 : 1), (v - y) / (p.w > 1.5 ? 1.8 : 1.3));
        if (far < near) {
          near = far;
          best = i;
        }
      });
      return best;
    },
    stop: () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      delete stage.dataset.live;
    },
  };
}
