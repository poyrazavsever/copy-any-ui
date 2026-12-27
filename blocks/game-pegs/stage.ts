import { holes } from "./rules";

/*
 * Everything that moves on the board. Lengths are thousandths of the board's width, written as cqw,
 * so nothing has to be measured again when the page changes size. The loop only runs while
 * something is still on its way.
 */

export const PITCH = 108;
export const RADIUS = 42;
export const GROOVE = 442;

export type Peg = { id: number; hole: number; slot: number };

export const spot = (hole: number) => ({
  x: 500 + (holes[hole].c - 3) * PITCH,
  y: 500 + (holes[hole].r - 3) * PITCH,
});

/** The taken pegs line up clockwise from the bottom; 31 of them close the ring. */
const TURN = (Math.PI * 2) / 31;
const slotAngle = (slot: number) => Math.PI / 2 + slot * TURN;
const rim = (a: number) => ({ x: 500 + Math.cos(a) * GROOVE, y: 500 + Math.sin(a) * GROOVE });

type Pose = {
  x: number;
  y: number;
  /** Height over the board, 0 to 1. */
  z: number;
  /** Squash: above 0 is flat, below 0 is stretched. */
  q: number;
  /** Direction of the stretch, and how far the ball has rolled. */
  way: number;
  roll: number;
};
type Body = {
  el: HTMLElement;
  ball: HTMLElement;
  twist: HTMLElement;
  shade: HTMLElement;
  pose: Pose;
  peg: Peg;
  move?: { from: number; time: number; step: (s: number) => void };
  lean: { x: number; y: number; vx: number; vy: number };
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const glide = (v: number) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2);
const slow = (v: number) => 1 - (1 - v) ** 2.4;

export function makeStage(root: HTMLElement) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const bodies = new Map<number, Body>();
  let frame = 0;
  let last = 0;
  let party = 0;
  let held: { id: number; x: number; y: number } | null = null;

  const write = (b: Body) => {
    const { x, y, z, q, way, roll } = b.pose;
    const { x: lx, y: ly } = b.lean;
    const size = 1 + z * 0.3;
    b.el.style.transform = `translate(${(x / 10).toFixed(3)}cqw, ${(y / 10).toFixed(3)}cqw)`;
    b.el.style.zIndex = z > 0.02 ? "3" : held?.id === b.peg.id ? "2" : "1";
    const far = Math.min(1, Math.hypot(lx, ly) / RADIUS);
    const turn = far > 0.02 ? Math.atan2(ly, lx) : way;
    const long = 1 - q + far * 0.16;
    const wide = 1 + q * 0.7 - far * 0.04;
    b.ball.style.transform = `translate(${(lx / 10).toFixed(3)}cqw, ${((ly - z * 58) / 10).toFixed(3)}cqw) rotate(${turn.toFixed(3)}rad) scale(${(size * long).toFixed(4)}, ${(size * wide).toFixed(4)}) rotate(${(-turn).toFixed(3)}rad)`;
    b.twist.style.transform = `rotate(${roll.toFixed(3)}rad)`;
    b.shade.style.transform = `translate(${(z * 3.4 - lx * 0.02).toFixed(3)}cqw, ${(z * 5 - ly * 0.02).toFixed(3)}cqw) scale(${(1 + z * 0.24).toFixed(3)})`;
    b.shade.style.opacity = (1 - z * 0.5).toFixed(3);
  };

  const loop = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    let busy = false;
    for (const b of bodies.values()) {
      let moved = false;
      if (b.move) {
        const v = clamp((now - b.move.from) / b.move.time);
        if (now >= b.move.from) b.move.step(v);
        if (v >= 1) b.move = undefined;
        moved = true;
      }
      const l = b.lean;
      const aim = held?.id === b.peg.id ? held : { x: 0, y: 0 };
      l.vx += ((aim.x - l.x) * 420 - l.vx * 17) * dt;
      l.vy += ((aim.y - l.y) * 420 - l.vy * 17) * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      const rest =
        Math.abs(aim.x - l.x) + Math.abs(aim.y - l.y) + (Math.abs(l.vx) + Math.abs(l.vy)) * 0.05 <
        0.1;
      if (rest) Object.assign(l, { x: aim.x, y: aim.y, vx: 0, vy: 0 });
      if (moved || !rest || l.x || l.y) write(b);
      if (b.move || !rest) busy = true;
    }
    frame = busy ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const home = (p: Peg) => (p.hole < 0 ? rim(slotAngle(p.slot)) : spot(p.hole));

  /** A hop from wherever the peg is now: crouch, arc, land, and shake it off. */
  const hop = (b: Body, to: { x: number; y: number }, wait: number, high: number, time = 560) => {
    const a = { ...b.pose };
    const way = Math.atan2(to.y - a.y, to.x - a.x);
    const spin = Math.hypot(to.x - a.x, to.y - a.y) / RADIUS / 2;
    b.move = {
      from: performance.now() + wait,
      time,
      step: (v) => {
        const p = b.pose;
        const crouch = clamp(v / 0.13);
        const fly = clamp((v - 0.13) / 0.52);
        const land = clamp((v - 0.65) / 0.35);
        const on = glide(fly) * 0.5 + fly * 0.5;
        p.x = a.x + (to.x - a.x) * on;
        p.y = a.y + (to.y - a.y) * on;
        p.z = Math.max(a.z * (1 - fly), 4 * high * fly * (1 - fly));
        p.way = way;
        p.roll = a.roll + spin * on;
        if (land > 0) p.q = 0.24 * Math.cos(land * 11) * (1 - land) ** 2;
        else if (fly > 0) p.q = -0.17 * Math.sin(Math.PI * fly) + 0.24 * fly ** 8;
        else p.q = 0.16 * Math.sin((crouch * Math.PI) / 2);
      },
    };
  };

  /** Pushed out by the jump: over the others into the groove, then along it to the end of the row. */
  const away = (b: Body, slot: number, wait: number) => {
    const a = { ...b.pose };
    const end = slotAngle(slot);
    let into = Math.atan2(a.y - 500, a.x - 500);
    while (into < end + 0.35) into += Math.PI * 2;
    if (into > Math.PI / 2 + Math.PI * 2) into = Math.min(end + 0.7, Math.PI * 2.5);
    into = Math.max(into, end);
    const drop = rim(into);
    const arc = into - end;
    const rolling = arc ? 260 + 520 * Math.sqrt(arc) : 0;
    const flight = 400;
    const total = flight + rolling + 160;
    b.move = {
      from: performance.now() + wait,
      time: total,
      step: (v) => {
        const ms = v * total;
        const p = b.pose;
        const f = clamp(ms / flight);
        if (f < 1) {
          p.x = a.x + (drop.x - a.x) * f;
          p.y = a.y + (drop.y - a.y) * f;
          p.z = 4 * 0.5 * f * (1 - f);
          p.q = f < 0.2 ? 0.3 * (1 - f / 0.2) : 0;
          p.roll = a.roll + f * 4;
          return;
        }
        const g = rolling ? slow(clamp((ms - flight) / rolling)) : 1;
        const back = clamp((ms - flight - rolling) / 160);
        const angle = into - arc * g + 0.028 * Math.sin(back * Math.PI);
        const q = rim(angle);
        p.x = q.x;
        p.y = q.y;
        p.z = 0;
        p.q = 0;
        p.roll = a.roll + 4 - ((into - angle) * GROOVE) / RADIUS;
      },
    };
  };

  const land = (b: Body) => {
    b.move = undefined;
    Object.assign(b.pose, home(b.peg), { z: 0, q: 0 });
    write(b);
  };

  return {
    /** Tells the stage where every peg belongs now; it finds the way there by itself. */
    sync(pegs: Peg[], how: "jump" | "back" | "set") {
      const seen = new Set<number>();
      clearTimeout(party);
      let late = 0;
      for (const peg of pegs) {
        const el = root.querySelector<HTMLElement>(`[data-peg="${peg.id}"]`);
        if (!el) continue;
        seen.add(peg.id);
        let b = bodies.get(peg.id);
        if (!b || b.el !== el) {
          const [shade, ball] = el.children as unknown as HTMLElement[];
          b = {
            el,
            ball,
            shade,
            twist: ball.querySelector<HTMLElement>("[data-twist]") ?? ball,
            pose: { ...home(peg), z: 0, q: 0, way: 0, roll: peg.id * 1.3 },
            peg,
            lean: { x: 0, y: 0, vx: 0, vy: 0 },
          };
          bodies.set(peg.id, b);
          write(b);
          continue;
        }
        const was = b.peg;
        b.peg = peg;
        if (was.hole === peg.hole && was.slot === peg.slot) continue;
        if (calm.matches) land(b);
        else if (peg.hole < 0 && how === "jump") away(b, peg.slot, 230);
        else if (how === "jump") hop(b, home(peg), 0, 0.62);
        else hop(b, home(peg), how === "set" ? late++ * 22 : 0, 0.5, 520);
      }
      for (const id of bodies.keys()) if (!seen.has(id)) bodies.delete(id);
      wake();
    },
    /** The picked peg leans towards a point on the board, given in thousandths. */
    lean(id: number, x: number, y: number) {
      const b = bodies.get(id);
      if (!b || calm.matches) return;
      const c = home(b.peg);
      const far = Math.hypot(x - c.x, y - c.y);
      const pull = far < 6 ? 0 : 34 * (1 - Math.exp(-far / 90));
      held = {
        id,
        x: far ? ((x - c.x) / far) * pull : 0,
        y: far ? ((y - c.y) / far) * pull : 0,
      };
      wake();
    },
    drop() {
      if (!held) return;
      held = null;
      wake();
    },
    /** A peg that cannot go anywhere shakes its head. */
    refuse(id: number) {
      const b = bodies.get(id);
      if (!b || calm.matches) return;
      b.lean.vx = 520;
      wake();
    },
    /** One left: the row in the groove hops once around. */
    cheer() {
      if (calm.matches) return;
      clearTimeout(party);
      party = window.setTimeout(() => {
        for (const b of bodies.values()) {
          if (b.peg.hole < 0) hop(b, home(b.peg), b.peg.slot * 45, 0.45, 620);
        }
        wake();
      }, 1700);
    },
    stop() {
      clearTimeout(party);
      cancelAnimationFrame(frame);
      frame = 0;
      bodies.clear();
    },
  };
}

export type Stage = ReturnType<typeof makeStage>;
