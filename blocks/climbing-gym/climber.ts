import {
  ARM,
  type Body,
  type Ends,
  hold,
  LEG,
  LIMBS,
  type P2,
  type Pose,
  poseOf,
  settle,
  socket,
  standing,
} from "./body";
import { plan } from "./plan";
import { type Grip, gripPoint, type Hold, type Route, routes, WALL } from "./routes";

export type Placed = { route: Route; index: number; hold: Hold };

/** Every hold on the wall in one list; a grip is a number in it, or -1 for none. */
export const all: Placed[] = routes.flatMap((route) =>
  route.holds.map((h, index) => ({ route, index, hold: h })),
);

const firstOf = (route: Route) => all.findIndex((one) => one.route === route);
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: P2, b: P2, t: number): P2 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});
const minus = (a: P2, b: P2): P2 => ({ x: a.x - b.x, y: a.y - b.y });

const GRAVITY = 2300;

type Act =
  | { kind: "move"; limb: number; to: number; step?: number }
  | { kind: "fly"; x: number; push: number }
  | { kind: "land"; depth: number }
  | { kind: "wave" }
  | { kind: "wait"; time: number };

type Flight = { hip: P2; time: number; push: number; chest: P2; ends: Ends; stand: number };

export type News =
  { kind: "step"; step: number; total: number; limb: string } | { kind: "top" } | { kind: "start" };

/** Where the figure hangs before anybody touches anything: half way up the blue route. */
const blueStart = firstOf(routes[1]);
const first: Grip = [8, 7, 4, 3].map((i) => i + blueStart) as Grip;
const firstEnds = first.map((at, limb) => gripPoint(all[at].hold, limb)) as Ends;
export const firstPose: Pose = poseOf(settle(firstEnds).body, firstEnds);

export class Climber {
  route: Route = routes[1];
  grip: Grip = [...first];
  private ends: Ends = firstEnds.map((p) => ({ ...p })) as Ends;
  private body: Body = settle(this.ends).body;
  private speed = { hip: { x: 0, y: 0 }, chest: { x: 0, y: 0 } };
  private stand = 0;
  private queue: Act[] = [];
  private act: Act | null = null;
  private clock = 0;
  private from: P2 = { x: 0, y: 0 };
  private flight: Flight | null = null;
  private total = 0;
  private frame = 0;
  private before = 0;
  private held = -1;
  private aim: P2 = { x: 0, y: 0 };
  private paused = false;

  constructor(
    private paint: (pose: Pose) => void,
    private tell: (news: News) => void,
  ) {}

  /** Queue the rest of the route from where the figure hangs, or from the floor. */
  climb(route: Route, calm = false) {
    const base = firstOf(route);
    const local = this.grip.map((g) => g - base) as Grip;
    // a hand that is in the air counts as already there
    const under = this.act?.kind === "move" && this.act.to >= 0 ? this.act : null;
    if (under) local[under.limb] = under.to - base;
    const on = this.flight === null && local.every((g) => g >= 0 && g < route.holds.length);
    const done = on && local[0] === route.top && local[1] === route.top;
    this.route = route;
    if (calm) return this.jumpTo(route);
    this.queue = [];
    let from = local;
    let moves = on && !done ? plan(route.holds, local, route.top) : null;
    if (moves && under) this.queue.push({ ...under, step: undefined });
    this.act = null;
    if (!moves) {
      this.queue = [];
      from = route.start;
      moves = plan(route.holds, from, route.top) ?? [];
      const x = (route.holds[from[2]][0] + route.holds[from[3]][0]) / 2;
      const here = this.body.hip.x;
      const floorHip = standing(x, WALL.height).body.hip.y;
      const high = floorHip - this.body.hip.y > 60 || this.grip.some((g) => g >= 0);
      const near = Math.max(-300, Math.min(300, x - here));
      let at = high ? here + near : here;
      if (high) {
        this.queue.push({ kind: "fly", x: at, push: -230 }, { kind: "land", depth: 58 });
      }
      while (Math.abs(x - at) > 8) {
        at += Math.max(-360, Math.min(360, x - at));
        this.queue.push({ kind: "fly", x: at, push: -470 }, { kind: "land", depth: 26 });
      }
      this.queue.push({ kind: "wait", time: 0.12 });
      for (const limb of [0, 1, 2, 3]) {
        this.queue.push({ kind: "move", limb, to: from[limb] + base });
      }
    }
    this.total = moves.length;
    moves.forEach((move, i) => {
      this.queue.push({ kind: "move", limb: move.limb, to: move.to + base, step: i + 1 });
    });
    this.queue.push({ kind: "wait", time: 0.25 }, { kind: "wave" });
    this.tell({ kind: "start" });
    this.wake();
  }

  /** Without movement: the figure simply hangs at the top. */
  private jumpTo(route: Route) {
    const base = firstOf(route);
    const grip = [...route.start] as Grip;
    for (const move of plan(route.holds, route.start, route.top) ?? []) grip[move.limb] = move.to;
    this.queue = [];
    this.act = null;
    this.flight = null;
    this.stand = 0;
    this.grip = grip.map((g) => g + base) as Grip;
    this.ends = this.grip.map((g, limb) => gripPoint(all[g].hold, limb)) as Ends;
    this.body = settle(this.ends).body;
    this.show();
    this.tell({ kind: "top" });
  }

  grab(limb: number) {
    if (this.flight) return false;
    this.queue = [];
    if (this.act?.kind === "move" && this.act.limb !== limb) {
      this.ends[this.act.limb] = this.rest(this.act.limb);
    }
    this.act = null;
    this.held = limb;
    this.aim = { ...this.ends[limb] };
    this.wake();
    return true;
  }

  drag(to: P2) {
    this.aim = to;
    this.wake();
  }

  /** The hold a dragged hand would take now, or -1. */
  near() {
    if (this.held < 0) return -1;
    let best = -1;
    let least = 62;
    all.forEach((one, i) => {
      const taken = this.grip.some((g, limb) => g === i && limb !== this.held);
      if (taken && !(this.held < 2 && this.grip[1 - this.held] === i)) return;
      const p = gripPoint(one.hold, this.held);
      const far = Math.hypot(p.x - this.ends[this.held].x, p.y - this.ends[this.held].y);
      if (far >= least) return;
      const ends = this.ends.map((e, limb) => (limb === this.held ? p : e)) as Ends;
      if (settle(ends).missing > 8) return;
      least = far;
      best = i;
    });
    return best;
  }

  drop() {
    const limb = this.held;
    if (limb < 0) return -1;
    const to = this.near();
    this.held = -1;
    if (to >= 0) this.grip[limb] = to;
    this.act = null;
    this.queue = [{ kind: "move", limb, to: this.grip[limb] }];
    this.wake();
    return to;
  }

  nudge() {
    this.wake();
  }

  pause(on: boolean) {
    this.paused = on;
    if (on) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else this.wake();
  }

  stop() {
    this.pause(true);
  }

  private rest(limb: number): P2 {
    if (this.grip[limb] >= 0) return gripPoint(all[this.grip[limb]].hold, limb);
    return standing(this.body.hip.x, WALL.height).ends[limb];
  }

  private wake() {
    if (this.frame || this.paused) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private begin(act: Act) {
    this.act = act;
    this.clock = 0;
    if (act.kind === "move") {
      this.from = { ...this.ends[act.limb] };
      if (act.step) {
        this.tell({ kind: "step", step: act.step, total: this.total, limb: LIMBS[act.limb] });
      }
    }
    if (act.kind === "wave") {
      this.from = { ...this.ends[1] };
      this.tell({ kind: "top" });
    }
    if (act.kind === "fly") {
      const down = standing(act.x, WALL.height).body.hip.y - this.body.hip.y;
      const time =
        (-act.push + Math.sqrt(act.push ** 2 + 2 * GRAVITY * Math.max(0, down))) / GRAVITY;
      this.flight = {
        hip: { ...this.body.hip },
        time,
        push: act.push,
        chest: minus(this.body.chest, this.body.hip),
        ends: this.ends.map((e) => minus(e, this.body.hip)) as Ends,
        stand: this.stand,
      };
      this.grip = [-1, -1, -1, -1];
    }
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = this.before ? Math.min(0.034, (now - this.before) / 1000) : 1 / 60;
    this.before = now;
    if (!this.act && this.queue.length) this.begin(this.queue.shift() as Act);
    const act = this.act;
    this.clock += dt;
    let free = -1;
    let done = !act;

    if (act?.kind === "fly" && this.flight) {
      const { hip, time, push, chest, ends, stand } = this.flight;
      const t = Math.min(this.clock, time);
      const k = smooth(t / time);
      const up = Math.sin((Math.PI * t) / time);
      const goal = standing(act.x, WALL.height);
      this.body.hip = {
        x: hip.x + (act.x - hip.x) * (t / time),
        y: hip.y + push * t + (GRAVITY * t * t) / 2,
      };
      const spine = mix(chest, minus(goal.body.chest, goal.body.hip), k);
      this.body.chest = { x: this.body.hip.x + spine.x, y: this.body.hip.y + spine.y };
      this.ends = ends.map((from, limb) => {
        const p = mix(from, minus(goal.ends[limb], goal.body.hip), k);
        const s = limb % 2 ? 1 : -1;
        const air = limb < 2 ? { x: s * 34, y: -96 } : { x: s * 12, y: -26 };
        return { x: this.body.hip.x + p.x + air.x * up, y: this.body.hip.y + p.y + air.y * up };
      }) as Ends;
      this.stand = stand + (1 - stand) * k;
      this.speed = { hip: { x: 0, y: 0 }, chest: { x: 0, y: 0 } };
      done = this.clock >= time;
    } else if (act?.kind === "land") {
      this.flight = null;
      const k = Math.min(1, this.clock / (0.24 + act.depth / 400));
      const dip = act.depth * Math.sin(Math.PI * k ** 0.62) * (1 - k * 0.25);
      const goal = standing(this.body.hip.x, WALL.height);
      this.body = {
        hip: { x: goal.body.hip.x, y: goal.body.hip.y + dip },
        chest: { x: goal.body.chest.x, y: goal.body.chest.y + dip * 1.12 },
      };
      this.ends = goal.ends.map((e, limb) =>
        limb < 2 ? { x: e.x + (limb ? 1 : -1) * dip * 0.4, y: e.y + dip * 0.7 } : e,
      ) as Ends;
      done = k >= 1;
    } else if (act) {
      if (act.kind === "move") {
        free = act.limb;
        const goal = gripPoint(all[act.to]?.hold ?? all[0].hold, act.limb);
        const to = act.to < 0 ? this.rest(act.limb) : goal;
        const far = Math.hypot(to.x - this.from.x, to.y - this.from.y);
        const k = Math.min(1, this.clock / (0.3 + far / 720));
        const p = mix(this.from, to, k < 1 ? smooth(k) : 1);
        // hands swing a little outwards, feet lift off the hold before they go up
        const s = act.limb % 2 ? 1 : -1;
        const arc = Math.sin(Math.PI * k) * Math.min(22, far * 0.16);
        this.ends[act.limb] = { x: p.x + s * arc, y: p.y - (act.limb > 1 ? arc * 0.5 : 0) };
        if (k >= 1) {
          this.grip[act.limb] = act.to;
          done = true;
        }
      }
      if (act.kind === "wave") {
        free = 1;
        const k = Math.min(1, this.clock / 1.9);
        const out = smooth(Math.min(1, k / 0.22)) * smooth(Math.min(1, (1 - k) / 0.22));
        const swing = Math.sin(this.clock * 11) * 20;
        const hand = { x: this.body.chest.x + 104 + swing, y: this.body.chest.y - 74 };
        this.ends[1] = mix(this.from, hand, out);
        done = k >= 1;
      }
      if (act.kind === "wait") done = this.clock >= act.time;
    }

    const ground = this.grip[2] < 0 && this.grip[3] < 0;
    let still = false;
    if (!this.flight && act?.kind !== "land" && act?.kind !== "fly") {
      this.stand += ((ground ? 1 : 0) - this.stand) * Math.min(1, dt * 9);
      const firm = this.grip.map(
        (g, limb) => limb !== free && limb !== this.held && (g >= 0 || limb > 1),
      );
      if (this.held >= 0) this.ends[this.held] = { ...this.aim };
      const loose = this.grip.every((g) => g < 0) && free < 0 && this.held < 0;
      const goal = loose
        ? standing(this.body.hip.x, WALL.height).body
        : settle(this.ends, act?.kind === "wave" ? firm : [true, true, true, true]).body;
      if (this.held >= 0) hold(goal, this.ends, firm, 20);
      still = true;
      for (const part of ["hip", "chest"] as const) {
        for (const axis of ["x", "y"] as const) {
          const gap = goal[part][axis] - this.body[part][axis];
          const speed = this.speed[part][axis] + (gap * 120 - this.speed[part][axis] * 19) * dt;
          this.speed[part][axis] = speed;
          this.body[part][axis] += speed * dt;
          if (Math.abs(gap) > 0.15 || Math.abs(speed) > 1.5) still = false;
        }
      }
      hold(this.body, this.ends, firm, 10);
      // a hand in the air never leaves the arm
      const air = this.held >= 0 ? this.held : free;
      if (air >= 0) {
        const root = socket(this.body, air);
        const reach = (air < 2 ? ARM : LEG) * 0.985;
        const far = Math.hypot(this.ends[air].x - root.x, this.ends[air].y - root.y);
        if (far > reach && this.held >= 0) {
          this.ends[air] = mix(root, this.ends[air], reach / far);
        }
      }
      if (loose) this.ends = standing(this.body.hip.x, WALL.height).ends;
    }
    this.show();
    if (done) this.act = null;
    if (!this.act && !this.queue.length && still && this.held < 0) return;
    if (this.held >= 0 && still) return;
    this.frame = requestAnimationFrame(this.tick);
  };

  private show() {
    this.paint(poseOf(this.body, this.ends, this.stand));
  }

  /** For tests: how many limbs are on a hold right now. */
  get points() {
    return this.grip.filter((g, limb) => {
      if (g < 0) return false;
      const p = gripPoint(all[g].hold, limb);
      return Math.hypot(p.x - this.ends[limb].x, p.y - this.ends[limb].y) < 1;
    }).length;
  }
}
