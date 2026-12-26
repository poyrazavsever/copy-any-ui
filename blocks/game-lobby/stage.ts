/*
 * The carousel in three dimensions: own meshes, own paint, own light.
 * It only knows seats, animals and who is ready; everything about the game lives in lobby.ts.
 */
import { type AnimalId, animalIds, animalParts } from "./animals";
import { carve, STRIDE } from "./carve";
import {
  camera,
  chain,
  grow,
  lens,
  linear,
  type Mat,
  multiply,
  project,
  shift,
  turnY,
  turnZ,
} from "./matrix";
import { drawn, linked } from "./ready";
import {
  beadShape,
  bulbs,
  GROUND,
  ORBIT,
  poleShape,
  rideShapes,
  SEATS,
  type Shape,
  seatShape,
} from "./ride";
import { bodyFrag, bodyVert, bulbFrag, bulbVert, groundFrag, groundVert } from "./shaders";

const TAU = Math.PI * 2;
const STEP = TAU / SEATS;
/** Pace of the ride when nobody pushes it, in radians a second. */
const CRUISE = 0.2;
/** Seconds without a hand on mouse, screen or keys before the ride comes to rest. */
const PATIENCE = 30;

type Rider = {
  animal: AnimalId | null;
  ready: boolean;
  /** Size, used for popping in and out, with its speed. */
  size: number;
  grow: number;
  /** A spring for landings and little jumps: how far the rider is off its height. */
  lift: number;
  speed: number;
  /** Squash, 1 is none. */
  press: number;
  /** The change of animal that waits for the rider to be small. */
  next: AnimalId | null;
  lit: number;
};
/** Somebody on the way in: hops along the ground, waits for the free seat, jumps. */
type Guest = {
  seat: number;
  animal: AnimalId;
  time: number;
  leap: number;
  from: [number, number, number];
  hops: number;
};
type Hooks = {
  live: () => void;
  aboard: (seat: number) => void;
  poked: (seat: number) => void;
  sound: (what: "hop" | "land" | "pop") => void;
  pace: (speed: number) => void;
};
type Loaded = { vao: WebGLVertexArrayObject; count: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const wrap = (a: number) => a - Math.round(a / TAU) * TAU;

export function makeStage(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  start: { seats: (AnimalId | null)[]; ready: boolean[]; turn: number },
  hooks: Hooks,
) {
  const found = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!found) return null;
  const gl = found;
  const css = getComputedStyle(host);
  const value = (n: string) => css.getPropertyValue(n).trim();
  const colour = (n: string) => linear(value(n));
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const compile = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(type);
      if (!s) continue;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return p;
  };
  const body = compile(bodyVert, bodyFrag);
  const bulb = compile(bulbVert, bulbFrag);
  const ground = compile(groundVert, groundFrag);
  const spots = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  let now: WebGLProgram = body;
  const enter = (p: WebGLProgram) => {
    now = p;
    gl.useProgram.call(gl, p);
  };
  const at = (n: string) => {
    let m = spots.get(now);
    if (!m) {
      m = new Map();
      spots.set(now, m);
    }
    if (!m.has(n)) m.set(n, gl.getUniformLocation(now, n));
    return m.get(n) ?? null;
  };

  const load = (m: Shape, extra?: Float32Array): Loaded => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, gl.STATIC_DRAW);
    [3, 3, 2].forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, i * 12);
    });
    if (extra) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, extra, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 16, 0);
      gl.vertexAttribDivisor(3, 1);
    }
    return { vao, count: m.index.length };
  };
  const quad: Shape = {
    data: new Float32Array(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].flatMap(([x, y]) => [x, y, 0, 0, 0, 1, 0, 1]),
    ),
    index: new Uint32Array([0, 1, 2, 0, 2, 3]),
  };
  const lamps = bulbs();
  const shapes = {
    ride: rideShapes().map((s) => load(s)),
    pole: load(poleShape()),
    seat: load(seatShape()),
    bulb: load(beadShape(), lamps),
    halo: load(quad, lamps),
    plane: load(quad),
  };

  /* ---------- the carver works between two frames, never longer than a few milliseconds ---------- */
  const carved = new Map<AnimalId, Loaded>();
  const order = [
    ...start.seats.filter((a): a is AnimalId => a !== null),
    ...animalIds.filter((a) => !start.seats.includes(a)),
  ];
  const waiting = [...order];
  let bench: { id: AnimalId; work: ReturnType<typeof carve> } | null = null;
  let carving: ReturnType<typeof setTimeout> | undefined;
  let firstReady: () => void = () => {};
  const first = new Promise<void>((done) => {
    firstReady = done;
  });
  const need = start.seats.filter(Boolean).length;
  function carveOn() {
    if (dead) return;
    const until = performance.now() + 9;
    while (performance.now() < until) {
      if (!bench) {
        const id = waiting.shift();
        if (!id) return;
        bench = { id, work: carve(animalParts(id)) };
      }
      const s = bench.work.next();
      if (s.done) {
        carved.set(bench.id, load(s.value));
        gl.bindVertexArray(null);
        bench = null;
        if (carved.size === need) firstReady();
        if (ready) wake();
      }
    }
    carving = setTimeout(carveOn, 4);
  }

  /* ---------- state ---------- */
  const riders: Rider[] = start.seats.map((animal, i) => ({
    animal,
    ready: start.ready[i],
    size: 1,
    grow: 0,
    lift: 0,
    speed: 0,
    press: 1,
    next: null,
    lit: start.ready[i] ? 1 : 0,
  }));
  let guests: Guest[] = [];
  let turn = start.turn;
  let pace = 0;
  let time = 0;
  let calm = 0;
  let hold = 0;
  let chase = 0;
  let run = 0;
  /** null: waiting; otherwise seconds since the countdown began. */
  let launch: "wait" | "count" | "go" = "wait";
  let held: { id: number; x: number; y: number; time: number; far: number } | null = null;
  let frame = 0;
  let last = 0;
  let seen = true;
  let ready = false;
  let dead = false;
  let quality = 1;
  const slow = { frames: 0, sum: 0 };

  const bob = (i: number) => 1.13 + 0.2 * Math.sin(time * 1.25 + i * 2.4);
  const place = (i: number): [number, number, number] => {
    const a = turn + i * STEP;
    return [Math.sin(a) * ORBIT, bob(i) + riders[i].lift, Math.cos(a) * ORBIT];
  };

  function step(dt: number) {
    if (hold > 0 && !held) {
      hold -= dt;
      return true;
    }
    calm += dt;
    const resting = calm > PATIENCE && launch === "wait" && !guests.length;
    /* It hurries a little when somebody waits for a seat. */
    const cruise = guests.some((g) => g.leap < 0) ? 0.55 : CRUISE;
    const wanted = launch === "go" ? 5.4 : launch === "count" ? 0.75 : resting ? 0 : cruise;
    if (!held) {
      const pull = launch === "go" ? 0.9 : resting ? 0.7 : 1.1;
      pace += (wanted - pace) * (1 - Math.exp(-dt * pull));
      turn += pace * dt;
    }
    hooks.pace(pace);
    const motion = resting
      ? clamp(Math.abs(pace) / CRUISE)
      : clamp(Math.abs(pace) / CRUISE, 0.35, 3);
    time += dt * motion;
    chase += ((launch === "wait" ? 0 : 1) - chase) * (1 - Math.exp(-dt * 5));
    run += dt * (launch === "go" ? 2.6 : 1.15);

    riders.forEach((r) => {
      /* Underdamped springs: the seat gives way, comes back and settles. */
      r.speed += (-190 * r.lift - 11 * r.speed) * dt;
      r.lift += r.speed * dt;
      r.press += (1 + clamp(r.speed * 0.045, -0.2, 0.16) - r.press) * (1 - Math.exp(-dt * 26));
      const goal = r.next ? 0 : 1;
      if (r.next) {
        r.size = Math.max(0, r.size - dt * 7);
        if (r.size === 0) {
          r.animal = r.next;
          r.next = null;
          r.grow = 7;
          r.speed = 1.4;
          hooks.sound("pop");
        }
      } else {
        r.grow += (260 * (goal - r.size) - 15 * r.grow) * dt;
        r.size += r.grow * dt;
      }
      r.lit += ((r.ready ? 1 : 0) - r.lit) * (1 - Math.exp(-dt * 7));
    });

    for (const g of guests) {
      g.time += dt;
      if (g.leap < 0) {
        const n = Math.floor(g.time / 0.44);
        if (n !== g.hops) {
          g.hops = n;
          hooks.sound("hop");
        }
        const a = wrap(turn + g.seat * STEP);
        const ahead = pace >= 0 ? a > -1.0 && a < -0.1 : a < 1.0 && a > 0.1;
        /* The seat has to come past; after a while the guest jumps after it. */
        const front = Math.abs(a) < 1.3;
        if (g.time > 1.3 && (ahead || (front && g.time > 5) || g.time > 9)) {
          g.leap = 0;
          g.from = walk(g);
          hooks.sound("hop");
        }
      } else {
        g.leap += dt / 0.62;
        if (g.leap >= 1) {
          const r = riders[g.seat];
          r.animal = g.animal;
          r.size = 1;
          r.grow = 0;
          r.lift = 0;
          r.speed = -3.6;
          hooks.sound("land");
          hooks.aboard(g.seat);
        }
      }
    }
    guests = guests.filter((g) => g.leap < 1);
    return !(resting && Math.abs(pace) < 0.004 && !held);
  }

  /** Where a guest is while it hops in from the left and waits by the step. */
  function walk(g: Guest): [number, number, number] {
    const go = clamp(g.time / 1.32);
    const beat = (g.time % 0.44) / 0.44;
    const high = go < 1 ? 0.62 : 0.2;
    return [mix(side * -1, -0.95, go), GROUND + 0.6 + 4 * high * beat * (1 - beat), 4.05];
  }

  /* ---------- drawing ---------- */
  const HIGH = 2.15;
  const FAR = 10.6;
  const view = camera(HIGH, FAR, 1.72);
  const eye = [0, HIGH, FAR];
  let proj: Mat = grow(1, 1, 1);
  let all: Mat = proj;
  let box = { w: 1, h: 1 };
  let side = 6;
  /** Width of the ride in pixels. */
  let wide = 1;

  function shape(m: Loaded, model: Mat) {
    gl.uniformMatrix4fv(at("model"), false, model);
    gl.bindVertexArray(m.vao);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
  }
  const paints = new Map<AnimalId, number[]>();
  function paint(animal: AnimalId) {
    let p = paints.get(animal);
    if (!p) {
      const own = ["coat", "light"].map((k) => colour(`--${animal}-${k}`));
      p = [
        ...own,
        colour("--ride-red"),
        colour("--ride-dark"),
        colour("--ride-cream"),
        [1, 1, 1],
        colour("--ride-brass"),
      ].flat();
      paints.set(animal, p);
    }
    gl.uniform3fv(at("pal"), p);
  }
  function light() {
    gl.uniform1fv(
      at("lit"),
      riders.map((r) => r.lit),
    );
    gl.uniform1f(at("chase"), chase);
    gl.uniform1f(at("run"), run);
    gl.uniform3fv(at("warm"), colour("--ride-glow"));
  }

  function draw() {
    if (!ready || dead) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const power = 0.12 + (0.88 * riders.reduce((s, r) => s + r.lit, 0)) / SEATS;

    enter(ground);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix4fv(at("view"), false, view);
    gl.uniformMatrix4fv(at("proj"), false, proj);
    gl.uniform1f(at("level"), GROUND);
    const g = guests[0];
    const gp = g && (g.leap < 0 ? walk(g) : g.from);
    gl.uniform4f(
      at("walker"),
      gp?.[0] ?? 0,
      gp?.[2] ?? 0,
      gp ? gp[1] - GROUND - 0.6 : 0,
      g ? clamp(1 - g.leap * 2) : 0,
    );
    gl.uniform3fv(
      at("dark"),
      colour("--ride-shadow").map((v) => v ** (1 / 2.2)),
    );
    gl.uniform3fv(at("warm"), colour("--ride-glow"));
    gl.uniform1f(at("power"), mix(power, 1.2, chase));
    gl.bindVertexArray(shapes.plane.vao);
    gl.drawElements(gl.TRIANGLES, shapes.plane.count, gl.UNSIGNED_INT, 0);

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    enter(body);
    gl.uniformMatrix4fv(at("view"), false, view);
    gl.uniformMatrix4fv(at("proj"), false, proj);
    gl.uniform3fv(at("eye"), eye);
    gl.uniform3fv(at("sky"), colour("--sec-bg"));
    gl.uniform1f(at("turn"), turn);
    light();
    const blob = new Float32Array(32);
    riders.forEach((r, i) => {
      const [x, y, z] = place(i);
      blob.set([x, z, turn + i * STEP, r.animal ? y : 2.2], i * 4);
    });
    gl.uniform4fv(at("blob"), blob);
    const wheel = turnY(turn);
    paint("hare");
    for (const m of shapes.ride) shape(m, wheel);
    riders.forEach((r, i) => {
      const a = turn + i * STEP;
      const [x, y, z] = place(i);
      paint("hare");
      shape(shapes.pole, chain(shift(x, 0, z), turnY(a)));
      const m = r.animal && carved.get(r.animal);
      if (!m) {
        shape(shapes.seat, chain(shift(x, y - 0.1, z), turnY(a)));
        return;
      }
      if (!r.animal || r.size < 0.02) return;
      paint(r.animal);
      const wide = r.size / Math.sqrt(r.press);
      const rock = 0.075 * Math.cos(time * 1.25 + i * 2.4);
      shape(m, chain(shift(x, y, z), turnY(a), turnZ(rock), grow(wide, r.size * r.press, wide)));
    });
    for (const g of guests) {
      const m = carved.get(g.animal);
      if (!m) continue;
      paint(g.animal);
      if (g.leap < 0) {
        const [x, y, z] = walk(g);
        const beat = (g.time % 0.44) / 0.44;
        const flat =
          1 -
          0.2 * Math.exp(-(Math.min(beat, 1 - beat) ** 2) * 90) +
          0.07 * Math.sin(beat * Math.PI);
        const yaw = g.time > 1.32 ? 0.35 : 0;
        shape(
          m,
          chain(
            shift(x, y - (1 - flat) * 0.5, z),
            turnY(yaw),
            turnZ(0.28 * Math.cos(beat * Math.PI)),
            grow(1 / Math.sqrt(flat), flat, 1 / Math.sqrt(flat)),
          ),
        );
      } else {
        const t = clamp(g.leap);
        const to = place(g.seat);
        const u = t * t * (2 - t);
        const arch = Math.sin(t * Math.PI) * 1.25;
        shape(
          m,
          chain(
            shift(
              mix(g.from[0], to[0], u),
              mix(g.from[1], to[1], ease(t)) + arch,
              mix(g.from[2], to[2], u),
            ),
            turnY(mix(0.35, wrap(turn + g.seat * STEP), ease(t))),
            turnZ(0.5 * Math.cos(t * Math.PI)),
            grow(0.94, 1.1 - 0.1 * t, 0.94),
          ),
        );
      }
    }

    enter(bulb);
    gl.uniformMatrix4fv(at("view"), false, view);
    gl.uniformMatrix4fv(at("proj"), false, proj);
    gl.uniformMatrix4fv(at("model"), false, wheel);
    gl.uniform3fv(at("glass"), colour("--ride-brass"));
    light();
    gl.uniform1f(at("halo"), 0);
    gl.uniform1f(at("size"), 0.058);
    gl.bindVertexArray(shapes.bulb.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, shapes.bulb.count, gl.UNSIGNED_INT, 0, lamps.length / 4);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.uniform1f(at("halo"), 1);
    gl.uniform1f(at("size"), 0.36);
    gl.bindVertexArray(shapes.halo.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, shapes.halo.count, gl.UNSIGNED_INT, 0, lamps.length / 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  /** Lay the name tags over the riders they belong to. */
  const tags = [...host.querySelectorAll<HTMLElement>("[data-seat]")];
  function follow() {
    for (const e of tags) {
      const i = Number(e.dataset.seat);
      const [x, y, z] = place(i);
      const [px, py] = project(all, x, y - 0.98, z);
      const near = clamp((z - 0.2) / 0.5);
      e.style.transform = `translate(${((px * 0.5 + 0.5) * box.w).toFixed(1)}px, ${((0.5 - py * 0.5) * box.h).toFixed(1)}px)`;
      e.style.opacity = near.toFixed(2);
      e.style.zIndex = `${Math.round(z * 10 + 40)}`;
      e.style.visibility = near < 0.05 ? "hidden" : "visible";
    }
  }

  function measure() {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2) * quality;
    box = { w: r.width, h: r.height };
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    /* --cx and --cy: where the middle of the ride is; --wide and --tall: the most it may take. */
    const num = (n: string) => Number.parseFloat(value(n)) || 0;
    const cx = (num("--cx") / 100) * 2 - 1;
    const cy = 1 - (num("--cy") / 100) * 2;
    wide = Math.min((num("--wide") / 100) * r.width, (num("--tall") / 100) * r.height);
    const tall = (3.45 / FAR / wide) * r.height;
    proj = lens(tall, r.width / r.height, cx, cy);
    all = multiply(proj, view);
    side = (((1 + cx) * tall * r.width) / r.height) * (FAR - 4) + 1.2;
    follow();
    draw();
  }

  function tick(at_: number) {
    frame = 0;
    if (dead) return;
    const gap = at_ - last;
    const dt = Math.min(0.034, Math.max(0.001, gap / 1000));
    last = at_;
    /* A slow chip gets fewer pixels instead of fewer frames. */
    slow.frames++;
    slow.sum += Math.min(gap, 200);
    if (slow.frames === 40) {
      if (slow.sum / 40 > 27 && quality > 0.55) {
        quality *= 0.75;
        measure();
      }
      slow.frames = 0;
      slow.sum = 0;
    }
    const more = step(dt);
    follow();
    draw();
    if (more && seen) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (dead || !ready) return;
    if (still.matches) {
      settle();
      return;
    }
    if (frame || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  /** Without movement: everything is at once where it would come to rest. */
  function settle() {
    for (const g of guests) {
      riders[g.seat].animal = g.animal;
      hooks.aboard(g.seat);
    }
    guests = [];
    for (const r of riders) {
      if (r.next) r.animal = r.next;
      Object.assign(r, { next: null, size: 1, grow: 0, lift: 0, speed: 0, press: 1 });
      r.lit = r.ready ? 1 : 0;
    }
    chase = 0;
    follow();
    draw();
  }

  /* ---------- hand ---------- */
  const stir = () => {
    calm = 0;
    if (!still.matches) wake();
  };
  const perPixel = () => 3.4 / wide;
  function press(e: PointerEvent) {
    if (e.button || launch === "go") return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, far: 0 };
    canvas.setPointerCapture(e.pointerId);
    stir();
  }
  function drag(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const dx = e.clientX - held.x;
    const dt = Math.max(4, e.timeStamp - held.time) / 1000;
    held.x = e.clientX;
    held.time = e.timeStamp;
    held.far += Math.abs(dx);
    turn += dx * perPixel();
    pace = mix(pace, clamp((dx * perPixel()) / dt, -9, 9), 0.4);
    if (still.matches) {
      follow();
      draw();
    }
  }
  function release(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    if (e.timeStamp - held.time > 90) pace = 0;
    const poke = held.far < 6 && e.type === "pointerup";
    held = null;
    if (poke) {
      const r = canvas.getBoundingClientRect();
      let best = -1;
      let depth = -9;
      riders.forEach((_, i) => {
        const [x, y, z] = place(i);
        const [px, py] = project(all, x, y, z);
        const d = Math.hypot(
          (px * 0.5 + 0.5) * r.width - (e.clientX - r.left),
          (0.5 - py * 0.5) * r.height - (e.clientY - r.top),
        );
        if (d < wide * 0.12 && z > depth) {
          best = i;
          depth = z;
        }
      });
      if (best >= 0 && depth > -1) hooks.poked(best);
    }
    wake();
  }
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  document.addEventListener("pointermove", stir, { passive: true });
  document.addEventListener("keydown", stir);
  document.addEventListener("scroll", stir, { passive: true });

  const size = new ResizeObserver(measure);
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    host.dataset.live = "false";
  };
  canvas.addEventListener("webglcontextlost", lost);
  carving = setTimeout(carveOn, 30);

  follow();
  Promise.all([linked(gl, [body, bulb, ground]), first]).then(async ([ok]) => {
    if (!ok || dead) return;
    ready = true;
    size.observe(host);
    watch.observe(host);
    measure();
    if ((await drawn(gl)) && !dead) {
      host.dataset.live = "true";
      hooks.live();
      /* The still fades out over the same picture; only then does the ride begin to turn. */
      hold = still.matches ? 0 : 0.7;
      wake();
    }
  });

  return {
    /** Of these seats, the one that comes past the entrance first. */
    soonest(seats: number[]) {
      const way = (i: number) => (((-0.55 - turn - i * STEP) % TAU) + TAU) % TAU;
      return [...seats].sort((a, b) => way(a) - way(b))[0];
    },
    /** A friend comes in from the left and jumps onto this seat. */
    board(seat: number, animal: AnimalId) {
      guests.push({ seat, animal, time: 0, leap: -1, from: [0, 0, 0], hops: 0 });
      stir();
      if (still.matches) settle();
    },
    swap(seat: number, animal: AnimalId) {
      riders[seat].next = animal;
      stir();
      if (still.matches) settle();
    },
    leave(seat: number) {
      riders[seat].animal = null;
      riders[seat].ready = false;
      stir();
      if (still.matches) settle();
    },
    ready(seat: number, on: boolean) {
      const r = riders[seat];
      if (on && !r.ready && !still.matches) r.speed = 3.4;
      r.ready = on;
      stir();
      if (still.matches) settle();
    },
    hop(seat: number) {
      if (!still.matches) riders[seat].speed = 2.8;
      stir();
    },
    launch(to: "wait" | "count" | "go") {
      launch = to;
      stir();
    },
    push(v: number) {
      if (still.matches) turn += Math.sign(v) * STEP;
      else pace = clamp(pace + v, -7, 7);
      stir();
      if (still.matches) settle();
    },
    /** For the tests and for the still picture. */
    look: () => ({ turn, pace, guests: guests.length, running: frame !== 0, quality }),
    stop() {
      dead = true;
      cancelAnimationFrame(frame);
      clearTimeout(carving);
      size.disconnect();
      watch.disconnect();
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointermove", drag);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
      document.removeEventListener("pointermove", stir);
      document.removeEventListener("keydown", stir);
      document.removeEventListener("scroll", stir);
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}

export type Stage = NonNullable<ReturnType<typeof makeStage>>;
