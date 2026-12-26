/*
 * The weight of the thing. Every drawer is a mass on a spring with two hard stops; the cookies in
 * it feel each pull and each stop, run into one another and come to rest.
 */

export type Body = {
  el: HTMLElement;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  r: number;
};
export type Slide = {
  slot: HTMLElement;
  at: number;
  speed: number;
  goal: number;
  held: boolean;
  shake: number;
  width: number;
  depth: number;
  bodies: Body[];
};

const PULL = 52;
const DRAG = 6.5;
const STEP = 1 / 240;

/** One step of a drawer. Gives back how hard it hit a stop, 0 if it did not. */
function slideStep(d: Slide): number {
  const before = d.speed;
  let hit = 0;
  if (!d.held) {
    d.speed += ((d.goal - d.at) * PULL - d.speed * DRAG) * STEP;
    d.at += d.speed * STEP;
  }
  if (d.at < 0 || d.at > d.depth) {
    d.at = d.at < 0 ? 0 : d.depth;
    hit = Math.abs(d.speed);
    d.speed *= -0.22;
  }
  /* What the tray gains the cookies lose: they would rather stay where they are. */
  const jolt = Math.max(-420, Math.min(420, (d.speed - before) * 0.8));
  for (const b of d.bodies) b.vy -= jolt;
  return hit;
}

function bodiesStep(d: Slide) {
  const slow = Math.exp(-STEP * 3.4);
  for (const b of d.bodies) {
    b.vx *= slow;
    b.vy *= slow;
    const v = Math.hypot(b.vx, b.vy);
    const grip = Math.min(v, 90 * STEP);
    if (v) {
      b.vx -= (b.vx / v) * grip;
      b.vy -= (b.vy / v) * grip;
    }
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    b.turn += ((b.vx + b.vy * 0.35) / b.r) * STEP;
    if (b.x < b.r) {
      b.x = b.r;
      b.vx = Math.abs(b.vx) * 0.45;
    } else if (b.x > d.width - b.r) {
      b.x = d.width - b.r;
      b.vx = -Math.abs(b.vx) * 0.45;
    }
    if (b.y < b.r) {
      b.y = b.r;
      b.vy = Math.abs(b.vy) * 0.45;
    } else if (b.y > d.depth - b.r) {
      b.y = d.depth - b.r;
      b.vx += b.vy * 0.12 * (b.x > d.width / 2 ? -1 : 1);
      b.vy = -Math.abs(b.vy) * 0.42;
    }
  }
  for (let i = 0; i < d.bodies.length; i++)
    for (let k = i + 1; k < d.bodies.length; k++) {
      const a = d.bodies[i];
      const b = d.bodies[k];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const gap = Math.hypot(dx, dy) || 1;
      const over = a.r + b.r - gap;
      if (over <= 0) continue;
      const nx = dx / gap;
      const ny = dy / gap;
      a.x -= (nx * over) / 2;
      a.y -= (ny * over) / 2;
      b.x += (nx * over) / 2;
      b.y += (ny * over) / 2;
      const push = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (push < 0) {
        const j = push * 0.72;
        a.vx += j * nx;
        a.vy += j * ny;
        b.vx -= j * nx;
        b.vy -= j * ny;
      }
    }
}

/** Runs all drawers until nothing moves any more. `knock` hears every stop. */
export function engine(slides: Slide[], knock: (index: number, force: number) => void) {
  let frame = 0;
  let last = 0;
  let rest = 0;

  const draw = () => {
    for (const d of slides) {
      d.slot.style.setProperty("--p", `${d.at.toFixed(2)}px`);
      d.slot.style.setProperty("--shake", `${d.shake.toFixed(3)}deg`);
      for (const b of d.bodies)
        b.el.style.transform = `translate(${(b.x - b.homeX).toFixed(2)}px, ${(b.y - b.homeY).toFixed(2)}px) rotate(${b.turn.toFixed(3)}rad)`;
    }
  };

  const tick = (now: number) => {
    frame = 0;
    rest += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (rest >= STEP) {
      rest -= STEP;
      slides.forEach((d, i) => {
        const hit = slideStep(d);
        if (hit > 60) knock(i, hit);
        bodiesStep(d);
      });
    }
    let busy = false;
    for (const d of slides) {
      d.shake *= -0.72;
      if (Math.abs(d.shake) < 0.02) d.shake = 0;
      if (!d.held && Math.abs(d.goal - d.at) < 0.15 && Math.abs(d.speed) < 3) {
        d.at = d.goal;
        d.speed = 0;
      } else busy = true;
      if (d.shake) busy = true;
      for (const b of d.bodies) if (Math.abs(b.vx) + Math.abs(b.vy) > 1.5) busy = true;
    }
    draw();
    if (busy) wake();
  };

  const wake = () => {
    if (frame || document.hidden) return;
    last = performance.now() - 8;
    frame = requestAnimationFrame(tick);
  };
  document.addEventListener("visibilitychange", wake);

  return {
    wake,
    draw,
    stop: () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
