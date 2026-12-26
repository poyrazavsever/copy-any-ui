/*
 * The tree on the wall. It is drawn on one canvas; a second, smaller one repeats the drawing in a
 * single colour and CSS blurs it into the shadow. Nothing is drawn while nothing moves.
 */
import { FRUIT, LEAF, type Paint, paintAll, type Sheets } from "./leaves";
import { along, columnAt, GROUND, type Size, spot, type Way, wayOf, wireAt } from "./shape";
import { type BranchId, type Build, byId, type Skill, skills } from "./skills";

type Leaf = {
  s: number;
  side: 1 | -1;
  size: number;
  angle: number;
  tint: number;
  flat: number;
  back: boolean;
  /** When the tip of the shoot has passed, as a share of the whole growth. */
  born: number;
  swing: number;
  speed: number;
};
type Shoot = {
  skill: Skill;
  way: Way;
  leaves: Leaf[];
  /** Growth from 0 to 1, and how long it still has to wait before it starts. */
  t: number;
  wait: number;
  grown: boolean;
  load: number;
  sway: number;
  speed: number;
};
type Falling = {
  kind: "leaf" | "fruit" | "wood" | "petal";
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  size: number;
  tint: number;
  branch: BranchId;
  points: { x: number; y: number }[];
  age: number;
  rest: boolean;
};
type Hooks = { snip: () => void; bloom: () => void };

const SECONDS = 1.75;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Slow start, quick middle, calm end: how a real shoot lengthens over a season. */
const sigmoid = (x: number) => 1 / (1 + Math.exp(-7.5 * (x - 0.42)));
const growth = (x: number) => (sigmoid(clamp(x)) - sigmoid(0)) / (sigmoid(1) - sigmoid(0));
const back = (x: number, over = 1.9) => {
  const k = clamp(x) - 1;
  return 1 + (over + 1) * k * k * k + over * k * k;
};

/** Always the same number for the same seed, so the tree looks the same on every visit. */
const chance = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export function makeVine(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  shade: HTMLCanvasElement,
  hooks: Hooks,
) {
  const c = canvas.getContext("2d");
  const sc = shade.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const css = getComputedStyle(stage);
  const paint: Paint = (name) => css.getPropertyValue(name).trim();
  const wood = paint("--sec-wood");
  const green = paint("--sec-leaf");
  const bud = paint("--sec-bud");
  let sheets: Sheets | null = null;
  let shoots: Shoot[] = [];
  let falling: Falling[] = [];
  let size: Size = { w: 1, h: 1 };
  let off = { x: 0, y: 0 };
  let u = 1;
  let radius = 28;
  let frame = 0;
  let last = 0;
  let seen = true;
  let build: Build = [];
  let ahead: { path: Build; t: number } = { path: [], t: 0 };
  let trunk: Way | null = null;

  const node = (id: string) => stage.querySelector<HTMLElement>(`[data-node="${id}"]`);

  /* ---------- layout ---------- */
  function measure() {
    const box = stage.getBoundingClientRect();
    const own = canvas.getBoundingClientRect();
    if (!box.width || !c || !sc) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    size = { w: box.width, h: box.height };
    off = { x: box.left - own.left, y: box.top - own.top };
    canvas.width = Math.round(own.width * dpr);
    canvas.height = Math.round(own.height * dpr);
    shade.width = Math.round(own.width / 2);
    shade.height = Math.round(own.height / 2);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    u = Math.min(size.w / 960, size.h / 820) * (size.w < 600 ? 1.4 : 1);
    radius = (stage.querySelector<HTMLElement>("[data-disc]")?.offsetWidth ?? 56) / 2;
    sheets ??= paintAll(paint);

    const labels = [...stage.querySelectorAll<HTMLElement>("[data-label]")]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 0)
      .map((r) => ({
        l: r.left - box.left - 9,
        t: r.top - box.top - 3,
        r: r.right - box.left + 9,
        b: r.bottom - box.top + 3,
      }));
    const nodes = skills.map((k) => spot(k, size));
    const blocked = (x: number, y: number) =>
      labels.some((l) => x > l.l && x < l.r && y > l.t && y < l.b);
    const near = (x: number, y: number, r: number) =>
      nodes.some((n) => Math.hypot(n.x - x, n.y - y) < r);

    shoots = skills.map((skill, i) => {
      const way = wayOf(skill, size);
      const old = shoots.find((o) => o.skill.id === skill.id);
      const leaves: Leaf[] = [];
      const step = 10.5 * u;
      for (let n = 1; n * step < way.length - radius * 0.7; n++) {
        const seed = i * 97 + n * 13;
        const s = n * step + (chance(seed) - 0.5) * 7 * u;
        const p = along(way, s);
        if (near(p.x, p.y, radius * 0.82)) continue;
        const side = (n % 2 ? 1 : -1) as 1 | -1;
        const long = (37 + chance(seed + 1) ** 1.4 * 26) * u;
        const angle = 0.62 + chance(seed + 2) * 0.85;
        const back = chance(seed + 5) < 0.34;
        const dir = p.turn + angle * side;
        const fits = [0.35, 0.7, 1.02].every((f) => {
          const x = p.x + Math.cos(dir) * long * f;
          const y = p.y + Math.sin(dir) * long * f;
          return !blocked(x, y) && !near(x, y, radius * (back ? 0.75 : 0.98));
        });
        if (!fits) continue;
        let born = 0;
        while (born < 1 && growth(born) * way.length < s) born += 0.01;
        leaves.push({
          s,
          side,
          size: long * (s > way.length * 0.82 ? 0.82 : 1),
          angle,
          tint: back ? 4 : [0, 1, 0, 2, 3, 0, 1, 2][Math.floor(chance(seed + 3) * 8)],
          flat: 0.74 + chance(seed + 4) * 0.3,
          back,
          born: born * 0.6,
          swing: 0,
          speed: 0,
        });
      }
      return {
        skill,
        way,
        leaves,
        t: old?.t ?? 0,
        wait: old?.wait ?? 0,
        grown: old?.grown ?? false,
        load: old?.load ?? 0,
        sway: 0,
        speed: 0,
      };
    });
    const x = columnAt(0) * size.w;
    trunk = wayOf({ ...skills[0], needs: null, x: 0, y: 1 } as Skill, size);
    const top = wireAt(1) * size.h;
    const ground = GROUND * size.h;
    const points: { x: number; y: number }[] = [];
    for (let y = ground + 6; y > top; y -= 4)
      points.push({ x: x + Math.sin(((ground - y) / (ground - top)) * Math.PI) * 3 * u, y });
    points.push({ x, y: top });
    trunk = {
      points,
      at: points.map((p) => points[0].y - p.y),
      length: points[0].y - top,
    };
    falling = [];
    draw();
  }

  /* ---------- drawing ---------- */
  const girth = (load: number) => u * (4.6 + 3.3 * Math.sqrt(load));

  function ribbon(
    ctx: CanvasRenderingContext2D,
    points: { x: number; y: number }[],
    width: (i: number) => number,
    colours: [string, string, string],
  ) {
    if (points.length < 2) return;
    const sides = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(points.length - 1, i + 1)];
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l, w: width(i), p };
    });
    const band = (share: number, shift: number, colour: string) => {
      ctx.beginPath();
      const edge = (k: 1 | -1) => (n: (typeof sides)[number]) => {
        /* The sun stands to the upper left: the bright band moves to that side of the shoot. */
        const lit =
          Math.sign(n.x * -0.6 + n.y * -0.8) * Math.min(1, Math.abs(n.x * -0.6 + n.y * -0.8) * 1.6);
        const d = n.w * (lit * shift + (k * share) / 2);
        ctx.lineTo(n.p.x + n.x * d, n.p.y + n.y * d);
      };
      sides.forEach(edge(1));
      [...sides].reverse().forEach(edge(-1));
      ctx.closePath();
      ctx.fillStyle = colour;
      ctx.fill();
    };
    band(1, 0, colours[0]);
    band(0.66, 0.14, colours[1]);
    band(0.2, 0.24, colours[2]);
  }

  const bark = (age: number): [string, string, string] => {
    const base = `color-mix(in oklab, ${wood}, ${green} ${Math.round((1 - age) * 62)}%)`;
    return [
      `color-mix(in oklab, ${base}, #2a1420 42%)`,
      base,
      `color-mix(in oklab, ${base}, #fff0dc 38%)`,
    ];
  };

  function bent(o: Shoot, s: number) {
    const p = along(o.way, s);
    const d = o.sway * Math.sin((Math.PI * s) / o.way.length) * u;
    return { x: p.x - Math.sin(p.turn) * d, y: p.y + Math.cos(p.turn) * d, turn: p.turn };
  }

  const reach = (o: Shoot) => growth(o.t / 0.6) * o.way.length;

  function drawLeaf(ctx: CanvasRenderingContext2D, o: Shoot, l: Leaf) {
    const open = back((o.t - l.born) / 0.24, 1.5);
    if (o.t <= l.born || !sheets) return;
    const p = bent(o, l.s);
    const k = (l.size / LEAF.length) * clamp(open, 0, 1.2);
    /* It starts folded along the shoot and swings out as it opens. */
    const turn = p.turn + l.side * (l.angle * (0.25 + 0.75 * open)) + l.swing;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(turn);
    ctx.scale(k, k * l.flat * (0.3 + 0.7 * open) * (Math.cos(turn) < 0 ? -1 : 1));
    ctx.drawImage(sheets.leaves[l.tint], -LEAF.stalk, -LEAF.h / 2);
    ctx.restore();
  }

  function drawWires(ctx: CanvasRenderingContext2D) {
    const from = columnAt(-3) * size.w - radius - 26 * u;
    const to = canvas.getBoundingClientRect().width - off.x;
    for (let i = 0; i < 5; i++) {
      const y = wireAt(i) * size.h;
      ctx.lineCap = "butt";
      for (const [dy, w, colour] of [
        [0, 2.6, "#7c6f70"],
        [-0.6, 1, "#efe6e2"],
      ] as const) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = Math.max(1, w * Math.max(u, 0.6));
        ctx.beginPath();
        ctx.moveTo(from, y + dy);
        ctx.lineTo(to, y + dy);
        ctx.stroke();
      }
      const r = Math.max(4, 7 * u);
      ctx.strokeStyle = "#5f5254";
      ctx.lineWidth = Math.max(1.6, 3 * u);
      ctx.beginPath();
      ctx.arc(from - r, y, r, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = "#f2e9e6";
      ctx.lineWidth = Math.max(0.7, 1.1 * u);
      ctx.beginPath();
      ctx.arc(from - r - 0.4, y - 0.4, r + 0.5, 3.3, 5);
      ctx.stroke();
    }
  }

  function drawAhead(ctx: CanvasRenderingContext2D) {
    const list = ahead.path.filter((id) => !build.includes(id));
    const all = list.reduce(
      (n, id) => n + (shoots.find((o) => o.skill.id === id)?.way.length ?? 0),
      0,
    );
    let go = all * (1 - (1 - ahead.t) ** 3);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const id of list) {
      const o = shoots.find((k) => k.skill.id === id);
      if (!o || go <= 0) break;
      const end = Math.min(go, o.way.length);
      go -= o.way.length;
      ctx.strokeStyle = bud;
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      for (let s = 0; s < end; s += 4) {
        const p = along(o.way, s);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.fillStyle = bud;
      let side = 1;
      for (let s = 20 * u; s < end - radius * 0.9; s += 17 * u) {
        const p = along(o.way, s);
        side = -side;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.turn + side * 0.75);
        ctx.beginPath();
        ctx.ellipse(8.5 * u, 0, 7.5 * u, 3.6 * u, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawStem(ctx: CanvasRenderingContext2D, o: Shoot) {
    const end = reach(o);
    if (end < 2) return;
    const kids = shoots.filter((k) => k.skill.needs === o.skill.id);
    const base = girth(o.load);
    const tip = Math.max(3.4 * u, ...kids.map((k) => (k.t > 0 ? girth(k.load) : 0)));
    const points: { x: number; y: number }[] = [];
    const s: number[] = [];
    for (let d = 0; d < end; d += 4) {
      points.push(bent(o, d));
      s.push(d);
    }
    points.push(bent(o, end));
    s.push(end);
    const soft = 46 * u;
    ribbon(
      ctx,
      points,
      (i) => {
        const w = base + (tip - base) * (s[i] / o.way.length);
        const young = o.t < 0.62 ? clamp((end - s[i]) / soft, 0.28, 1) : 1;
        return w * young;
      },
      bark(clamp((o.load - 0.4) / 4)),
    );
    /* Raffia where the shoot lies along its wire. */
    for (let d = 44 * u; d < Math.min(end, o.way.length - radius) - 14 * u; d += 74 * u) {
      const p = along(o.way, d);
      if (Math.abs(Math.sin(p.turn)) > 0.03) continue;
      for (const [dx, colour] of [
        [-2.6, "#b98a4a"],
        [0, "#e9c98b"],
        [2.6, "#c99d5c"],
      ] as const) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(p.x + dx * u - 1.4 * u, p.y - base * 0.62);
        ctx.quadraticCurveTo(p.x + dx * u + 2 * u, p.y, p.x + dx * u - 0.6 * u, p.y + base * 0.62);
        ctx.stroke();
      }
    }
  }

  function drawTrunk(ctx: CanvasRenderingContext2D) {
    if (!trunk) return;
    const load = shoots.reduce((n, o) => n + (o.skill.needs ? 0 : o.load), 0);
    const top = girth(Math.max(2.4, load * 0.6));
    const foot = girth(Math.max(7, load * 1.25)) * 1.12;
    const n = trunk.points.length;
    const width = (i: number) => {
      const s = i / (n - 1);
      return (
        top +
        (foot - top) * (1 - s) ** 1.3 +
        26 * u * Math.exp(-s * 22) +
        Math.sin(s * 26) * 0.9 * u
      );
    };
    const colours = bark(1);
    ribbon(ctx, trunk.points, width, colours);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.3 * u;
    for (let i = 3; i < n - 3; i += 1) {
      if (chance(i * 3.1) < 0.45) continue;
      const w = width(i);
      const p = trunk.points[i];
      const x = p.x + (chance(i * 7.7) - 0.5) * w * 0.72;
      ctx.strokeStyle = chance(i) < 0.6 ? colours[0] : colours[2];
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(x, p.y);
      ctx.quadraticCurveTo(
        x + (chance(i * 2) - 0.5) * 5 * u,
        p.y - 7 * u,
        x,
        p.y - (8 + chance(i * 5) * 16) * u,
      );
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /** Grass at the foot of the wall, thicker around the trunk. */
  function drawGrass(ctx: CanvasRenderingContext2D) {
    const ground = GROUND * size.h;
    const x0 = columnAt(0) * size.w;
    const dark = paint("--sec-ground");
    for (let i = 0; i < 74; i++) {
      const near = i < 40;
      const x = near
        ? x0 + (chance(i * 3.3) + chance(i * 9.1) - 1) * 88 * u
        : (chance(i * 5.7) * 1.1 - 0.05) * size.w;
      const h = (near ? 16 + chance(i) * 26 : 7 + chance(i) * 12) * u;
      const lean = (chance(i * 1.7) - 0.5) * 20 * u;
      const w = (2.2 + chance(i * 4.1) * 1.8) * u;
      ctx.fillStyle = `color-mix(in oklab, ${dark}, ${green} ${Math.round(chance(i * 2.3) * 55)}%)`;
      ctx.beginPath();
      ctx.moveTo(x - w, ground + 3);
      ctx.quadraticCurveTo(x - w * 0.6, ground - h * 0.6, x + lean, ground - h);
      ctx.quadraticCurveTo(x + w * 0.8, ground - h * 0.5, x + w, ground + 3);
      ctx.fill();
    }
  }

  function drawFruit(ctx: CanvasRenderingContext2D, o: Shoot) {
    if (!sheets || o.t < 0.56) return;
    const p = o.way.points[o.way.points.length - 1];
    const stamp = (img: HTMLCanvasElement, r: number, turn = 0) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(turn);
      const k = (r / 62) * (FRUIT / 2);
      ctx.drawImage(img, -k, -k, k * 2, k * 2);
      ctx.restore();
    };
    const open = back((o.t - 0.56) / 0.14);
    const gone = clamp((o.t - 0.76) / 0.1);
    if (gone < 1)
      stamp(sheets.blossom, radius * 0.8 * Math.max(0, open) * (1 - gone * 0.4), (1 - open) * 1.4);
    const ripe = back((o.t - 0.72) / 0.28, 2.4);
    if (o.t > 0.72) stamp(sheets.fruit[o.skill.branch], radius * Math.max(0, ripe));
  }

  function drawFalling(ctx: CanvasRenderingContext2D) {
    if (!sheets) return;
    for (const f of falling) {
      ctx.save();
      ctx.globalAlpha = clamp(f.age / 0.5);
      ctx.translate(f.x, f.y);
      ctx.rotate(f.turn);
      if (f.kind === "leaf") {
        const k = f.size / LEAF.length;
        ctx.scale(k, k * (f.rest ? 0.45 : 0.35 + 0.6 * Math.abs(Math.sin(f.turn * 1.7))));
        ctx.drawImage(sheets.leaves[f.tint], -LEAF.w / 2, -LEAF.h / 2);
      } else if (f.kind === "fruit") {
        const k = (f.size / 62) * (FRUIT / 2);
        ctx.drawImage(sheets.fruit[f.branch], -k, -k, k * 2, k * 2);
      } else if (f.kind === "petal") {
        ctx.fillStyle = "#fff4f2";
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size, f.size * (0.3 + 0.4 * Math.abs(Math.sin(f.turn * 2))), 0, 0, 7);
        ctx.fill();
      } else {
        const n = f.points.length;
        ribbon(ctx, f.points, (i) => f.size * (1 - (0.5 * i) / n), bark(0.3));
      }
      ctx.restore();
    }
  }

  function draw() {
    if (!c || !sc || !sheets) return;
    const w = canvas.width;
    const h = canvas.height;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.restore();
    c.save();
    c.translate(off.x, off.y);
    drawWires(c);
    drawAhead(c);
    for (const o of shoots) for (const l of o.leaves) if (l.back) drawLeaf(c, o, l);
    for (const o of [...shoots].reverse()) drawStem(c, o);
    drawTrunk(c);
    drawGrass(c);
    for (const o of shoots) for (const l of o.leaves) if (!l.back) drawLeaf(c, o, l);
    for (const o of shoots) drawFruit(c, o);
    drawFalling(c);
    c.restore();

    sc.globalCompositeOperation = "copy";
    sc.drawImage(canvas, 0, 0, shade.width, shade.height);
    sc.globalCompositeOperation = "source-in";
    sc.fillStyle = paint("--sec-shade");
    sc.fillRect(0, 0, shade.width, shade.height);
    /* The wall ends at the soil, and so does its shadow. */
    const foot = (off.y + GROUND * size.h) / 2 - 10;
    sc.clearRect(0, foot, shade.width, shade.height);
    stage.dataset.live = "true";
  }

  /* ---------- time ---------- */
  function mark(o: Shoot) {
    const e = node(o.skill.id);
    if (e) e.dataset.young = String(o.grown && o.t < 0.8);
  }

  function step(dt: number) {
    let moving = false;
    const loads = new Map<string, number>();
    const loadOf = (id: string): number => {
      const known = loads.get(id);
      if (known !== undefined) return known;
      const o = shoots.find((k) => k.skill.id === id);
      const own = o ? clamp(o.t * 1.4) : 0;
      const n = shoots
        .filter((k) => k.skill.needs === id)
        .reduce((m, k) => m + loadOf(k.skill.id), own);
      loads.set(id, n);
      return n;
    };
    for (const o of shoots) {
      const to = loadOf(o.skill.id);
      o.load += (to - o.load) * Math.min(1, dt * 5);
      if (Math.abs(to - o.load) > 0.01) moving = true;
      if (o.grown && o.t < 1) {
        moving = true;
        if (o.wait > 0) o.wait -= dt;
        else {
          const before = o.t;
          o.t = Math.min(1, o.t + dt / SECONDS);
          if (before === 0) nudge(o, 5);
          if (before < 0.72 && o.t >= 0.72) {
            petals(o);
            nudge(o, 3);
            hooks.bloom();
          }
          mark(o);
        }
      }
      const spring = (v: number, speed: number, k: number, damp: number) =>
        speed + (-k * v - damp * speed) * dt;
      o.speed = spring(o.sway, o.speed, 130, 5);
      o.sway += o.speed * dt;
      if (Math.abs(o.sway) + Math.abs(o.speed) * 0.05 > 0.04) moving = true;
      else o.sway = 0;
      for (const l of o.leaves) {
        if (!l.swing && !l.speed) continue;
        l.speed = spring(l.swing, l.speed, 90, 4.4);
        l.swing += l.speed * dt;
        if (Math.abs(l.swing) + Math.abs(l.speed) * 0.05 > 0.004) moving = true;
        else l.swing = l.speed = 0;
      }
    }
    if (ahead.t < 1 && ahead.path.length) {
      ahead.t = Math.min(1, ahead.t + dt / 0.45);
      moving = true;
    }
    const ground = GROUND * size.h;
    for (const f of falling) {
      moving = true;
      const low = ground - (f.kind === "fruit" ? f.size * 0.9 : f.kind === "wood" ? 4 * u : 3);
      if (f.rest) {
        f.age -= dt;
        continue;
      }
      const light = f.kind === "leaf" || f.kind === "petal";
      f.vy += (light ? 420 : 1900) * u * dt;
      if (light) {
        f.vy *= 1 - 2.6 * dt;
        f.vx += Math.sin(f.turn * 1.7) * 330 * u * dt;
        f.vx *= 1 - 1.2 * dt;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.turn += f.spin * dt;
      if (f.y > low) {
        f.y = low;
        if (!light && f.vy > 190 * u) {
          f.vy *= -0.34;
          f.vx *= 0.7;
          f.spin = f.vx / Math.max(8, f.size);
        } else {
          f.rest = true;
          if (light) f.turn = Math.round(f.turn / Math.PI) * Math.PI;
        }
      }
    }
    falling = falling.filter((f) => f.age > 0);
    return moving;
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const more = step(dt);
    draw();
    if (more && seen) frame = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /* ---------- events ---------- */
  /** A push at one place: every shoot nearby gives way and swings back. */
  function nudge(from: Shoot, power: number) {
    const m = from.way.points[Math.floor(from.way.points.length / 2)];
    for (const o of shoots) {
      if (!o.t) continue;
      const p = o.way.points[Math.floor(o.way.points.length / 2)];
      const d = Math.hypot(p.x - m.x, p.y - m.y) / (190 * u);
      const force = power * Math.exp(-d);
      const away = o.skill.x >= from.skill.x ? 1 : -1;
      o.speed += force * 13 * away;
      for (const l of o.leaves) l.speed += force * 0.42 * (chance(l.s) - 0.2) * away;
    }
  }

  function petals(o: Shoot) {
    const p = o.way.points[o.way.points.length - 1];
    for (let i = 0; i < 5; i++)
      falling.push({
        kind: "petal",
        x: p.x + Math.cos(i * 1.26) * radius * 0.6,
        y: p.y + Math.sin(i * 1.26) * radius * 0.6,
        vx: Math.cos(i * 1.26) * 90 * u,
        vy: Math.sin(i * 1.26) * 60 * u - 40 * u,
        turn: i * 1.26,
        spin: 2 + i * 0.5,
        size: 7.5 * u,
        tint: 0,
        branch: o.skill.branch,
        points: [],
        age: 0.7,
        rest: false,
      });
  }

  function drop(o: Shoot) {
    const base = { tint: 0, branch: o.skill.branch, points: [], age: 1.1, rest: false };
    for (const l of o.leaves) {
      if (o.t <= l.born + 0.05) continue;
      const p = bent(o, l.s);
      const turn = p.turn + l.angle * l.side;
      falling.push({
        ...base,
        kind: "leaf",
        x: p.x + Math.cos(turn) * l.size * 0.5,
        y: p.y + Math.sin(turn) * l.size * 0.5,
        vx: (chance(l.s) - 0.5) * 190 * u,
        vy: -chance(l.s + 3) * 90 * u,
        turn,
        spin: (chance(l.s + 7) - 0.5) * 7,
        size: l.size,
        tint: l.tint,
        age: 0.7 + chance(l.s + 9) * 0.9,
      });
    }
    const end = reach(o);
    const points = [];
    for (let s = 0; s < end; s += 6) points.push(bent(o, s));
    if (points.length > 3) {
      const m = points[Math.floor(points.length / 2)];
      falling.push({
        ...base,
        kind: "wood",
        x: m.x,
        y: m.y,
        vx: (o.skill.x >= 0 ? 1 : -1) * 30 * u,
        vy: 0,
        turn: 0,
        spin: (o.skill.x >= 0 ? 1 : -1) * 0.7,
        size: girth(1),
        points: points.map((p) => ({ x: p.x - m.x, y: p.y - m.y })),
        age: 0.5,
      });
    }
    if (o.t > 0.8) {
      const p = o.way.points[o.way.points.length - 1];
      falling.push({
        ...base,
        kind: "fruit",
        x: p.x,
        y: p.y,
        vx: (chance(o.way.length) - 0.5) * 120 * u,
        vy: -60 * u,
        turn: 0,
        spin: 1.2,
        size: radius,
      });
    }
  }

  function set(next: Build, quick: boolean) {
    const now = quick || still.matches;
    const depth = (id: string): number => {
      const up = byId[id].needs;
      return up && next.includes(up) && !build.includes(up) ? 1 + depth(up) : 0;
    };
    let cut = false;
    for (const o of shoots) {
      const has = next.includes(o.skill.id);
      if (has && !o.grown) {
        o.t = now ? 1 : 0;
        o.wait = depth(o.skill.id) * SECONDS * 0.62;
      } else if (!has && o.grown) {
        if (!now) {
          drop(o);
          nudge(o, -6);
          cut = true;
        }
        o.t = 0;
      }
      o.grown = has;
      mark(o);
    }
    build = next;
    if (cut) hooks.snip();
    if (now) {
      falling = [];
      for (let i = 0; i < 40; i++) step(0.03);
      draw();
    } else wake();
  }

  function preview(path: Build, quick = still.matches) {
    if (path.join() === ahead.path.join()) return;
    ahead = { path, t: quick ? 1 : 0 };
    if (quick) draw();
    else wake();
  }

  let hand = { x: 0, y: 0, at: 0 };
  function brush(e: PointerEvent) {
    if (still.matches || e.pointerType === "touch") return;
    const box = stage.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const gap = Math.max(8, e.timeStamp - hand.at);
    const vx = clamp((x - hand.x) / gap, -2, 2);
    const vy = clamp((y - hand.y) / gap, -2, 2);
    hand = { x, y, at: e.timeStamp };
    if (gap > 120) return;
    for (const o of shoots) {
      if (o.t < 0.3) continue;
      for (const l of o.leaves) {
        const p = along(o.way, l.s);
        const d = Math.hypot(p.x - x, p.y - y) / (64 * u);
        if (d > 1) continue;
        const dir = p.turn + l.angle * l.side;
        l.speed += (Math.cos(dir) * vy - Math.sin(dir) * vx) * (1 - d) * 1.5;
      }
    }
    wake();
  }

  measure();
  const resize = new ResizeObserver(() => measure());
  resize.observe(stage);
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  watch.observe(stage);
  stage.addEventListener("pointermove", brush);
  document.fonts?.ready.then(measure);

  return {
    set,
    preview,
    stop() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      stage.removeEventListener("pointermove", brush);
    },
  };
}

export type Vine = ReturnType<typeof makeVine>;
