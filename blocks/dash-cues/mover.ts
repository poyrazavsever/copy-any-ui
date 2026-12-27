import { type Bar, barNames, castNames, lampNames, type Picture, trims } from "./show";

type Channel = {
  x: number;
  v: number;
  from: number;
  speed: number;
  to: number;
  start: number;
  time: number;
};
export type Values = Record<string, number>;

export function valuesOf(p: Picture): Values {
  const out: Values = {};
  for (const b of barNames) out[b] = p.bars[b] ? trims[b].in : trims[b].out;
  for (const l of lampNames) out[l] = p.lamps[l];
  for (const c of castNames) out[c] = p.cast[c];
  return out;
}

/** Seconds a channel needs. A heavy bar takes longer than a light one, a person walks at one pace. */
function timeFor(name: string, way: number) {
  if (name in trims) return 2.1 + trims[name as Bar].load / 95;
  if ((castNames as readonly string[]).includes(name)) return 0.6 + Math.abs(way) / 210;
  return 2.4;
}

/**
 * Runs every bar, lamp and person. Each move is a fifth order curve that starts from the present
 * place and speed, so a cue may be taken back half way and nothing jumps.
 */
export class Mover {
  private channels: Record<string, Channel> = {};
  private frame = 0;
  private last = 0;
  private clock = 0;

  constructor(
    start: Values,
    private paint: (values: Values, moving: Set<string>) => void,
    private still: boolean,
  ) {
    for (const [name, x] of Object.entries(start))
      this.channels[name] = { x, v: 0, from: x, speed: 0, to: x, start: 0, time: 0 };
  }

  go(target: Values, back = false) {
    const moves = Object.entries(target).filter(([n, to]) => this.channels[n].to !== to);
    const plan = moves.map(([name, to]) => {
      const c = this.channels[name];
      const time = timeFor(name, to - c.x);
      // Pieces leave first, the next ones follow into the free space.
      const comesIn = back ? to < c.x : to > c.x;
      const wait = name in trims && comesIn ? 0.7 : 0;
      return { c, to, time, wait };
    });
    const whole = Math.max(0, ...plan.map((p) => p.wait + p.time));
    for (const { c, to, time, wait } of plan) {
      // Backwards the same film runs the other way, so what came last leaves first.
      const lead = back ? whole - wait - time : wait;
      Object.assign(c, { from: c.x, speed: c.v, to, time, start: this.clock + lead });
      if (this.still) Object.assign(c, { x: to, v: 0, time: 0 });
    }
    if (this.still) this.paint(this.values(), new Set());
    else if (!this.frame) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private values() {
    return Object.fromEntries(Object.entries(this.channels).map(([n, c]) => [n, c.x]));
  }

  private tick = (now: number) => {
    // A slow or sleeping tab loses frames, never part of the move.
    this.clock += this.last ? Math.min(0.1, (now - this.last) / 1000) : 0;
    this.last = now;
    const moving = new Set<string>();
    let busy = false;
    for (const [name, c] of Object.entries(this.channels)) {
      if (!c.time) continue;
      busy = true;
      const since = this.clock - c.start;
      if (since < 0) {
        // Caught in full flight and told to wait: brake softly instead of stopping dead.
        if (Math.abs(c.v) > 0.01) {
          c.start = this.clock;
        }
        continue;
      }
      const u = Math.min(1, since / c.time);
      const d = c.to - c.from;
      const s = c.speed * c.time;
      const u2 = u * u;
      const u3 = u2 * u;
      c.x =
        c.from +
        s * u +
        (10 * d - 6 * s) * u3 +
        (-15 * d + 8 * s) * u3 * u +
        (6 * d - 3 * s) * u3 * u2;
      c.v =
        (s +
          3 * (10 * d - 6 * s) * u2 +
          4 * (-15 * d + 8 * s) * u3 +
          5 * (6 * d - 3 * s) * u2 * u2) /
        c.time;
      if (u === 1) Object.assign(c, { x: c.to, v: 0, time: 0 });
      else moving.add(name);
    }
    this.paint(this.values(), moving);
    this.frame = busy ? requestAnimationFrame(this.tick) : 0;
  };
}
