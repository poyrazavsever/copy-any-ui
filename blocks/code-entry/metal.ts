/*
 * The weight of the type. Every block is a body with a place to stand (`to`); lengths are in block
 * widths and times in seconds, so it feels the same on a phone and on a big screen.
 */

export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  to: number;
  wait: number;
  show: number;
  mode: "fall" | "stand" | "lift" | "fly";
};

export type Stick = { x: number; vx: number; y: number; v: number };

const GRAVITY = 44;
const FROM = -2.1;

export function drop(x: number, wait: number, landed: boolean): Body {
  // Each block starts with its own small lean, so six in a row never look copied.
  const lean = Math.sin(x * 12.9) * 9;
  return {
    x,
    y: landed ? 0 : FROM,
    vx: 0,
    vy: 0,
    turn: landed ? 0 : lean,
    spin: 0,
    to: x,
    wait,
    show: landed ? 1 : 0,
    mode: landed ? "stand" : "fall",
  };
}

/** Picked out of the stick by hand. */
export function lift(b: Body) {
  b.mode = "lift";
  b.wait = 0;
  b.vy = -7;
}

/** Shaken loose: up, sideways, and off the bottom of the page. */
export function fling(b: Body, i: number) {
  b.mode = "fly";
  b.wait = i * 0.028;
  b.vy = -10.5 - ((i * 7) % 5) * 0.75;
  b.vx = (i - 2.5) * 1.25 + (((i * 5) % 3) - 1) * 0.7;
  b.spin = (i % 2 ? 1 : -1) * (170 + ((i * 11) % 7) * 42);
}

export function step(bodies: Map<number, Body>, stick: Stick, dt: number) {
  const gone: number[] = [];
  let awake = false;
  const n = 3;
  const h = dt / n;
  for (let k = 0; k < n; k++) {
    for (const [id, b] of bodies) {
      if (b.wait > 0) {
        b.wait -= h;
        awake = true;
        continue;
      }
      if (b.mode === "fly") {
        b.vy += GRAVITY * 0.72 * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.turn += b.spin * h;
        awake = true;
        if (b.y > 16 && !gone.includes(id)) gone.push(id);
        continue;
      }
      if (b.mode === "lift") {
        b.y += b.vy * h;
        b.show -= h * 6.5;
        awake = true;
        if (b.show <= 0) {
          b.show = 0;
          if (!gone.includes(id)) gone.push(id);
        }
        continue;
      }
      if (b.mode === "fall") {
        b.show = Math.min(1, b.show + h * 14);
        b.vy += GRAVITY * h;
        b.y += b.vy * h;
        if (b.y >= 0) {
          b.y = 0;
          if (b.vy > 3) {
            // The hit: the neighbours get out of the way and the stick gives a little.
            for (const o of bodies.values()) {
              const d = o.to - b.to;
              if (o === b || o.mode !== "stand") continue;
              const near = Math.max(0, 1 - Math.abs(d) / 3.4);
              o.vx += Math.sign(d) * near * 3.1 * (b.vy / 13);
              o.spin += Math.sign(d) * near * 42 * (b.vy / 13);
            }
            stick.v += b.vy * 0.16;
            b.spin = -b.turn * 16;
            b.vy *= -0.24;
          } else {
            b.vy = 0;
            b.mode = "stand";
          }
        }
      }
      b.vx += ((b.to - b.x) * 460 - b.vx * 23) * h;
      b.x += b.vx * h;
      if (b.mode === "stand" || b.y > -0.3) {
        b.spin += (-b.turn * 620 - b.spin * 26) * h;
        b.turn += b.spin * h;
      }
      const still =
        b.mode === "stand" &&
        Math.abs(b.to - b.x) + Math.abs(b.vx) * 0.05 < 0.0008 &&
        Math.abs(b.turn) + Math.abs(b.spin) * 0.05 < 0.03;
      if (still) {
        b.x = b.to;
        b.turn = b.vx = b.spin = 0;
      } else awake = true;
    }
    stick.v += (-stick.y * 520 - stick.v * 24) * h;
    stick.y += stick.v * h;
    stick.vx += (-stick.x * 1500 - stick.vx * 17) * h;
    stick.x += stick.vx * h;
  }
  if (
    Math.abs(stick.y) + Math.abs(stick.x) + (Math.abs(stick.v) + Math.abs(stick.vx)) * 0.03 <
    0.001
  )
    stick.x = stick.y = stick.v = stick.vx = 0;
  else awake = true;
  return { awake, gone };
}
