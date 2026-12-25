import { drawCat, type Pose } from "./cat";
import {
  build,
  drawFar,
  drawHouse,
  drawLine,
  GROUND,
  HOME,
  type House,
  hash,
  type Line,
  lineY,
} from "./city";

export type Tally = { stars: number; chimneys: number; lives: number };
export type Phase = "title" | "play" | "paused" | "over";
export type Game = ReturnType<typeof createGame>;

const G = 1500;
const FULL = 0.85;
const LIVES = 3;

type Puff = { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number };
type Spark = { x: number; y: number; age: number };

/** What a held jump is worth: longer goes further and a little higher. */
const leap = (p: number) => ({ vx: 190 + 330 * p, vy: -430 - 330 * p });

export function createGame(
  canvas: HTMLCanvasElement,
  on: { tally: (t: Tally) => void; phase: (p: Phase) => void },
) {
  const c = canvas.getContext("2d") as CanvasRenderingContext2D;
  const css = getComputedStyle(canvas);
  const tone = (name: string) => css.getPropertyValue(name).trim();
  const col = {
    ink: tone("--sec-fg"),
    paper: tone("--sec-bg"),
    star: tone("--sec-accent"),
    glow: tone("--sec-glow"),
    far: tone("--sec-far"),
    mid: tone("--sec-mid"),
    smoke: tone("--sec-smoke"),
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let phase: Phase = "title";
  let houses = build(26);
  const tally: Tally = { stars: 0, chimneys: 0, lives: LIVES };
  let wide = 0;
  let high = 0;
  let unit = 1;
  let ratio = 1;
  let camera = 0;
  let clock = 0;
  let moon = 0.3;
  let frame = 0;
  let last = 0;
  let awake = 0;
  let quiet = 0;
  let seen = true;
  let puffs: Puff[] = [];
  let sparks: Spark[] = [];
  let nextPuff = 1;

  const cat = {
    x: houses[HOME].cx,
    y: houses[HOME].top,
    vx: 0,
    vy: 0,
    on: houses[HOME] as House | null,
    roof: false,
    reached: HOME,
    /** Seconds the button has been held, or -1. */
    hold: -1,
    line: null as { l: Line; house: House; t: number; hit: number } | null,
  };
  const pose: Pose = { air: 0, tall: 1, tilt: 0, tail: 0, blink: 0, look: 0 };
  let tallSpeed = 0;

  const power = () => (cat.hold < 0 ? 0 : Math.min(1, cat.hold / FULL));

  function puff(x: number, y: number, count: number, push: number) {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      const r = hash(clock * 60 + i, i);
      puffs.push({
        x: x + (r - 0.5) * 34,
        y,
        vx: (r - 0.5) * 110 * push + 8,
        vy: -28 - 46 * hash(i, clock) * push,
        r: 7 + 9 * hash(i + 3, clock),
        age: 0,
        life: 0.9 + 0.8 * r,
      });
    }
  }

  function land(h: House, roof: boolean) {
    const hard = Math.min(1, cat.vy / 700);
    cat.y = roof ? h.roof : h.top;
    cat.vx = 0;
    cat.vy = 0;
    cat.on = h;
    cat.roof = roof;
    if (!calm) tallSpeed = -5 - 7 * hard;
    if (roof) puff(cat.x, cat.y, 2, 0.6);
    else {
      h.dipSpeed = 90 * hard + 20;
      puff(h.cx, h.top - 2, 7, 1);
    }
    if (h.n > cat.reached) {
      if (!roof) {
        cat.reached = h.n;
        tally.chimneys++;
        on.tally({ ...tally });
      }
      if (h.n + 14 > houses.length) build(h.n + 20, houses);
    }
  }

  function fall() {
    tally.lives--;
    on.tally({ ...tally });
    const h = houses[cat.reached];
    if (tally.lives <= 0) {
      // It always finds its way back up.
      Object.assign(cat, { x: h.cx, y: h.top, vx: 0, vy: 0, on: h, roof: false, line: null });
      set("over");
      return;
    }
    Object.assign(cat, {
      x: h.cx,
      y: h.top - 230,
      vx: 0,
      vy: 0,
      on: null,
      roof: false,
      hold: -1,
      line: null,
    });
  }

  function fly(dt: number) {
    const from = cat.y;
    cat.vy += G * dt;
    cat.x += cat.vx * dt;
    cat.y += cat.vy * dt;
    for (const h of houses) {
      if (h.x > cat.x + 40 || h.x + h.w < cat.x - 260) continue;
      const body = 15;
      if (cat.vy > 0) {
        if (Math.abs(cat.x - h.cx) < h.half + 9 && from <= h.top + 3 && cat.y >= h.top)
          return land(h, false);
        if (cat.x > h.x - 11 && cat.x < h.x + h.w + 11 && from <= h.roof + 3 && cat.y >= h.roof)
          return land(h, true);
        const l = h.line;
        if (l && cat.x > l.x1 + 11 && cat.x < l.x2 - 11) {
          const y = lineY(l, cat.x);
          if (from <= y + 3 && cat.y >= y) {
            cat.line = { l, house: houses[h.n + 1], t: 0, hit: Math.min(1, cat.vy / 800) };
            cat.y = y;
            return;
          }
        }
      }
      // Walls stop the cat, but near the edge its claws find the top.
      const cap = h.cx - h.half - body;
      if (cat.y > h.top + 3 && cat.y <= h.roof && cat.x > cap && cat.x < h.cx) {
        if (cat.vy > -80 && cat.y < h.top + 26) {
          cat.x = h.cx - h.half + 12;
          return land(h, false);
        }
        cat.x = cap;
      }
      if (cat.y > h.roof + 3 && cat.x > h.x - body && cat.x < h.x + 30) {
        if (cat.vy > -80 && cat.y < h.roof + 26) {
          cat.x = h.x + 8;
          return land(h, true);
        }
        cat.x = h.x - body;
      }
    }
    if (cat.y > GROUND + 170) fall();
  }

  /** The washing gives way, then throws the cat right onto the next chimney. */
  function bounce(dt: number) {
    const b = cat.line;
    if (!b) return;
    b.t += dt;
    const long = 0.34;
    const l = b.l;
    l.at = cat.x;
    l.dip = (34 + 34 * b.hit) * Math.sin(Math.PI * Math.min(1, b.t / long)) * (b.t < long ? 1 : 0);
    l.swing = -0.5 * Math.sin((Math.PI * b.t) / long);
    cat.x += cat.vx * 0.12 * dt;
    cat.y = lineY(l, cat.x);
    if (b.t < long) return;
    l.speed = -420;
    l.swingSpeed = 7;
    const to = b.house;
    cat.vy = -800;
    const time = (800 + Math.sqrt(800 * 800 + 2 * G * (to.top - cat.y))) / G;
    cat.vx = (to.cx - cat.x) / time;
    cat.line = null;
    if (!calm) tallSpeed = 9;
  }

  function live(dt: number) {
    clock += dt;
    const flying = !cat.on && !cat.line;
    if (cat.hold >= 0) cat.hold += dt;
    if (phase === "play") {
      if (cat.line) bounce(dt);
      else if (!cat.on) {
        fly(dt / 2);
        if (!cat.on && !cat.line) fly(dt / 2);
      }
      for (const h of houses.slice(Math.max(0, cat.reached - 1), cat.reached + 4)) {
        if (h.star.caught) continue;
        const s = starAt(h);
        if (Math.hypot(s.x - cat.x, s.y - (cat.y - 28)) < 47) {
          h.star.caught = true;
          tally.stars++;
          sparks.push({ x: s.x, y: s.y, age: 0 });
          on.tally({ ...tally });
        }
      }
    }

    // Springs: chimneys, washing lines, and above all the cat.
    for (const h of houses) {
      if (h.dip || h.dipSpeed) {
        h.dipSpeed += (-h.dip * 420 - h.dipSpeed * 17) * dt;
        h.dip += h.dipSpeed * dt;
        if (Math.abs(h.dip) + Math.abs(h.dipSpeed) < 0.05) h.dip = h.dipSpeed = 0;
      }
      const l = h.line;
      if (l && cat.line?.l !== l && (l.dip || l.speed || l.swing || l.swingSpeed)) {
        l.speed += (-l.dip * 520 - l.speed * 7) * dt;
        l.dip += l.speed * dt;
        l.swingSpeed += (-l.swing * 60 - l.swingSpeed * 2.4) * dt;
        l.swing += l.swingSpeed * dt;
        if (Math.abs(l.dip) + Math.abs(l.speed) + Math.abs(l.swing) + Math.abs(l.swingSpeed) < 0.05)
          l.dip = l.speed = l.swing = l.swingSpeed = 0;
      }
    }
    if (cat.on) cat.y = cat.roof ? cat.on.roof : cat.on.top + cat.on.dip;

    const p = power();
    const rush = Math.abs(cat.vy) / 1000;
    const want =
      cat.hold >= 0 && cat.on ? 1 - 0.42 * p : flying ? 1 - 0.1 * rush : cat.line ? 0.74 : 1;
    tallSpeed += ((want - pose.tall) * 330 - tallSpeed * (cat.hold >= 0 ? 26 : 13)) * dt;
    pose.tall = Math.max(0.5, Math.min(1.45, pose.tall + tallSpeed * dt));
    pose.air += ((flying ? 1 : 0) - pose.air) * (1 - Math.exp(-dt * (flying ? 16 : 22)));
    const tilt = flying ? Math.atan2(cat.vy, Math.max(240, cat.vx)) * 0.62 : 0;
    pose.tilt += (tilt - pose.tilt) * (1 - Math.exp(-dt * 14));
    pose.look +=
      ((flying ? 0.6 : cat.hold >= 0 ? -0.2 : -0.5) - pose.look) * (1 - Math.exp(-dt * 8));
    if (!calm) {
      const sway = cat.hold >= 0 ? Math.sin(clock * 16) * 0.5 : Math.sin(clock * 1.9);
      pose.tail += ((flying ? -cat.vy / 420 : sway) - pose.tail) * (1 - Math.exp(-dt * 9));
      const blink = clock % 3.7;
      pose.blink = blink < 0.16 ? Math.sin((blink / 0.16) * Math.PI) : 0;
    }

    for (const q of puffs) {
      q.age += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= Math.exp(-dt * 1.6);
    }
    puffs = puffs.filter((q) => q.age < q.life);
    for (const q of sparks) q.age += dt;
    sparks = sparks.filter((q) => q.age < 0.6);
    nextPuff -= dt;
    if (nextPuff < 0 && !calm) {
      nextPuff = 0.55;
      // Somebody is always still up, with the stove on.
      const near = houses.filter(
        (h) => h !== cat.on && h.cx > camera - 40 && h.cx < camera + wide + 40,
      );
      const h = near[Math.floor(hash(clock, 3) * near.length)];
      if (h) puffs.push({ x: h.cx, y: h.top, vx: 14, vy: -34, r: 11, age: 0, life: 2.4 });
    }

    const risen = phase === "title" ? 0.42 : 0.08 + 0.92 * (1 - Math.exp(-tally.stars / 13));
    moon += (risen - moon) * (1 - Math.exp(-dt * 1.4));
    follow(dt);
  }

  function follow(dt: number) {
    const share =
      phase === "title" || phase === "over" ? (wide > 760 ? 0.6 : 0.46) : wide > 760 ? 0.27 : 0.2;
    const to = cat.x + (cat.on || cat.line ? 0 : cat.vx * 0.12) - wide * share;
    camera =
      dt < 0 ? to : camera + (to - camera) * (1 - Math.exp(-dt * (phase === "title" ? 3 : 4.2)));
  }

  /** A star sinks slowly over every gap and starts again at the top until somebody catches it. */
  function starAt(h: House) {
    const t = calm ? 0.52 : (clock * 0.085 + h.star.phase) % 1;
    return { x: h.star.x - 36 + t * 62, y: 90 + t * 370, t };
  }

  function starShape(x: number, y: number, r: number, turn: number) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = turn + (i * Math.PI) / 5 - Math.PI / 2;
      const d = i % 2 ? r * 0.5 : r;
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
    c.lineJoin = "round";
    c.lineWidth = r * 0.35;
    c.fill();
    c.stroke();
  }

  function draw() {
    const px = unit * ratio;
    const drop = high - GROUND - (high - GROUND) * 0.3;
    c.setTransform(px, 0, 0, px, 0, 0);
    c.fillStyle = col.paper;
    c.fillRect(0, 0, wide, high);

    // The moon and three rings of paler sky.
    const mx = wide * (wide > 760 ? 0.76 : 0.7);
    const my = high * (0.7 - 0.54 * moon);
    const mr = Math.min(96, wide * 0.15);
    c.fillStyle = col.glow;
    for (const r of [4.1, 2.8, 1.75]) {
      c.globalAlpha = 0.36;
      c.beginPath();
      c.arc(mx, my, mr * r, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(mx, my, mr, 0, 7);
    c.fill();
    c.strokeStyle = col.ink;
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = col.paper;
    for (const [x, y, r] of [
      [-0.35, -0.3, 0.2],
      [0.32, 0.08, 0.27],
      [-0.2, 0.42, 0.13],
      [0.18, -0.52, 0.1],
    ]) {
      c.beginPath();
      c.arc(mx + x * mr, my + y * mr, r * mr, 0, 7);
      c.fill();
    }

    // Two layers of town behind, each at its own pace.
    const start = houses[HOME].cx;
    for (const [pace, pitch, base, tall, fill, light, seed] of [
      [0.1, 92, 480, 150, col.far, null, 11],
      [0.32, 118, 540, 150, col.mid, col.paper, 23],
    ] as const) {
      const shift = calm ? 0 : (camera - start) * pace;
      c.save();
      c.translate(-shift, drop);
      const a = Math.floor((shift - 60) / pitch) - 1;
      for (let n = a; n < a + wide / pitch + 4; n++)
        drawFar(c, n, pitch, base, tall, high, fill, light, seed);
      c.restore();
    }

    c.save();
    c.translate(-camera, drop);
    const visible = houses.filter((h) => h.x + h.w + 260 > camera && h.x < camera + wide + 60);

    c.fillStyle = col.smoke;
    for (const q of puffs) {
      const t = q.age / q.life;
      const r = q.r * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85)) * (1 + t);
      c.beginPath();
      c.arc(q.x, q.y, Math.max(0, r), 0, 7);
      c.fill();
    }

    c.fillStyle = col.star;
    c.strokeStyle = col.star;
    for (const h of visible) {
      if (h.star.caught || h.n < cat.reached) continue;
      const s = starAt(h);
      const size = 11 * Math.min(1, s.t * 9, (1 - s.t) * 9);
      if (size <= 0) continue;
      starShape(s.x, s.y, size, Math.sin(clock * 1.6 + h.n) * 0.3);
      c.lineCap = "round";
      c.lineWidth = 2.2;
      c.beginPath();
      for (const [dx, len] of [
        [-6, 30],
        [2, 44],
      ]) {
        c.moveTo(s.x + dx - 4, s.y - 22);
        c.lineTo(s.x + dx - 4 - len * 0.17, s.y - 22 - len * Math.min(1, s.t * 6));
      }
      c.stroke();
    }

    for (const h of visible) drawHouse(c, h, high, col);
    for (const h of visible) if (h.line) drawLine(c, h.line, h.n, col);

    // The path of the jump, drawn ahead while the button is held.
    if (cat.hold >= 0 && cat.on && phase === "play") {
      const v = leap(power());
      c.fillStyle = col.star;
      for (let i = 1; i < 12; i++) {
        const t = i * 0.085;
        const y = cat.y - 26 + v.vy * t + (G / 2) * t * t;
        if (y > cat.y + 60) break;
        c.beginPath();
        c.arc(cat.x + v.vx * t, y, 3.4 - i * 0.14, 0, 7);
        c.fill();
      }
    }
    const shiver = power() === 1 && cat.on && !calm ? Math.sin(clock * 70) * 0.9 : 0;
    drawCat(c, cat.x + shiver, cat.y, pose, col);

    c.strokeStyle = col.star;
    c.lineCap = "round";
    for (const q of sparks) {
      const t = q.age / 0.6;
      const e = 1 - (1 - t) ** 3;
      c.lineWidth = 4 * (1 - t);
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.3;
        c.moveTo(q.x + Math.cos(a) * (12 + 26 * e), q.y + Math.sin(a) * (12 + 26 * e));
        c.lineTo(q.x + Math.cos(a) * (18 + 40 * e), q.y + Math.sin(a) * (18 + 40 * e));
      }
      c.stroke();
    }
    c.restore();
  }

  function tick(now: number) {
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    quiet += dt;
    if (phase === "play" && quiet > 45) set("paused");
    // Small steps keep the springs honest at any frame rate.
    const steps = Math.max(1, Math.ceil(dt / 0.009));
    if (phase !== "paused") for (let i = 0; i < steps; i++) live(dt / steps);
    draw();
    const moving = phase === "play" || (phase !== "paused" && !calm && now < awake);
    frame = moving && seen ? requestAnimationFrame(tick) : 0;
  }

  function wake(seconds = 14) {
    awake = performance.now() + seconds * 1000;
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function set(next: Phase) {
    phase = next;
    cat.hold = -1;
    quiet = 0;
    on.phase(next);
    wake();
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    ratio = Math.min(2, devicePixelRatio || 1);
    unit = Math.min(box.height / GROUND, box.width / 560);
    // A long low window would make the town tiny in width; a wide one simply shows more of it.
    unit = Math.max(unit, 0.5);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    wide = box.width / unit;
    high = box.height / unit;
    follow(-1);
    draw();
  }

  return {
    start() {
      houses = build(26);
      Object.assign(tally, { stars: 0, chimneys: 0, lives: LIVES });
      const h = houses[HOME];
      Object.assign(cat, {
        x: h.cx,
        y: h.top,
        vx: 0,
        vy: 0,
        on: h,
        roof: false,
        reached: HOME,
        hold: -1,
        line: null,
      });
      puffs = [];
      on.tally({ ...tally });
      set("play");
    },
    pause() {
      if (phase === "play") set("paused");
    },
    resume() {
      if (phase === "paused") set("play");
    },
    press() {
      quiet = 0;
      if (phase === "play" && cat.on) cat.hold = 0;
    },
    release() {
      if (cat.hold < 0) return;
      const v = leap(power());
      cat.hold = -1;
      if (phase !== "play" || !cat.on) return;
      Object.assign(cat, { on: null, roof: false, vx: v.vx, vy: v.vy });
      if (!calm) tallSpeed = 11;
    },
    show(visible: boolean) {
      seen = visible;
      if (!visible) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (phase === "play") {
          phase = "paused";
          cat.hold = -1;
          on.phase("paused");
        }
      } else wake();
    },
    wake,
    resize,
    /** For tests and for the curious: where things are, in town units. */
    look() {
      const next = houses[(cat.on?.n ?? cat.reached) + 1];
      return {
        x: cat.x,
        y: cat.y,
        ground: !!cat.on,
        bounce: !!cat.line,
        next: next.cx,
        top: next.top,
        ...tally,
      };
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      seen = false;
    },
  };
}
