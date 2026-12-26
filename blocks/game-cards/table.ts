/*
 * The cards as things with weight. Every card has a place, a speed and a bend; the page only says
 * where it belongs, and the table finds a way to get it there. Two painters can show the result:
 * the DOM (flat, always there) and WebGL (bent, lit), and they never disagree about where a card is.
 */
import { makePress, type Press } from "./press";
import { BACK, type Side } from "./rules";

export type Zone = "pile" | "hand" | "table" | "gone";
export type Item = {
  key: string;
  card: number;
  side: Side;
  zone: Zone;
  i: number;
  n: number;
  /** For cards that leave the table: who takes them. */
  to?: Side;
};
export type Sheet = {
  item: Item;
  el: HTMLElement | null;
  x: number;
  y: number;
  z: number;
  a: number;
  /** Turned over: 0 shows the face, PI the back. */
  f: number;
  s: number;
  vx: number;
  vy: number;
  va: number;
  vz: number;
  /** Bend along the card's own two sides, as a share of its width. */
  bx: number;
  by: number;
  ux: number;
  uy: number;
  /** Where the finger holds it, from its middle. */
  gx: number;
  gy: number;
  nudgeX: number;
  nudgeY: number;
  nudgeA: number;
  flight: Flight | null;
  order: number;
};
type Pose = { x: number; y: number; z: number; a: number; f: number; s: number };
type Flight = {
  from: Pose;
  t: number;
  long: number;
  wait: number;
  high: number;
  side: number;
  spin: number;
  thud: number;
};
type Hooks = { sound: (what: "slide" | "snap" | "tap") => void; over: (yes: boolean) => void };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function makeTable(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  picture: string,
  hooks: Hooks,
) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const sheets = new Map<string, Sheet>();
  let press: Press | null = null;
  let size = { w: 0, h: 0, cw: 1, ch: 1, fan: 0.7 };
  let spots: Record<string, { x: number; y: number }> = {};
  let finger: number | null = null;
  let held: { key: string; id: number; x: number; y: number; over: boolean } | null = null;
  let frame = 0;
  let last = 0;
  let seen = true;
  let first = true;
  let stopped = false;

  function measure() {
    const box = host.getBoundingClientRect();
    if (!box.width) return;
    const card = host.querySelector<HTMLElement>("[data-spot='you-table']");
    const cw = card?.offsetWidth ?? 100;
    size = {
      w: box.width,
      h: box.height,
      cw,
      ch: cw * 1.4,
      fan: Number.parseFloat(getComputedStyle(host).getPropertyValue("--fan")) || 0.7,
    };
    spots = {};
    for (const e of host.querySelectorAll<HTMLElement>("[data-spot]")) {
      const r = e.getBoundingClientRect();
      spots[e.dataset.spot ?? ""] = {
        x: r.left + r.width / 2 - box.left,
        y: r.top + r.height / 2 - box.top,
      };
    }
    press?.resize(box.width, box.height);
    for (const c of sheets.values()) if (c !== grabbed()) land(c);
    draw();
  }

  const grabbed = () => (held ? sheets.get(held.key) : undefined);

  /** Where a card belongs. The style sheet knows the same sums for the first picture. */
  function home(c: Sheet): Pose {
    const { item } = c;
    const { cw, ch, fan } = size;
    const mine = item.side === "you";
    const at = spots[`${item.side}-${item.zone}`] ?? { x: size.w / 2, y: size.h / 2 };
    if (item.zone === "pile")
      return { x: at.x - item.i * 0.7, y: at.y - item.i * 1.5, z: item.i, a: 0, f: Math.PI, s: 1 };
    if (item.zone === "gone") {
      const down = item.to !== "rival";
      return {
        x: spots["you-hand"].x + (mine ? 0.5 : -0.5) * cw,
        y: down ? size.h + ch : -ch,
        z: 0,
        a: mine ? 0.2 : -0.2,
        f: 0,
        s: 1,
      };
    }
    if (item.zone === "table")
      return {
        x: at.x + c.nudgeX,
        y: at.y + c.nudgeY,
        z: 0,
        a: (mine ? 0.035 : -0.045) + c.nudgeA,
        f: 0,
        s: 1,
      };
    const away = held && held.key !== item.key && held.over && mine;
    const n = away ? item.n - 1 : item.n;
    const index = away && item.i > (grabbed()?.item.i ?? 9) ? item.i - 1 : item.i;
    const k = index - (n - 1) / 2;
    const turn = mine ? 1 : -1;
    const pose = {
      x: at.x + k * cw * fan * (mine ? 1 : 0.62),
      y: at.y + turn * k * k * cw * 0.05,
      z: 4 + index * 2,
      a: turn * k * 0.105,
      f: mine ? 0 : Math.PI,
      s: 1,
    };
    if (!mine) pose.a += Math.PI;
    if (mine && finger !== null && !held) {
      /* The fan opens round the finger: the nearest card rises, the others make room. */
      const d = index - finger;
      const near = Math.exp(-d * d * 2.2);
      pose.x += Math.tanh(d * 1.5) * cw * 0.17;
      pose.y -= near * ch * 0.17;
      pose.a *= 1 - near * 0.75;
      pose.z += near * 42;
      pose.s += near * 0.06;
    }
    return pose;
  }

  function land(c: Sheet) {
    Object.assign(c, home(c), {
      vx: 0,
      vy: 0,
      va: 0,
      vz: 0,
      bx: 0,
      by: 0,
      ux: 0,
      uy: 0,
      flight: null,
    });
  }

  function sync(items: Item[]) {
    let turn = 0;
    /* Another deck may leave cards of the last one behind. */
    for (const key of sheets.keys()) if (!items.some((i) => i.key === key)) sheets.delete(key);
    const before = new Map([...sheets].map(([k, c]) => [k, c.item]));
    for (const item of items) {
      const old = sheets.get(item.key);
      if (!old) {
        const el = host.querySelector<HTMLElement>(`[data-card="${item.key}"]`);
        const c: Sheet = {
          item,
          el,
          x: 0,
          y: 0,
          z: 0,
          a: 0,
          f: 0,
          s: 1,
          vx: 0,
          vy: 0,
          va: 0,
          vz: 0,
          bx: 0,
          by: 0,
          ux: 0,
          uy: 0,
          gx: 0,
          gy: 0,
          nudgeX: 0,
          nudgeY: 0,
          nudgeA: 0,
          flight: null,
          order: 0,
        };
        sheets.set(item.key, c);
        if (size.w) land(c);
        continue;
      }
      const was = before.get(item.key) as Item;
      old.item = item;
      old.el ??= host.querySelector<HTMLElement>(`[data-card="${item.key}"]`);
      if (was.zone === item.zone) continue;
      if (still.matches || first || !size.w) {
        land(old);
        continue;
      }
      const pose = { x: old.x, y: old.y, z: old.z, a: old.a, f: old.f, s: old.s };
      const fly = (
        long: number,
        high: number,
        side: number,
        spin: number,
        thud: number,
        wait = 0,
      ) => {
        old.flight = { from: pose, t: 0, long, wait, high, side, spin, thud };
      };
      if (item.zone !== "table") old.nudgeX = old.nudgeY = old.nudgeA = 0;
      if (was.zone === "pile" && item.zone === "hand") {
        /* A real throw: out of the pile, up and round, one after the other. */
        fly(
          0.62,
          1.1,
          item.side === "you" ? -0.42 : 0.3,
          item.side === "you" ? -0.9 : 0.8,
          0.5,
          turn * 0.095,
        );
        turn++;
      } else if (item.zone === "table") {
        const dropped = old.z > 50;
        fly(dropped ? 0.2 : 0.44, dropped ? 0.1 : 0.75, item.side === "you" ? 0.12 : -0.12, 0, 1);
      } else if (item.zone === "gone") {
        const winner = item.side === item.to;
        fly(0.5, 0.25, 0.08, winner ? 0.15 : 0.4, 0, winner ? 0 : 0.05);
      } else if (item.zone === "pile" && was.zone === "gone") land(old);
      else fly(0.36, 0.4, 0.2, 0, 0, item.i * 0.015);
    }
    first = false;
    wake();
  }

  function thud(c: Sheet, force: number) {
    /* The edges whip up, and whatever lies beside it is pushed along. */
    c.uy += 7.5 * force;
    c.ux += 4.5 * force;
    if (force < 1) return;
    hooks.sound("snap");
    for (const o of sheets.values()) {
      if (o === c || o.item.zone !== "table" || o.flight) continue;
      const dx = o.x - c.x;
      const dy = o.y - c.y;
      const d = Math.hypot(dx, dy) / size.cw || 1;
      const push = Math.exp(-d * 0.7) * size.cw * 0.2;
      o.nudgeX += (dx / d / size.cw) * push;
      o.nudgeY += (dy / d / size.cw) * push + push * 0.12;
      o.nudgeA += Math.sign(dx || 1) * 0.06;
      o.va += Math.sign(dx || 1) * 1.6;
      o.uy += 2.5;
    }
  }

  function step(dt: number) {
    let moving = false;
    for (const c of sheets.values()) {
      const to = home(c);
      const px = c.x;
      const py = c.y;
      if (held?.key === c.item.key) {
        /* The card hangs on the finger: it follows a little late and leans into the way. */
        const k = 900;
        c.vx += (k * (held.x - c.gx - c.x) - 50 * c.vx) * dt;
        c.vy += (k * (held.y - c.gy - c.y) - 50 * c.vy) * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.va += (190 * (clamp((c.vx / size.cw) * 0.028, -0.4, 0.4) - c.a) - 19 * c.va) * dt;
        c.a += c.va * dt;
        c.z = mix(c.z, 78, 1 - Math.exp(-dt * 14));
        c.s = mix(c.s, 1.06, 1 - Math.exp(-dt * 14));
        moving = true;
      } else if (c.flight) {
        const f = c.flight;
        moving = true;
        if (f.wait > 0) {
          f.wait -= dt;
          if (f.wait <= 0 && f.high > 0.5) hooks.sound("slide");
        } else {
          f.t = Math.min(1, f.t + dt / f.long);
          const g = 1 - (1 - f.t) ** 2.3;
          const dx = to.x - f.from.x;
          const dy = to.y - f.from.y;
          const arc = Math.sin(g * Math.PI);
          c.x = f.from.x + dx * g - dy * f.side * arc;
          c.y = f.from.y + dy * g + dx * f.side * arc * (Math.abs(dx) > Math.abs(dy) ? 1 : 0.2);
          c.z = mix(f.from.z, to.z, g) + arc * f.high * size.cw;
          c.a = mix(f.from.a, to.a, smooth(f.t)) + Math.sin(f.t * Math.PI) * f.spin;
          c.f = mix(f.from.f, to.f, smooth(clamp((f.t - 0.12) / 0.62, 0, 1)));
          c.s = mix(f.from.s, to.s, g);
          c.vx = (c.x - px) / dt;
          c.vy = (c.y - py) / dt;
          if (f.t === 1) {
            c.flight = null;
            c.va = 0;
            c.vx *= 0.1;
            c.vy *= 0.1;
            if (f.thud) thud(c, f.thud);
          }
        }
      } else {
        const loose = c.item.zone === "table";
        const k = loose ? 90 : 210;
        const d = loose ? 17 : 23;
        c.vx += (k * (to.x - c.x) - d * c.vx) * dt;
        c.vy += (k * (to.y - c.y) - d * c.vy) * dt;
        c.va += (k * (to.a - c.a) - d * c.va) * dt;
        c.vz += (k * (to.z - c.z) - d * c.vz) * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        c.z += c.vz * dt;
        c.s = mix(c.s, to.s, 1 - Math.exp(-dt * 14));
        c.f = to.f;
        const rest =
          Math.abs(to.x - c.x) + Math.abs(to.y - c.y) + (Math.abs(c.vx) + Math.abs(c.vy)) * 0.05 <
            0.12 &&
          Math.abs(to.a - c.a) + Math.abs(c.va) * 0.05 < 0.001 &&
          Math.abs(to.z - c.z) < 0.2 &&
          Math.abs(to.s - c.s) < 0.001;
        if (rest) Object.assign(c, to, { vx: 0, vy: 0, va: 0, vz: 0 });
        else moving = true;
      }
      /* Paper: the air bends it against its way, and it swings back when it stops. */
      const cos = Math.cos(c.a);
      const sin = Math.sin(c.a);
      const wx = ((c.vx * cos + c.vy * sin) / size.cw) * 0.24;
      const wy = ((-c.vx * sin + c.vy * cos) / size.cw) * 0.24;
      const rest = c.item.zone === "hand" ? 0.2 : 0;
      c.ux += (300 * (clamp(wx, -1.25, 1.25) + rest - c.bx) - 15 * c.ux) * dt;
      c.uy += (300 * (clamp(wy, -1.25, 1.25) - c.by) - 15 * c.uy) * dt;
      c.bx += c.ux * dt;
      c.by += c.uy * dt;
      if (Math.abs(c.bx - rest) + Math.abs(c.by) + (Math.abs(c.ux) + Math.abs(c.uy)) * 0.03 > 0.004)
        moving = true;
      else {
        c.bx = rest;
        c.by = c.ux = c.uy = 0;
      }
    }
    return moving;
  }

  const layer = (c: Sheet) => {
    const base = { gone: 300, pile: 0, table: 100, hand: 200 }[c.item.zone];
    return (
      base +
      (held?.key === c.item.key
        ? 900
        : c.flight && c.flight.wait <= 0 && c.item.zone !== "gone"
          ? 500
          : 0) +
      (c.item.zone === "pile" ? c.item.i : c.item.i * 2 + (c.item.side === "you" ? 1 : 0))
    );
  };

  function draw() {
    const list = [...sheets.values()].sort((a, b) => layer(a) - layer(b));
    if (press?.ready) press.draw(list, size);
    else
      list.forEach((c, i) => {
        if (!c.el) return;
        const wide = Math.cos(c.f);
        const s = c.s * (1 + c.z / 1500);
        c.el.style.cssText = `left:0;top:0;z-index:${i};transform:translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-50%) rotate(${c.a.toFixed(4)}rad) scale(${(s * Math.max(0.02, Math.abs(wide))).toFixed(4)},${s.toFixed(4)});background-position:${place(wide > 0 ? c.item.card : BACK)}`;
      });
  }

  function tick(now: number) {
    frame = 0;
    if (stopped) return;
    /* The first frame may carry a time from before it was asked for. */
    let left = last ? Math.min(0.034, Math.max(0.004, (now - last) / 1000)) : 0.016;
    last = now;
    let moving = false;
    /* Small steps keep the stiff springs calm on slow screens. */
    while (left > 0) {
      const dt = Math.min(left, 0.0085);
      moving = step(dt);
      left -= dt;
    }
    draw();
    if (moving && seen) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (stopped) return;
    if (still.matches) {
      for (const c of sheets.values()) if (c !== grabbed()) land(c);
      const g = grabbed();
      if (g && held) Object.assign(g, { x: held.x - g.gx, y: held.y - g.gy, z: 40 });
      draw();
      return;
    }
    if (frame || !seen) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  }

  const resize = new ResizeObserver(measure);
  resize.observe(host);
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  watch.observe(host);
  measure();

  makePress(canvas, picture).then((p) => {
    if (stopped || !p) return;
    press = p;
    press.resize(size.w, size.h);
    draw();
    p.shown().then((ok) => {
      if (ok && !stopped) host.dataset.live = "true";
    });
    canvas.addEventListener("webglcontextlost", () => {
      press = null;
      host.dataset.live = "false";
      draw();
    });
  });

  return {
    sync,
    /** Which card of the fan is touched, as a number between the cards; null closes the fan. */
    point(at: number | null) {
      if (at === finger) return;
      finger = at;
      wake();
    },
    grab(key: string, e: { clientX: number; clientY: number; pointerId: number }) {
      const c = sheets.get(key);
      if (!c) return;
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      held = { key, id: e.pointerId, x, y, over: false };
      c.flight = null;
      c.gx = clamp(x - c.x, -size.cw / 2, size.cw / 2);
      c.gy = clamp(y - c.y, -size.ch / 2, size.ch / 2);
      hooks.sound("slide");
      wake();
    },
    drag(e: { clientX: number; clientY: number }) {
      if (!held) return;
      const r = host.getBoundingClientRect();
      held.x = e.clientX - r.left;
      held.y = e.clientY - r.top;
      const over = held.y < spots["you-hand"].y - size.ch * 0.62;
      if (over !== held.over) {
        held.over = over;
        hooks.over(over);
      }
      wake();
    },
    /** Let go: true when it was above the cloth. */
    drop() {
      const over = held?.over ?? false;
      held = null;
      hooks.over(false);
      wake();
      return over;
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      press?.stop();
    },
  };
}

/** Five by five cards in one picture. */
export const place = (card: number) => `${(card % 5) * 25}% ${Math.floor(card / 5) * 25}%`;

export type Table = ReturnType<typeof makeTable>;
