import type { Step } from "./drawings";

/** Where the needle tip is, in drawing units, and how far it is lifted off the skin (0 to 1). */
export type Tip = { x: number; y: number; lift: number };

type Part = { el: SVGPathElement; step: Step; length: number; from: number; to: number };

const smooth = (t: number) => t * t * (3 - 2 * t);

function show(part: Part, q: number) {
  const { el, step, length } = part;
  if (step.kind === "line") {
    el.style.opacity = q > 0 ? "1" : "0";
    el.style.strokeDasharray = q < 1 ? `${length} ${length + 5}` : "";
    el.style.strokeDashoffset = q < 1 ? String(length * (1 - q)) : "";
  } else if (step.kind === "fill") {
    el.style.opacity = String(q);
  } else {
    el.style.opacity = q > 0 ? "1" : "0";
  }
}

function tipOf({ el, step, length }: Part, q: number): [number, number] {
  if (step.kind === "line") {
    const p = el.getPointAtLength(length * q);
    return [p.x, p.y];
  }
  if (step.kind === "fill") {
    // Small ovals, the way solid black is packed in.
    const a = q * Math.PI * 2 * Math.max(2, step.reach / 5);
    return [
      step.at[0] + Math.cos(a) * step.reach * 0.6,
      step.at[1] + (q - 0.5) * step.reach * 1.2 + Math.sin(a) * 2,
    ];
  }
  return step.at;
}

/**
 * Draws the marks inside `group` from the first to the last, with the needle on the end of the
 * line. `move` gets the tip on every frame, null when the needle has left. Returns a stop function
 * that leaves the finished drawing behind.
 */
export function ink(group: SVGGElement, steps: Step[], move: (tip: Tip | null) => void) {
  const paths = [...group.querySelectorAll("path")];
  let sum = 0;
  const parts: Part[] = paths.map((el, i) => {
    const step = steps[i];
    const length = step.kind === "line" ? el.getTotalLength() : 0;
    const cost =
      step.kind === "line" ? length + 14 : step.kind === "fill" ? 20 + step.reach * 4 : 9;
    const from = sum;
    sum += cost;
    return { el, step, length, from, to: sum };
  });
  const lasts = Math.min(4200, Math.max(2400, sum * 7));
  for (const part of parts) show(part, 0);

  let frame = 0;
  let start = 0;
  let before = 0;
  let current = 0;
  let [lastX, lastY] = tipOf(parts[0], 0);
  // What is left of the hop from the end of one line to the start of the next.
  let hopX = 0;
  let hopY = 0;

  const done = () => {
    cancelAnimationFrame(frame);
    for (const part of parts) {
      show(part, 1);
      part.el.style.opacity = "";
    }
    move(null);
  };

  const tick = (now: number) => {
    if (!start) {
      start = now;
      before = now;
    }
    const t = Math.min(1, (now - start) / lasts);
    // An even hand with a soft start and stop.
    const at = sum * (0.7 * t + 0.3 * smooth(t));
    while (current < parts.length - 1 && at >= parts[current].to) {
      show(parts[current], 1);
      current += 1;
      const [x, y] = tipOf(parts[current], 0);
      hopX = lastX - x;
      hopY = lastY - y;
    }
    const part = parts[current];
    const q = Math.min(1, (at - part.from) / (part.to - part.from));
    show(part, t === 1 ? 1 : Math.max(q, 0.001));
    const fade = Math.exp(-(now - before) / 45);
    before = now;
    hopX *= fade;
    hopY *= fade;
    const [x, y] = tipOf(part, q);
    lastX = x + hopX;
    lastY = y + hopY;
    move({ x: lastX, y: lastY, lift: Math.min(1, Math.hypot(hopX, hopY) / 20) });
    if (t < 1) frame = requestAnimationFrame(tick);
    else done();
  };
  frame = requestAnimationFrame(tick);
  return done;
}
