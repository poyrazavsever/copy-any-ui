import type { Sheet } from "./draw";
import { add, aim, clamp, dot, mix, type Q4, slerp, smooth, unit, type V3 } from "./space";

/** Where a new sheet waits: a corner is already on its way, so you see what to do. */
export const WAITING = 0.29;

const PULL = 1500;
/** The speed at which the wings carry exactly the paper. */
const TRIM = 720;
const SLOWEST = 640;
const FASTEST = 1700;
/** At most this many planes stay beside the button, fewer where the screen is narrow. */
const MOST = 3;
/** How far apart they lie, in millimetres of paper. */
const APART = 312;

const FLAT = aim([0.13, 1, -0.36], [-0.12, 0.36, 1]);
const READY = aim([0.92, 0.3, 0.3], [-0.3, 0.66, 0.68]);
const PARKED = aim([0.95, 0.03, 0.3], [-0.06, 0.72, 0.7]);

export type Spot = { x: number; y: number; size: number };
type Point = [number, number];

type Flight = {
  sheet: Sheet;
  /** 1 to the right, -1 to the left. */
  way: 1 | -1;
  speed: number;
  climb: number;
  looping: boolean;
  turned: number;
  time: number;
  at: Point;
  /** The approach, once it has seen where to land. */
  land?: {
    from: V3;
    pull: V3;
    to: V3;
    end: V3;
    bow: number;
    time: number;
    long: number;
    turn: Q4;
    size: number;
  };
};

/** The pose while folding: from facing you to lying in the hand, nose forward. */
const pose = (p: number) => slerp(FLAT, READY, smooth((p - 0.845) / 0.15));

export class Desk {
  /** The sheet in work. Null while it is in the air. */
  sheet: Sheet;
  goal = WAITING;
  /** Set while a new sheet is still falling: how far it should fold itself. */
  next = WAITING;
  flight: Flight | null = null;
  parked: Sheet[] = [];
  held: { by: Point; at: Point } | null = null;
  private speed = 0;
  private drop = 1;
  private lean = 0;
  private stage: Spot = { x: 0, y: 0, size: 1 };
  private pad: Spot = { x: 0, y: 0, size: 1 };
  private kept = 1;

  constructor(private landed: () => void) {
    this.sheet = this.fresh(WAITING);
  }

  private fresh(p: number): Sheet {
    return {
      p,
      at: [this.stage.x, this.stage.y, 0],
      turn: pose(p),
      size: this.stage.size,
      high: 70,
      show: 1,
    };
  }

  /** `room` is the free width to the right of the first place. */
  place(stage: Spot, pad: Spot, room: number) {
    this.stage = stage;
    this.pad = pad;
    this.kept = clamp(1 + Math.floor(room / (pad.size * APART)), 1, MOST);
    this.sheet.size = stage.size;
    this.sheet.at = [stage.x, stage.y, 0];
    this.parked.forEach((s, i) => {
      const spot = this.slot(this.back(i));
      s.at = [spot.x, spot.y, 0];
      s.size = spot.size;
    });
  }

  /** Which place a plane has. They all move up one as soon as the next comes in to land. */
  private back(i: number) {
    return this.parked.length - 1 - i + (this.flight?.land ? 1 : 0);
  }

  /** The newest plane lies beside the button, older ones further along. */
  private slot(back: number): Spot {
    const { x, y, size } = this.pad;
    return { x: x + back * size * APART, y, size };
  }

  get ready() {
    return !this.flight && this.drop >= 1 && this.goal === 1 && this.sheet.p > 0.996;
  }
  get away() {
    return !!this.flight || this.drop < 1;
  }
  get still() {
    return (
      !this.flight &&
      !this.held &&
      this.drop >= 1 &&
      Math.abs(this.goal - this.sheet.p) < 0.0005 &&
      Math.abs(this.speed) < 0.001 &&
      Math.abs(this.lean) < 0.001 &&
      Math.hypot(this.sheet.at[0] - this.stage.x, this.sheet.at[1] - this.stage.y) < 0.3 &&
      this.parked.every((s, i) => this.settled(s, i))
    );
  }
  private settled(s: Sheet, i: number) {
    const back = this.back(i);
    const spot = this.slot(back);
    return back >= this.kept ? s.show < 0.01 : Math.hypot(s.at[0] - spot.x, s.at[1] - spot.y) < 0.3;
  }

  get sheets() {
    // The last to be drawn lies on top.
    const work = this.flight || this.drop >= 0 ? [this.flight?.sheet ?? this.sheet] : [];
    return [...this.parked, ...work];
  }

  /** Everything at its end, for people who asked for less movement. */
  settle() {
    this.sheet.p = this.goal;
    this.sheet.turn = pose(this.goal);
  }
  landNow() {
    const spot = this.slot(0);
    this.park({
      ...this.sheet,
      p: 1,
      turn: PARKED,
      at: [spot.x, spot.y, 0],
      size: spot.size,
      high: 9,
    });
    this.parked.forEach((s, i) => {
      const own = this.slot(this.back(i));
      s.at = [own.x, own.y, 0];
    });
    this.parked = this.parked.slice(-this.kept);
    this.goal = WAITING;
    this.sheet = this.fresh(WAITING);
  }

  private park(sheet: Sheet) {
    this.parked.push(sheet);
    this.landed();
  }

  /** `vx` and `vy` in pixels a second, y counted down as the finger moves. */
  throw(vx: number, vy: number) {
    if (this.away) return;
    this.held = null;
    const speed = clamp(Math.hypot(vx, vy), SLOWEST, FASTEST);
    const way = vx < -Math.abs(vy) * 0.25 ? -1 : 1;
    const climb = Math.atan2(-vy, Math.max(1, Math.abs(vx)));
    // Nose well up and some speed, and it goes right over.
    const looping = climb > 0.6 && speed > 720;
    this.flight = {
      sheet: this.sheet,
      way,
      speed: looping ? Math.max(1300, speed) : speed,
      climb: clamp(climb, -0.7, 1.35),
      looping,
      turned: 0,
      time: 0,
      at: [this.sheet.at[0], this.sheet.at[1]],
    };
  }

  step(dt: number) {
    if (this.flight) this.fly(this.flight, dt);
    else this.work(dt);
    this.parked.forEach((s, i) => {
      const back = this.back(i);
      const spot = this.slot(back);
      const k = 1 - Math.exp(-dt * 7);
      s.at = [mix(s.at[0], spot.x, k), mix(s.at[1], spot.y, k), 0];
      if (back >= this.kept) s.show = Math.max(0, s.show - dt * 2);
    });
    if (this.parked.length > this.kept && this.parked[0].show <= 0) this.parked.shift();
  }

  private work(dt: number) {
    const s = this.sheet;
    if (this.drop < 1) {
      // A sheet falls the way sheets do: from side to side, slower than you expect.
      this.drop = Math.min(1, this.drop + dt / 1.15);
      const d = Math.max(0, this.drop);
      const left = 1 - d;
      const swing = Math.sin(d * 9.5) * left;
      s.at = [
        this.stage.x + swing * 90,
        this.stage.y - left ** 1.7 * (this.stage.y + 190 * this.stage.size),
        0,
      ];
      s.turn = slerp(
        FLAT,
        aim([0.5, 0.9, 0.5], [-0.3, 0.5, 0.8]),
        clamp(swing * 0.8 + left * 0.35, -0.6, 1),
      );
      s.high = 70 + left * 160;
      s.p = 0;
      this.goal = 0;
      if (this.drop >= 1) {
        this.goal = this.next;
        this.next = WAITING;
      }
      return;
    }
    // A stiff spring, so the paper follows the finger with a little weight.
    const steps = Math.max(1, Math.ceil(dt * 240));
    for (let i = 0; i < steps; i++) {
      const t = dt / steps;
      this.speed += ((this.goal - s.p) * 150 - this.speed * 24) * t;
      s.p = clamp(s.p + this.speed * t);
    }
    if (Math.abs(this.goal - s.p) < 0.0004 && Math.abs(this.speed) < 0.004) {
      s.p = this.goal;
      this.speed = 0;
    }
    const k = 1 - Math.exp(-dt * (this.held ? 26 : 9));
    const [x, y] = this.held ? this.held.at : [this.stage.x, this.stage.y];
    const before = s.at[0];
    s.at = [mix(s.at[0], x, k), mix(s.at[1], y, k), 0];
    const pushed = clamp(((s.at[0] - before) / Math.max(dt, 0.001)) * 0.0004, -0.5, 0.5);
    this.lean = mix(this.lean, pushed, 1 - Math.exp(-dt * 10));
    if (Math.abs(this.lean) < 0.0008) this.lean = 0;
    s.turn = slerp(pose(s.p), PARKED, this.lean * 0.6);
    s.high = mix(s.high, this.held ? 120 : 70, 1 - Math.exp(-dt * 8));
  }

  private fly(f: Flight, dt: number) {
    f.time += dt;
    const s = f.sheet;
    if (f.land) {
      this.approach(f, f.land, dt);
      return;
    }
    const steps = Math.max(1, Math.ceil(dt * 240));
    for (let i = 0; i < steps; i++) {
      const t = dt / steps;
      // Lift grows with the square of the speed and bends the path up, weight bends it down.
      const lift = Math.min((f.speed / TRIM) ** 2, f.looping ? 4.4 : 1.35);
      const bend = (PULL / f.speed) * (lift - Math.cos(f.climb));
      f.speed += (-PULL * Math.sin(f.climb) - 0.16 * f.speed * (f.speed / TRIM)) * t;
      f.speed = Math.max(300, f.speed);
      f.climb += bend * t;
      f.turned += bend * t;
      if (f.looping && f.climb > Math.PI * 2 - 0.35) {
        f.climb -= Math.PI * 2;
        f.looping = false;
      }
      f.at[0] += Math.cos(f.climb) * f.speed * f.way * t;
      f.at[1] -= Math.sin(f.climb) * f.speed * t;
    }
    const nose: V3 = [Math.cos(f.climb) * f.way, Math.sin(f.climb), 0.16];
    const up: V3 = [-Math.sin(f.climb) * f.way, Math.cos(f.climb), 0.55];
    s.turn = slerp(s.turn, aim(nose, up), 1 - Math.exp(-dt * 16));
    s.at = [f.at[0], f.at[1], 0];
    s.high = mix(s.high, 260, 1 - Math.exp(-dt * 3));
    s.size = mix(s.size, this.stage.size * 0.72, 1 - Math.exp(-dt * 1.4));

    const out = f.at[0] < -80 || f.at[0] > this.pad.x + 60 || f.at[1] > this.pad.y - 40;
    if (f.looping && !out) return;
    if (f.time < 0.34 && !out) return;
    const spot = this.slot(0);
    const from: V3 = [f.at[0], f.at[1], 0];
    const to: V3 = [spot.x, spot.y, 0];
    const pull: V3 = [Math.cos(f.climb) * f.speed * f.way, -Math.sin(f.climb) * f.speed, 0];
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // Too high above the button, or on the wrong side of it: it comes down in one wide turn.
    const back = f.way < 0 || to[0] - from[0] < Math.max(260, (to[1] - from[1]) * 0.62);
    // The wide turn brings its own way to the side.
    if (back && f.way > 0) pull[0] *= 0.4;
    f.land = {
      from,
      pull,
      to,
      end: [back ? 200 : 1000, 90, 0],
      bow: back ? clamp(this.stage.size * 160, 110, 330) : 0,
      time: 0,
      long: back ? 2.7 : clamp(far / 560, 1.15, 2.1),
      turn: s.turn,
      size: s.size,
    };
  }

  private approach(f: Flight, l: NonNullable<Flight["land"]>, dt: number) {
    const s = f.sheet;
    l.time = Math.min(1, l.time + dt / l.long);
    // Slows to nothing at the end, as paper does on a table.
    const ease = 1.7;
    const place = (time: number): V3 => {
      const t = 1 - (1 - time) ** ease;
      const [t2, t3] = [t * t, t * t * t];
      const k = l.long / ease;
      const o = [0, 1, 2].map(
        (i) =>
          (2 * t3 - 3 * t2 + 1) * l.from[i] +
          (t3 - 2 * t2 + t) * l.pull[i] * k +
          (3 * t2 - 2 * t3) * l.to[i] +
          (t3 - t2) * l.end[i] * k * 0.8,
      ) as V3;
      const round = t * Math.PI * 2;
      if (f.way > 0) {
        // Once round: off to the right, towards you, back to the left and in again.
        o[0] += l.bow * Math.sin(round) * (1 - 0.35 * t);
        o[2] += l.bow * 0.7 * (1 - Math.cos(round));
      } else {
        // Thrown to the left it needs only half a turn.
        o[0] -= l.bow * Math.sin(round / 2);
        o[2] -= l.bow * 0.5 * Math.sin(round);
      }
      return o;
    };
    const now = place(l.time);
    const next = place(Math.min(1, l.time + 0.012));
    const near = smooth((l.time - 0.5) / 0.42);
    const way = add(next, now, -1);
    if (Math.hypot(...way) > 0.2) {
      const nose = unit([way[0], -way[1], way[2] + Math.hypot(...way) * 0.16]);
      // It banks into the turn.
      const bank = dot(nose, [0, 0, 1]) * 0.5;
      const flying = aim(nose, [bank, 0.86, 0.55]);
      const caught = 1 - Math.exp(-dt * 9);
      l.turn = slerp(l.turn, flying, caught);
    }
    s.turn = slerp(l.turn, PARKED, near);
    s.at = now;
    s.size = mix(l.size, this.pad.size, smooth(l.time / 0.85));
    s.high = mix(s.high, mix(200, 9, near), 1 - Math.exp(-dt * 12));
    if (l.time < 1) return;
    s.high = 9;
    s.turn = PARKED;
    this.flight = null;
    this.park(s);
    this.sheet = this.fresh(0);
    this.sheet.show = 1;
    this.goal = 0;
    this.speed = 0;
    this.drop = -0.18;
    this.sheet.at = [this.stage.x, -300 * this.stage.size, 0];
  }
}
