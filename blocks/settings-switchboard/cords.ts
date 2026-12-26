import { places, type Wire, wire } from "./lines";

/*
 * The cords. Each one is a chain of points under gravity (Verlet), tied to its outlet on one side
 * and to a plug on the other. The plug can sit in a jack, be held, hang free, wind back into the
 * outlet or fly to a jack by itself.
 */

type Way = "off" | "on" | "held" | "hang" | "wind" | "fly";
type P = { x: number; y: number };
type Cord = {
  e: number;
  p: number;
  way: Way;
  x: Float32Array;
  y: Float32Array;
  ox: Float32Array;
  oy: Float32Array;
  long: number;
  head: P;
  from: P;
  tilt: number;
  spin: number;
  t: number;
  wait: number;
  stay: boolean;
  pulse: number;
};

const N = 15;
const STEP = 1 / 120;
const PLUG = 30;
const FALL = 2500;

export type Board = ReturnType<typeof makeBoard>;

export function makeBoard(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  tell: {
    move: (cut: Wire | null, add: Wire | null) => void;
    lit: (id: Wire, on: boolean) => void;
    arrive: (id: Wire) => void;
    near: (event: number | null, place: number | null) => void;
  },
) {
  const g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const cords: Cord[] = [];
  for (let e = 0; e < 7; e++)
    for (let p = 0; p < 4; p++)
      cords.push({
        e,
        p,
        way: "off",
        x: new Float32Array(N),
        y: new Float32Array(N),
        ox: new Float32Array(N),
        oy: new Float32Array(N),
        long: 0,
        head: { x: 0, y: 0 },
        from: { x: 0, y: 0 },
        tilt: 0,
        spin: 0,
        t: 0,
        wait: 0,
        stay: false,
        pulse: -1,
      });
  const get = (e: number, p: number) => cords[e * 4 + p];

  let outlets: (P | null)[] = [];
  let holes: (P | null)[][] = [];
  let plates: DOMRect[] = [];
  let edge = new DOMRect();
  let colours: string[] = [];
  let ink = "";
  let glow = "";
  let metal = "";
  let thick = 7;
  let held: Cord | null = null;
  let aim: P = { x: 0, y: 0 };
  let last: P = { x: 0, y: 0 };
  let near: number | null = null;
  let frame = 0;
  let then = 0;
  let spare = 0;
  let still = 0;

  const paints = () => {
    const css = getComputedStyle(root);
    const v = (n: string) => css.getPropertyValue(n).trim();
    colours = [0, 1, 2, 3, 4, 0, 1].map((c) => v(`--sec-cord-${c + 1}`));
    ink = v("--sec-shade");
    glow = v("--sec-lamp");
    metal = v("--sec-metal");
  };

  /** The cords of one outlet leave it side by side. */
  const anchor = (c: Cord) => {
    const o = outlets[c.e];
    return o && { x: o.x + (c.p - 1.5) * thick * 1.25, y: o.y };
  };

  const slack = (e: number, p: number) => {
    const a = outlets[e];
    const b = holes[p]?.[e];
    if (!a || !b) return 0;
    /* Low cords get less slack, so that they do not lie on the floor of the board. */
    const room = Math.max(
      0.05,
      Math.min(1, (edge.height - Math.max(a.y, b.y)) / (edge.height * 0.3)),
    );
    return (
      Math.hypot(b.x - 20 - a.x, b.y + 22 - a.y) * (1.01 + 0.05 * room) +
      (34 + ((e * 5 + p * 3) % 7) * 7) * room
    );
  };

  /** Puts a chain in place at once, hanging as it would after a while. */
  const settle = (c: Cord) => {
    const a = anchor(c);
    const b = holes[c.p]?.[c.e];
    if (!a || !b) return;
    c.way = "on";
    c.head = { ...b };
    c.long = slack(c.e, c.p);
    c.tilt = 0;
    c.spin = 0;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      c.x[i] = c.ox[i] = a.x + (b.x - a.x) * u;
      c.y[i] = c.oy[i] = a.y + (b.y + PLUG - a.y) * u + Math.sin(u * Math.PI) * 60;
    }
    for (let i = 0; i < 260; i++) step(c, 0.94);
    for (let i = 0; i < N; i++) {
      c.ox[i] = c.x[i];
      c.oy[i] = c.y[i];
    }
  };

  function step(c: Cord, keep = 0.988) {
    const a = anchor(c);
    if (!a || c.way === "off") return 0;
    const free = c.way === "hang" || c.way === "wind";
    let quick = 0;
    for (let i = 1; i < N; i++) {
      if (i === N - 1 && !free) break;
      const vx = (c.x[i] - c.ox[i]) * keep;
      const vy = (c.y[i] - c.oy[i]) * keep;
      c.ox[i] = c.x[i];
      c.oy[i] = c.y[i];
      c.x[i] += vx;
      c.y[i] += vy + FALL * STEP * STEP;
      quick = Math.max(quick, Math.abs(vx) + Math.abs(vy + FALL * STEP * STEP));
    }
    if (!free) {
      /* The plug leans to the side its cord comes from. */
      const pull = Math.max(-0.75, Math.min(0.75, (c.x[N - 4] - c.head.x) / 90));
      const want = c.way === "held" ? pull * 0.5 - (aim.x - last.x) * 0.02 : pull;
      c.spin += ((want - c.tilt) * 420 - c.spin * 26) * STEP;
      c.tilt += c.spin * STEP;
      quick = Math.max(quick, Math.abs(c.spin) * 0.05);
      c.x[N - 1] = c.head.x + Math.sin(c.tilt) * PLUG;
      c.y[N - 1] = c.head.y + Math.cos(c.tilt) * PLUG;
    }
    const part = Math.max(0.5, c.long / (N - 1));
    for (let k = 0; k < 34; k++) {
      c.x[0] = a.x;
      c.y[0] = a.y;
      for (let i = 0; i < N - 1; i++) {
        const dx = c.x[i + 1] - c.x[i];
        const dy = c.y[i + 1] - c.y[i];
        const d = Math.hypot(dx, dy) || 0.001;
        const off = (d - part) / d;
        const fixA = i === 0;
        const fixB = i + 1 === N - 1 && !free;
        /* The plug is heavier than the cord. */
        const wa = fixA ? 0 : 1;
        const wb = fixB ? 0 : i + 1 === N - 1 ? 0.3 : 1;
        const sum = wa + wb || 1;
        c.x[i] += (dx * off * wa) / sum;
        c.y[i] += (dy * off * wa) / sum;
        c.x[i + 1] -= (dx * off * wb) / sum;
        c.y[i + 1] -= (dy * off * wb) / sum;
      }
    }
    const floor = edge.height - thick - (free ? PLUG + 4 : 6);
    for (let i = 1; i < N - 1; i++)
      if (c.y[i] > floor) {
        c.y[i] = floor;
        c.ox[i] += (c.x[i] - c.ox[i]) * 0.3;
      }
    if (free) {
      const dx = c.x[N - 1] - c.x[N - 3];
      const dy = c.y[N - 1] - c.y[N - 3];
      const d = Math.hypot(dx, dy) || 1;
      c.head = { x: c.x[N - 1] + (dx / d) * PLUG, y: c.y[N - 1] + (dy / d) * PLUG };
    }
    return quick;
  }

  const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  const plugIn = (c: Cord) => {
    const b = holes[c.p][c.e];
    if (!b) return;
    c.way = "on";
    c.head = { ...b };
    /* The knock of the click runs back along the cord. */
    for (let i = 4; i < N - 1; i++) c.oy[i] -= 2.2 * (i / N);
    c.spin += 5;
    tell.lit(wire(c.e, c.p), true);
    tell.arrive(wire(c.e, c.p));
  };

  const drive = (c: Cord, dt: number) => {
    if (c.way === "held") {
      const b = near === null ? null : holes[near][c.e];
      const to = b ? { x: b.x, y: b.y - 5 } : aim;
      const rate = 1 - Math.exp(-dt * (b ? 22 : 60));
      c.head = { x: c.head.x + (to.x - c.head.x) * rate, y: c.head.y + (to.y - c.head.y) * rate };
      const a = anchor(c);
      if (a) {
        const want = Math.hypot(c.head.x - a.x, c.head.y + PLUG - a.y) * 1.05 + 40;
        c.long += (want - c.long) * (1 - Math.exp(-dt * (want > c.long ? 40 : 5)));
      }
      last = { ...aim };
    }
    if (c.way === "fly") {
      c.wait -= dt;
      if (c.wait > 0) return;
      c.t = Math.min(1, c.t + dt / 0.62);
      const b = holes[c.p][c.e];
      if (!b) return;
      const u = ease(c.t);
      const lift = Math.sin(u * Math.PI) * -34;
      c.head = { x: c.from.x + (b.x - c.from.x) * u, y: c.from.y + (b.y - c.from.y) * u + lift };
      const a = anchor(c) as P;
      const need = Math.hypot(c.head.x - a.x, c.head.y + PLUG - a.y) * 1.04 + 12;
      c.long = Math.max(need, slack(c.e, c.p) * u);
      if (c.t === 1) plugIn(c);
    }
    if (c.way === "on") c.long += (slack(c.e, c.p) - c.long) * (1 - Math.exp(-dt * 2.4));
    if (c.way === "hang") {
      if (c.stay) c.long += (58 + c.p * 17 + (c.e % 3) * 6 - c.long) * (1 - Math.exp(-dt * 3.4));
      else {
        c.t += dt;
        c.long += (Math.min(c.long, 190) - c.long) * (1 - Math.exp(-dt * 3));
        if (c.t > 0.95) {
          c.way = "wind";
          c.t = 0;
        }
      }
    }
    if (c.way === "wind") {
      c.t += dt;
      c.long = Math.max(0, c.long - (260 + c.t * 1500) * dt);
      if (c.long < 6) c.way = "off";
    }
    if (c.pulse >= 0) {
      const before = c.pulse;
      c.pulse += dt / (0.8 + ((c.e + c.p * 2) % 5) * 0.09);
      if (before < 1 && c.pulse >= 1) {
        tell.arrive(wire(c.e, c.p));
        c.pulse = -1;
      }
    }
  };

  const trace = (c: Cord) => {
    if (!g) return;
    g.beginPath();
    g.moveTo(c.x[0], c.y[0]);
    for (let i = 1; i < N - 1; i++)
      g.quadraticCurveTo(c.x[i], c.y[i], (c.x[i] + c.x[i + 1]) / 2, (c.y[i] + c.y[i + 1]) / 2);
    g.lineTo(c.x[N - 1], c.y[N - 1]);
  };

  const plug = (c: Cord) => {
    if (!g) return;
    const free = c.way === "hang" || c.way === "wind";
    const dx = c.x[N - 1] - c.head.x;
    const dy = c.y[N - 1] - c.head.y;
    const colour = colours[c.e];
    g.save();
    g.translate(c.head.x, c.head.y);
    g.rotate(Math.atan2(-dx, dy));
    const w = thick * 1.24;
    if (c.way !== "on") {
      /* The metal tip that disappears in the jack. */
      g.fillStyle = metal;
      g.beginPath();
      g.roundRect(-3.4, -18, 6.8, 20, 3);
      g.fill();
      g.fillStyle = ink;
      g.fillRect(-3.4, -10, 6.8, 2);
    }
    g.fillStyle = metal;
    g.beginPath();
    g.ellipse(0, 0, w + 2, free ? 5 : w, 0, 0, 7);
    g.fill();
    g.fillStyle = colour;
    g.beginPath();
    g.roundRect(-w, 0, w * 2, PLUG - 5, [3, 3, w * 0.8, w * 0.8]);
    g.fill();
    g.fillStyle = `color-mix(in srgb, ${ink} 22%, transparent)`;
    g.beginPath();
    g.roundRect(w * 0.3, 0, w * 0.7, PLUG - 5, [0, 3, w * 0.8, 0]);
    g.fill();
    g.fillStyle = "rgb(255 255 255 / 0.5)";
    g.beginPath();
    g.roundRect(-w * 0.62, 4, w * 0.34, PLUG - 14, 2);
    g.fill();
    g.fillStyle = `color-mix(in srgb, ${ink} 45%, ${colour})`;
    g.beginPath();
    g.roundRect(-thick * 0.72, PLUG - 7, thick * 1.44, 9, 3);
    g.fill();
    g.restore();
  };

  const draw = () => {
    if (!g) return;
    const dpr = canvas.width / (edge.width || 1);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, edge.width, edge.height);
    g.lineCap = "round";
    g.lineJoin = "round";
    const live = cords.filter((c) => c.way !== "off" && c !== held && outlets[c.e]);
    if (held) live.push(held);
    g.strokeStyle = `color-mix(in srgb, ${ink} 13%, transparent)`;
    g.lineWidth = thick * 1.25;
    for (const c of live) {
      g.save();
      g.translate(c === held ? 12 : 5, c === held ? 22 : 11);
      trace(c);
      g.stroke();
      g.restore();
    }
    for (const c of live) {
      trace(c);
      g.strokeStyle = `color-mix(in srgb, ${ink} 34%, ${colours[c.e]})`;
      g.lineWidth = thick;
      g.stroke();
      g.save();
      g.translate(-0.7, -0.9);
      g.strokeStyle = colours[c.e];
      g.lineWidth = thick - 2.2;
      g.stroke();
      g.translate(-0.8, -1);
      g.strokeStyle = "rgb(255 255 255 / 0.38)";
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    for (const c of live) plug(c);
    for (const c of live) {
      if (c.pulse < 0) continue;
      for (let k = 0; k < 7; k++) {
        const u = Math.max(0, c.pulse - k * 0.022) * (N - 1);
        const i = Math.min(N - 2, Math.floor(u));
        const x = c.x[i] + (c.x[i + 1] - c.x[i]) * (u - i);
        const y = c.y[i] + (c.y[i + 1] - c.y[i]) * (u - i);
        if (k === 0) {
          const r = g.createRadialGradient(x, y, 2, x, y, 26);
          r.addColorStop(0, glow);
          r.addColorStop(1, `color-mix(in srgb, ${glow} 1%, transparent)`);
          g.fillStyle = r;
          g.fillRect(x - 26, y - 26, 52, 52);
        }
        g.globalAlpha = 1 - k / 7;
        g.fillStyle = k ? glow : "#fff";
        g.beginPath();
        g.arc(x, y, thick * (0.78 - k * 0.07), 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
    }
  };

  const tick = (now: number) => {
    const dt = Math.min(0.04, (now - then) / 1000);
    then = now;
    let busy = false;
    for (const c of cords) {
      if (c.way === "off") continue;
      drive(c, dt);
      if (c.way !== "on" && !(c.way === "hang" && c.stay)) busy = true;
      if (c.pulse >= 0) busy = true;
    }
    spare += dt;
    let quick = 0;
    while (spare >= STEP) {
      spare -= STEP;
      for (const c of cords) quick = Math.max(quick, step(c));
    }
    draw();
    still = busy || quick > 0.3 ? 0 : still + 1;
    frame = still < 30 ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    still = 0;
    if (frame || document.hidden) return;
    then = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const measure = () => {
    edge = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(edge.width * dpr);
    canvas.height = Math.round(edge.height * dpr);
    const mid = (el: Element | null) => {
      const r = el?.getBoundingClientRect();
      return r?.width
        ? { x: r.left - edge.left + r.width / 2, y: r.top - edge.top + r.height / 2 }
        : null;
    };
    outlets = Array.from({ length: 7 }, (_, e) => mid(root.querySelector(`[data-outlet="${e}"]`)));
    holes = places.map((_, p) =>
      Array.from({ length: 7 }, (_, e) => mid(root.querySelector(`[data-hole="${wire(e, p)}"]`))),
    );
    plates = [...root.querySelectorAll("[data-plate]")].map((el) => el.getBoundingClientRect());
    const gap = holes[0]?.[1] && holes[0][0] ? holes[0][1].x - holes[0][0].x : 60;
    thick = Math.max(5.5, Math.min(8, gap * 0.13));
  };

  const release = (c: Cord, stay: boolean, vx = 0) => {
    c.way = "hang";
    c.stay = stay;
    c.t = 0;
    for (let i = 1; i < N; i++) {
      c.ox[i] = c.x[i] - vx * (i / N);
      c.oy[i] = c.y[i];
    }
    tell.lit(wire(c.e, c.p), false);
  };

  const fly = (c: Cord, wait: number) => {
    const a = anchor(c);
    if (!a || !holes[c.p][c.e]) return;
    if (c.way === "off") {
      for (let i = 0; i < N; i++) {
        c.x[i] = c.ox[i] = a.x;
        c.y[i] = c.oy[i] = a.y;
      }
      c.long = 0;
      c.head = { ...a };
    }
    c.from = { ...c.head };
    c.tilt = 0;
    c.spin = 0;
    c.way = "fly";
    c.t = 0;
    c.wait = wait;
  };

  return {
    /** Brings the cords in line with the settings. `cut` are the ones quiet hours have loosened. */
    sync(on: Set<Wire>, cut: (e: number, p: number) => boolean, now: boolean) {
      let late = 0;
      for (const c of cords) {
        if (c === held) continue;
        const id = wire(c.e, c.p);
        const set = on.has(id);
        const want = set && !cut(c.e, c.p);
        if (!outlets[c.e] || !holes[c.p][c.e]) {
          c.way = "off";
          continue;
        }
        const quick = now || calm.matches;
        if (want && c.way !== "on" && c.way !== "fly") {
          if (quick) {
            settle(c);
            tell.lit(id, true);
          } else fly(c, late++ * 0.045);
        } else if (!want) {
          if (quick) {
            tell.lit(id, false);
            c.way = "off";
            if (set) {
              settle(c);
              release(c, true);
              c.long = 58 + c.p * 17 + (c.e % 3) * 6;
              for (let i = 0; i < 300; i++) step(c, 0.95);
            }
          } else if (c.way === "on" || c.way === "fly") release(c, set, 0.5 + (c.e % 3) * 0.4);
          else if (c.way === "hang" && c.stay && !set) {
            c.stay = false;
            c.t = 0.6;
          }
        }
      }
      if (now || calm.matches) draw();
      wake();
    },
    measure() {
      paints();
      measure();
    },
    paints() {
      paints();
      wake();
    },
    /** Takes hold of a plug: the one in a jack, or a free one from the outlet. */
    grab(e: number, p: number | null, x: number, y: number) {
      edge = canvas.getBoundingClientRect();
      plates = [...root.querySelectorAll("[data-plate]")].map((el) => el.getBoundingClientRect());
      const c = p === null ? cords.find((k) => k.e === e && k.way === "off") : get(e, p);
      const a = c && anchor(c);
      if (!c || !a) return false;
      if (c.way === "off") {
        for (let i = 0; i < N; i++) {
          c.x[i] = c.ox[i] = a.x;
          c.y[i] = c.oy[i] = a.y;
        }
        c.head = { ...a };
        c.long = 10;
        c.tilt = 0;
        c.spin = 0;
      }
      if (c.way === "on") tell.lit(wire(e, c.p), false);
      c.way = "held";
      held = c;
      near = null;
      this.drag(x, y);
      last = { ...aim };
      return true;
    },
    drag(x: number, y: number) {
      if (!held) return;
      aim = { x: x - edge.left, y: y - edge.top - 8 };
      const e = held.e;
      let best: number | null = null;
      let far = 74;
      for (let p = 0; p < places.length; p++) {
        const b = holes[p][e];
        if (!b) continue;
        const taken = get(e, p) !== held && get(e, p).way !== "off" && get(e, p).way !== "wind";
        if (taken) continue;
        const r = plates[p];
        const inside = r && x > r.left - 10 && x < r.right && y > r.top && y < r.bottom;
        const d = inside ? 40 : Math.hypot(b.x - aim.x, b.y - aim.y);
        if (d < far) {
          far = d;
          best = p;
        }
      }
      if (best !== near) {
        near = best;
        tell.near(e, near);
      }
      wake();
    },
    drop(was: number | null) {
      const c = held;
      if (!c) return;
      held = null;
      tell.near(null, null);
      const cut = was === null ? null : wire(c.e, was);
      if (near === null) {
        release(c, false, Math.max(-7, Math.min(7, (aim.x - last.x) * 0.3)));
        wake();
        if (cut) tell.move(cut, null);
        return;
      }
      let end = c;
      if (near !== c.p) {
        /* The cord now belongs to another place: hand its shape over. */
        end = get(c.e, near);
        for (const k of ["x", "y", "ox", "oy"] as const) end[k].set(c[k]);
        end.long = c.long;
        end.head = { ...c.head };
        end.tilt = c.tilt;
        end.spin = c.spin;
        c.way = "off";
      }
      plugIn(end);
      const want = slack(end.e, end.p);
      end.long = Math.max(want * 0.94, Math.min(end.long, want * 1.1));
      near = null;
      wake();
      const add = wire(end.e, end.p);
      if (cut !== add) tell.move(cut, add);
    },
    /** A light runs along every plugged cord. Returns how many. */
    test() {
      let many = 0;
      for (const c of cords) {
        if (c.way !== "on") continue;
        if (calm.matches) tell.arrive(wire(c.e, c.p));
        else c.pulse = 0;
        many++;
      }
      wake();
      return many;
    },
    reset() {
      held = null;
      for (const c of cords) c.way = "off";
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    wake,
  };
}
