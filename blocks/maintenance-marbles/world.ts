import { BIG, type Piece, type Point, type Rail, SMALL, type Switch, type Track } from "./track";

/*
 * Rolling, exactly as far as this track needs it. On a rail a marble has one speed along the rail:
 * gravity pulls, 2/7 of the push goes into its spin, and it leaves the wire when the wire would
 * have to hold it back (the top of a loop taken too slowly). Off the rail it flies, hits things
 * and lands again.
 */
const GRAVITY = 1400;
const STEP = 1 / 480;
const RAD = Math.PI / 180;

type Path = {
  x: number[];
  y: number[];
  nx: number[];
  ny: number[];
  s: number[];
  /** How fast the rail bends towards the marble. */
  bend: number[];
  length: number;
  box: [number, number, number, number];
  /** The rail really ends here, rather than letting the small ones through. */
  whole: boolean;
};

type Line = { rail: Rail; paths: [Path | null, Path | null]; turn?: Turn };
type Turn = { piece: Piece; angle: number; speed: number; goal: number; held: boolean };

export type Ball = {
  id: number;
  big: boolean;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  line: Line | null;
  s: number;
  v: number;
  /** Standing still, or carried by the lift. */
  rest: boolean;
  carried: boolean;
  home: boolean;
  /** It fell inside the loop and may only land on the way out. */
  past: boolean;
  still: number;
  age: number;
};

export type Hit = "rail" | "chime" | "bell" | "marble" | "seesaw" | "wall";
export type Listener = (what: Hit, strength: number, note: number) => void;

function offset(rail: Rail, r: number): Path | null {
  const small = r === SMALL;
  const leftward = rail.pts[rail.pts.length - 1][0] < rail.pts[0][0];
  const gap = rail.wide;
  const pts =
    small && gap !== undefined
      ? rail.pts.filter(([x]) => (leftward ? x > gap : x < gap))
      : rail.pts;
  const n = pts.length;
  const path: Path = {
    x: [],
    y: [],
    nx: [],
    ny: [],
    s: [],
    bend: [],
    length: 0,
    box: [1e9, 1e9, -1e9, -1e9],
    whole: pts.length === rail.pts.length,
  };
  const turn: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = ((b[1] - a[1]) / long) * rail.up;
    const ny = (-(b[0] - a[0]) / long) * rail.up;
    path.nx.push(nx);
    path.ny.push(ny);
    path.x.push(pts[i][0] + nx * r);
    path.y.push(pts[i][1] + ny * r);
    path.s.push(
      i ? path.s[i - 1] + Math.hypot(path.x[i] - path.x[i - 1], path.y[i] - path.y[i - 1]) : 0,
    );
    turn.push(Math.atan2(ny, nx));
    path.box = [
      Math.min(path.box[0], path.x[i]),
      Math.min(path.box[1], path.y[i]),
      Math.max(path.box[2], path.x[i]),
      Math.max(path.box[3], path.y[i]),
    ];
  }
  path.length = path.s[n - 1];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 2);
    const b = Math.min(n - 1, i + 2);
    let by = turn[b] - turn[a];
    if (by > Math.PI) by -= 2 * Math.PI;
    if (by < -Math.PI) by += 2 * Math.PI;
    path.bend.push((-by * rail.up) / Math.max(1, path.s[b] - path.s[a]));
  }
  return path;
}

const ends = (p: Piece, angle: number): Point[] => {
  const [c, s] = [Math.cos(angle * RAD) * p.half, Math.sin(angle * RAD) * p.half];
  return [
    [p.x - c, p.y - s],
    [p.x + c, p.y + s],
  ];
};

export class World {
  balls: Ball[] = [];
  lines: Line[];
  seesaw: Turn;
  switches: Turn[];
  bell = { angle: 0, speed: 0 };
  lift = { y: 0, tip: 0, ball: null as Ball | null, going: 0 as -1 | 0 | 1, time: 0, waiting: 0 };
  listen: Listener = () => {};
  onHome: (ball: Ball) => void = () => {};
  onGone: (ball: Ball) => void = () => {};
  private count = 0;
  private spare = 0;
  private home: Line;
  private back: Line;

  constructor(public track: Track) {
    this.lines = track.rails.map((rail) => ({
      rail,
      paths: [offset(rail, SMALL), offset(rail, BIG)],
    }));
    const piece = (p: Piece, angle: number): Turn => {
      const turn = { piece: p, angle, speed: 0, goal: angle, held: false };
      this.lines.push({
        rail: { id: p.id, pts: ends(p, angle), up: 1 },
        paths: [null, null],
        turn,
      });
      this.shape(this.lines[this.lines.length - 1]);
      return turn;
    };
    this.switches = track.switches.map((s: Switch) => piece(s, s.ends[s.start]));
    this.seesaw = piece(track.seesaw, track.seesaw.rest);
    this.lift.y = track.lift.low;
    this.home = this.lines.find((l) => l.rail.id === "home") as Line;
    this.back = this.lines.find((l) => l.rail.id === "back") as Line;
  }

  private shape(line: Line) {
    if (!line.turn) return;
    line.rail.pts = ends(line.turn.piece, line.turn.angle);
    line.paths = [offset(line.rail, SMALL), offset(line.rail, BIG)];
  }

  private make(big: boolean): Ball {
    const ball: Ball = {
      id: this.count++,
      big,
      r: big ? BIG : SMALL,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: (this.count * 67) % 360,
      spin: 0,
      line: null,
      s: 0,
      v: 0,
      rest: false,
      carried: false,
      home: false,
      past: false,
      still: 0,
      age: 0,
    };
    this.balls.push(ball);
    return ball;
  }

  /** Puts marbles at rest at the end of the tube or of the way back to the lift. */
  private queue(line: Line, n: number, big: boolean) {
    const path = line.paths[big ? 1 : 0] as Path;
    const before = this.balls.filter((b) => b.line === line && b.rest).length;
    for (let i = 0; i < n; i++) {
      const ball = this.make(big);
      ball.line = line;
      ball.s = path.length - (before + i) * 2 * ball.r;
      ball.rest = true;
      ball.home = big;
      this.sit(ball);
    }
  }

  fill(done: number, small: number) {
    this.queue(this.home, done, true);
    this.queue(this.back, small, false);
  }

  /** A finished job: a big marble, ready in the lift at the top. */
  ready() {
    const ball = this.make(true);
    ball.carried = true;
    this.lift.ball = ball;
    this.lift.y = this.track.lift.high;
    this.carry();
    return ball;
  }

  /** Lets the marble in the lift go. */
  release() {
    if (this.lift.ball && !this.lift.going) this.lift.going = 1;
  }

  /** Asks the lift for one more marble from the bottom. */
  call() {
    this.lift.waiting++;
  }

  /** A finished job that comes up from below. */
  finish() {
    const ball = this.make(true);
    ball.carried = true;
    ball.x = this.track.lift.x;
    ball.y = this.track.lift.low + 200;
    this.jobs.push(ball);
    return ball;
  }
  private jobs: Ball[] = [];

  drop(x: number, y: number) {
    const [a, b] = this.track.drop;
    const ball = this.make(false);
    ball.x = Math.min(b, Math.max(a, x));
    ball.y = Math.max(20, y);
    ball.vx = ((ball.id % 5) - 2) * 4;
    return ball;
  }

  remove(ball: Ball) {
    this.balls = this.balls.filter((b) => b !== ball);
    this.onGone(ball);
  }

  get busy() {
    return (
      this.balls.some((b) => !b.rest && !b.carried) ||
      this.lift.going !== 0 ||
      this.jobs.length > 0 ||
      (this.lift.waiting > 0 && this.balls.some((b) => !b.big)) ||
      Math.abs(this.lift.y - this.track.lift.low) > 0.5 !== Boolean(this.lift.ball) ||
      this.switches.some((t) => t.held || Math.abs(t.angle - t.goal) > 0.05) ||
      Math.abs(this.seesaw.speed) > 0.5 ||
      Math.abs(this.bell.angle) > 0.2 ||
      Math.abs(this.bell.speed) > 2
    );
  }

  advance(seconds: number) {
    this.spare = Math.min(this.spare + seconds, 0.05);
    while (this.spare >= STEP) {
      this.spare -= STEP;
      this.step(STEP);
    }
  }

  step(dt: number) {
    this.turnPieces(dt);
    this.moveLift(dt);
    for (const ball of [...this.balls]) {
      if (ball.carried) continue;
      ball.age += dt;
      if (ball.rest) {
        if (ball.age > 90 && !ball.big && ball.line === this.home) this.rescue(ball, dt);
        continue;
      }
      if (ball.line) this.roll(ball, dt);
      else this.fly(ball, dt);
      ball.angle += (ball.spin * dt) / RAD;
      this.rescue(ball, dt);
    }
    this.meet();
  }

  private index(path: Path, s: number) {
    let lo = 0;
    let hi = path.s.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (path.s[mid] <= s) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  private path(ball: Ball) {
    return (ball.line as Line).paths[ball.big ? 1 : 0] as Path;
  }

  private tangent(path: Path, i: number): Point {
    const long = path.s[i + 1] - path.s[i] || 1;
    return [(path.x[i + 1] - path.x[i]) / long, (path.y[i + 1] - path.y[i]) / long];
  }

  private sit(ball: Ball) {
    const path = this.path(ball);
    const i = this.index(path, ball.s);
    const [tx, ty] = this.tangent(path, i);
    const by = ball.s - path.s[i];
    ball.x = path.x[i] + tx * by;
    ball.y = path.y[i] + ty * by;
    ball.vx = tx * ball.v;
    ball.vy = ty * ball.v;
    return i;
  }

  private roll(ball: Ball, dt: number) {
    const line = ball.line as Line;
    let path = this.path(ball);
    let i = this.index(path, ball.s);
    const [tx, ty] = this.tangent(path, i);
    const [nx, ny] = [path.nx[i], path.ny[i]];
    const pull = (5 / 7) * GRAVITY * ty;
    const push = -GRAVITY * ny + path.bend[i] * ball.v * ball.v;
    if (push < 0) {
      // The wire would have to pull now: the marble flies.
      this.letGo(ball, i);
      return;
    }
    const before = ball.v;
    ball.v += pull * dt;
    const loss = (0.1 * Math.abs(ball.v) + 4 + push * 0.003) * dt;
    ball.v -= Math.sign(ball.v) * Math.min(loss, Math.abs(ball.v));
    const loop = line.rail.loop;
    if (loop && before > 0 && ball.v <= 0 && i > loop[0] + 4 && i < (loop[0] + loop[1]) / 2)
      return this.letGo(ball, i);
    ball.s += ball.v * dt;
    const max = path.length;
    if (line.rail.stop && path.whole && ball.s > max) {
      ball.s = max;
      if (ball.v > 60) this.listen("wall", ball.v / 500, 0);
      ball.v *= -0.28;
      if (ball.big) this.arrive(ball);
    }
    ball.spin = (ball.v * (nx * ty - ny * tx)) / ball.r;
    if (ball.s < 0 || ball.s > max) {
      ball.vx = tx * ball.v;
      ball.vy = ty * ball.v;
      if (line.turn) {
        const w = line.turn.speed * RAD;
        ball.vx -= w * (ball.y - line.turn.piece.y) * 0.5;
        ball.vy += w * (ball.x - line.turn.piece.x) * 0.5;
      }
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.line = null;
      return;
    }
    path = this.path(ball);
    i = this.sit(ball);
    ball.still = Math.abs(ball.v) < 5 ? ball.still + dt : 0;
    if (ball.still > 0.35) {
      if (line.rail.stop) {
        ball.rest = true;
        ball.v = 0;
        if (ball.big) this.arrive(ball);
        else if (line === this.home) ball.age = 99;
      } else ball.v += (ty >= 0 ? 1 : -1) * 12;
    }
  }

  private letGo(ball: Ball, i: number) {
    const loop = ball.line?.rail.loop;
    ball.past = Boolean(loop && i > loop[0] && i < loop[1]);
    ball.line = null;
  }

  private arrive(ball: Ball) {
    if (ball.home) return;
    ball.home = true;
    this.onHome(ball);
  }

  private fly(ball: Ball, dt: number) {
    ball.vy += GRAVITY * dt;
    const [ax, ay] = [ball.x, ball.y];
    const bx = ax + ball.vx * dt;
    const by = ay + ball.vy * dt;
    for (const line of this.lines) {
      const path = line.paths[ball.big ? 1 : 0];
      if (!path) continue;
      const [l, t, r, b] = path.box;
      const near = ball.r + 4;
      if (bx < l - near || bx > r + near || by < t - near || by > b + near) continue;
      const loop = line.rail.loop;
      const from = loop && ball.past ? Math.round(loop[0] * 0.2 + loop[1] * 0.8) : 0;
      for (let i = from; i < path.x.length - 1; i++) {
        const [px, py] = [path.x[i], path.y[i]];
        const [qx, qy] = [path.x[i + 1] - px, path.y[i + 1] - py];
        if (Math.abs(bx - px) > Math.abs(qx) + 8 && line.turn === undefined) continue;
        const [mx, my] = [bx - ax, by - ay];
        const den = mx * qy - my * qx;
        if (!den) continue;
        const t0 = ((px - ax) * qy - (py - ay) * qx) / den;
        const u0 = ((px - ax) * my - (py - ay) * mx) / den;
        if (t0 < -0.02 || t0 > 1 || u0 < 0 || u0 > 1) continue;
        const [nx, ny] = [path.nx[i], path.ny[i]];
        const into = ball.vx * nx + ball.vy * ny;
        if (into >= 0) continue;
        const long = Math.hypot(qx, qy);
        const [tx, ty] = [qx / long, qy / long];
        const cross = nx * ty - ny * tx;
        // Landing: the skid turns speed into spin and spin into speed until the marble rolls.
        const along = (5 * (ball.vx * tx + ball.vy * ty) + 2 * ball.r * ball.spin * cross) / 7;
        const hard = -into;
        if (hard > 50)
          this.listen(
            line.rail.note === undefined ? "rail" : "chime",
            hard / 500,
            line.rail.note ?? 0,
          );
        ball.x = ax + mx * t0;
        ball.y = ay + my * t0;
        if (line.turn === this.seesaw)
          this.seesaw.speed +=
            ((ball.x - this.seesaw.piece.x) * hard * this.weight(ball)) / 9000 / RAD / 4;
        if (hard * 0.26 > 38) {
          ball.vx = tx * along + nx * hard * 0.26;
          ball.vy = ty * along + ny * hard * 0.26;
          ball.x += nx * 0.05;
          ball.y += ny * 0.05;
          ball.spin = (along * cross) / ball.r;
          return;
        }
        ball.line = line;
        ball.past = false;
        ball.s = path.s[i] + u0 * long;
        ball.v = along;
        ball.still = 0;
        this.sit(ball);
        return;
      }
      // The ends of a rail are round and hard.
      if (path.whole)
        for (const [ex, ey] of [line.rail.pts[0], line.rail.pts[line.rail.pts.length - 1]])
          this.bump(ball, ex, ey, ball.r - 0.5, 0.15, bx, by);
    }
    const bell = this.track.bell;
    const swing = this.bell.angle * RAD * 20;
    const hit = this.bump(ball, bell.x - swing, bell.y, bell.r + ball.r, 0.95, bx, by);
    if (hit > 12) {
      this.bell.speed +=
        (ball.x < bell.x ? -1 : 1) * Math.min(260, 60 + hit * 0.8) * this.weight(ball);
      this.listen("bell", 0.15 + hit / 400, 0);
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
  }

  /** Bounces a flying marble off a fixed round thing and tells how hard it was. */
  private bump(ball: Ball, x: number, y: number, r: number, keep: number, bx: number, by: number) {
    const [dx, dy] = [bx - x, by - y];
    const far = Math.hypot(dx, dy);
    if (far >= r || !far) return 0;
    const [nx, ny] = [dx / far, dy / far];
    const into = ball.vx * nx + ball.vy * ny;
    ball.x += nx * (r - far);
    ball.y += ny * (r - far);
    if (into >= 0) return 0;
    ball.vx -= (1 + keep) * into * nx;
    ball.vy -= (1 + keep) * into * ny;
    return -into;
  }

  private weight(ball: Ball) {
    return ball.big ? 1 : 0.45;
  }

  /** Marbles push each other, on the rail or in the air. */
  private meet() {
    const all = this.balls;
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i];
        const b = all[j];
        if (a.carried || b.carried || (a.rest && b.rest)) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reach = a.r + b.r;
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        const far = Math.hypot(dx, dy);
        if (far >= reach || !far) continue;
        // In and out of the loop lie one behind the other.
        if (a.line && a.line === b.line && Math.abs(a.s - b.s) > reach * 2.5) continue;
        const [nx, ny] = [dx / far, dy / far];
        const free = (ball: Ball) => {
          if (!ball.line) return 1 / this.weight(ball);
          const path = this.path(ball);
          const [tx, ty] = this.tangent(path, this.index(path, ball.s));
          return (nx * tx + ny * ty) ** 2 / this.weight(ball);
        };
        const [fa, fb] = [free(a), free(b)];
        const sum = fa + fb;
        if (sum < 0.05) continue;
        const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (speed < 0) {
          const push = (-(speed < -25 ? 1.45 : 1) * speed) / sum;
          this.shove(a, -push, nx, ny);
          this.shove(b, push, nx, ny);
          if (speed < -45) this.listen("marble", -speed / 500, 0);
          for (const [one, other] of [
            [a, b],
            [b, a],
          ])
            if (one.big && other.home) this.arrive(one);
        }
        const over = (reach - far) * 0.8;
        this.shift(a, (-over * fa) / sum, nx, ny);
        this.shift(b, (over * fb) / sum, nx, ny);
      }
  }

  private shove(ball: Ball, push: number, nx: number, ny: number) {
    const m = this.weight(ball);
    if (ball.line) {
      const path = this.path(ball);
      const [tx, ty] = this.tangent(path, this.index(path, ball.s));
      const by = (push * (nx * tx + ny * ty)) / m;
      if (ball.rest && Math.abs(by) < 6) return;
      ball.v += by;
      ball.vx = tx * ball.v;
      ball.vy = ty * ball.v;
      if (ball.rest) {
        ball.rest = false;
        ball.still = 0;
      }
    } else {
      ball.vx += (push * nx) / m;
      ball.vy += (push * ny) / m;
    }
  }

  private shift(ball: Ball, by: number, nx: number, ny: number) {
    if (ball.line) {
      const path = this.path(ball);
      const [tx, ty] = this.tangent(path, this.index(path, ball.s));
      ball.s = Math.min(path.length, Math.max(0, ball.s + by * (nx * tx + ny * ty)));
      this.sit(ball);
    } else {
      ball.x += by * nx;
      ball.y += by * ny;
    }
  }

  private turnPieces(dt: number) {
    for (const line of this.lines) {
      const turn = line.turn;
      if (!turn) continue;
      if (turn === this.seesaw) this.tipSeesaw(line, turn, dt);
      else {
        if (turn.held || Math.abs(turn.angle - turn.goal) > 0.02 || Math.abs(turn.speed) > 0.5) {
          turn.speed += ((turn.goal - turn.angle) * 900 - turn.speed * 38) * dt;
          turn.angle += turn.speed * dt;
        } else {
          turn.angle = turn.goal;
          turn.speed = 0;
          continue;
        }
      }
      this.shape(line);
      for (const ball of this.balls) if (ball.line === line) this.sit(ball);
    }
    const b = this.bell;
    b.speed += (-b.angle * 190 - b.speed * 2.6) * dt;
    b.angle += b.speed * dt;
  }

  private tipSeesaw(line: Line, turn: Turn, dt: number) {
    const rest = this.track.seesaw.rest;
    const side = Math.sign(rest);
    let torque = side * 11;
    let inertia = 3600;
    for (const ball of this.balls)
      if (ball.line === line) {
        const arm = ball.s - turn.piece.half;
        torque += this.weight(ball) * arm;
        inertia += this.weight(ball) * arm * arm;
      }
    turn.speed += ((torque * GRAVITY) / inertia / RAD) * dt - turn.speed * 0.8 * dt;
    turn.angle += turn.speed * dt;
    const max = Math.abs(rest);
    if (Math.abs(turn.angle) > max) {
      turn.angle = Math.sign(turn.angle) * max;
      if (Math.abs(turn.speed) > 40) this.listen("seesaw", Math.abs(turn.speed) / 300, 0);
      turn.speed *= Math.abs(turn.speed) < 12 ? 0 : -0.3;
    }
  }

  private carry() {
    const { lift } = this;
    if (!lift.ball) return;
    lift.ball.x = this.track.lift.x;
    lift.ball.y = lift.y - lift.ball.r;
  }

  private moveLift(dt: number) {
    const { lift, track } = this;
    const { low, high } = track.lift;
    const inward = Math.sign(track.lift.x - track.width / 2);
    if (lift.going === 1) {
      const climb = lift.y - high;
      if (climb > 0.3) {
        // Up: a quick start and a soft stop.
        lift.time += dt;
        const t = Math.min(1, lift.time / 1.25);
        lift.y = low + (high - low) * t * t * (3 - 2 * t);
      } else {
        lift.y = high;
        lift.tip = Math.min(1, lift.tip + dt * 6);
        if (lift.tip === 1 && lift.ball) {
          const ball = lift.ball;
          ball.carried = false;
          ball.line = this.lines.find((l) => l.rail.id === "start") as Line;
          ball.s = 0;
          ball.v = 70;
          ball.age = 0;
          lift.ball = null;
          this.sit(ball);
          this.listen("wall", 0.25, 0);
          lift.going = -1;
          lift.time = 0;
        }
      }
      this.carry();
      if (lift.ball) lift.ball.x -= inward * lift.tip * 14;
      return;
    }
    if (lift.going === -1) {
      lift.time += dt;
      lift.tip = Math.max(0, lift.tip - dt * 4);
      const t = Math.min(1, Math.max(0, lift.time - 0.25) / 1);
      lift.y = high + (low - high) * t * t * (3 - 2 * t);
      if (t === 1) {
        lift.going = 0;
        lift.time = 0;
      }
      return;
    }
    if (lift.ball) return;
    const job = this.jobs.shift();
    if (job) lift.ball = job;
    else if (lift.waiting > 0) {
      const path = this.back.paths[0] as Path;
      const first = this.balls.find((b) => b.line === this.back && b.s > path.length - 3);
      if (!first) return;
      lift.waiting--;
      first.line = null;
      first.rest = false;
      first.carried = true;
      lift.ball = first;
      for (const b of this.balls) if (b.line === this.back) b.rest = false;
      this.listen("wall", 0.2, 0);
    } else return;
    lift.going = 1;
    lift.time = 0;
    this.carry();
  }

  /** Nothing gets lost: a marble that left the track goes back where it belongs. */
  private rescue(ball: Ball, dt: number) {
    const out = ball.y > this.track.height + 60 || ball.x < -60 || ball.x > this.track.width + 60;
    ball.still += !ball.line && Math.hypot(ball.vx, ball.vy) < 6 ? dt * 0.5 : 0;
    if (!ball.line && ball.still > 0.6) {
      ball.still = 0;
      ball.vx += 40;
    }
    if (!out && ball.age < 40) return;
    const line = ball.big ? this.home : this.back;
    const path = line.paths[ball.big ? 1 : 0] as Path;
    ball.line = line;
    ball.s =
      path.length - 2 * ball.r * this.balls.filter((b) => b !== ball && b.line === line).length;
    ball.v = 0;
    ball.age = 0;
    this.sit(ball);
    if (ball.big) this.arrive(ball);
  }
}
