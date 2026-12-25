"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Label, labels, lineFor } from "./copy";
import { type Look, paper, type Sheet } from "./paper";
import s from "./super-hero.module.css";

/** 0 and 1 are the gaps in the sentence, 2 is the sheet. */
type Spot = 0 | 1 | 2;
type Body = Sheet & {
  vx: number;
  vy: number;
  vb: [number, number];
  /** In the hand, on its way, or stuck. */
  state: "held" | "fly" | "stuck";
};

const TILT = [-0.035, 0.028];
const LEAN = [0.03, -0.04, 0.02, -0.03, 0.045];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Reads any CSS colour, short hex included, by painting one pixel with it. */
const rgb = (value: string) => {
  const c = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext(
    "2d",
  );
  if (!c) return [0, 0, 0];
  c.fillStyle = value.trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
};

export function Words({ children }: { children: ReactNode }) {
  const [spots, setSpots] = useState<Spot[]>([0, 1, 2, 2, 2]);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gaps = useRef<(HTMLSpanElement | null)[]>([]);
  const slots = useRef<(HTMLLIElement | null)[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const sparks = useRef<(SVGSVGElement | null)[]>([]);

  const m = useRef({
    spots: [0, 1, 2, 2, 2] as Spot[],
    bodies: [] as Body[],
    order: [0, 1, 2, 3, 4],
    held: -1,
    /** The gap a held label would drop into. */
    aim: 2 as Spot,
    hover: -1,
    hand: { x: 0, y: 0, gx: 0, gy: 0, vx: 0, vy: 0, t: 0 },
    from: { x: 0, y: 0 },
    moved: false,
    wake: () => {},
  });

  const inGap = (g: Spot) => spots.indexOf(g);
  const word = (g: Spot): Label | undefined => labels[inGap(g)];
  const line = lineFor(word(0), word(1));
  const sentence = `Half ${word(0) ?? "something"}, half ${word(1) ?? "something"}.`;

  useEffect(() => {
    const el = root.current;
    const board = canvas.current;
    if (!el || !board) return;
    const k = m.current;
    let sheets: ReturnType<typeof paper> = null;
    try {
      sheets = paper(board);
    } catch {
      // Flat labels still work: the buttons are painted by CSS and move the same way.
    }
    const lost = () => {
      sheets = null;
      el.dataset.live = "flat";
    };
    board.addEventListener("webglcontextlost", lost);
    const css = getComputedStyle(el);
    const colour = (n: string) => rgb(css.getPropertyValue(n));
    const looks: Look[] = labels.map((_, i) => ({
      paint: colour(`--sec-label-${i + 1}`),
      ink: colour(`--sec-label-ink-${i + 1}`),
      back: colour("--sec-back"),
      shade: colour("--sec-fg"),
    }));
    let small = 0.4;
    let em = 100;
    let frame = 0;
    let last = 0;
    let alive = true;

    const home = (i: number) => {
      const spot = k.spots[i];
      const box = el.getBoundingClientRect();
      const e = spot === 2 ? slots.current[i] : gaps.current[spot];
      const r = e?.getBoundingClientRect() ?? box;
      return {
        x: r.left - box.left + r.width / 2,
        y: r.top - box.top + r.height / 2,
        turn: spot === 2 ? LEAN[i] : TILT[spot],
        scale: spot === 2 ? small : 1,
      };
    };

    /** Opens each gap for the word that is in it, or about to be. */
    const widen = () => {
      for (const g of [0, 1] as const) {
        const e = gaps.current[g];
        if (!e) continue;
        const coming = k.held >= 0 && k.aim === g ? k.held : k.spots.indexOf(g);
        const free = coming < 0 || k.held === coming;
        e.style.width = coming < 0 || !k.bodies[coming] ? "" : `${k.bodies[coming].w}px`;
        e.toggleAttribute("data-empty", free);
        e.toggleAttribute("data-aim", k.held >= 0 && k.aim === g);
      }
    };

    const show = () => {
      sheets?.draw(k.bodies, looks, k.order);
      k.bodies.forEach((b, i) => {
        const button = buttons.current[i];
        const slot = slots.current[i];
        if (!button || !slot) return;
        const x = b.x - slotAt[i].x;
        const y = b.y - slotAt[i].y;
        button.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${b.turn.toFixed(4)}rad) scale(${(b.scale / small).toFixed(4)})`;
      });
    };
    let slotAt = labels.map(() => ({ x: 0, y: 0 }));

    const measure = () => {
      const box = el.getBoundingClientRect();
      const first = !k.bodies.length;
      em = Number.parseFloat(getComputedStyle(gaps.current[0] as Element).fontSize);
      const tiny = Number.parseFloat(getComputedStyle(slots.current[0] as Element).fontSize);
      small = tiny / em;
      slotAt = slots.current.map((e) => {
        const r = e?.getBoundingClientRect() ?? box;
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
      sheets?.resize(el.clientWidth, el.clientHeight);
      const font = `700 ${em}px ${getComputedStyle(gaps.current[0] as Element).fontFamily}`;
      labels.forEach((text, i) => {
        const w = (slots.current[i]?.offsetWidth ?? 100) / small;
        const h = (slots.current[i]?.offsetHeight ?? 40) / small;
        sheets?.print(i, text, font, em, w, h);
        const b = k.bodies[i];
        if (b) Object.assign(b, { w, h });
        else
          k.bodies[i] = {
            ...{ x: 0, y: 0, turn: 0, scale: 1, w, h, nx: 0.86, ny: 0.5, peel: 0, bx: 0, by: 0 },
            ...{ lift: 0, vx: 0, vy: 0, vb: [0, 0], state: "stuck" },
          };
      });
      for (const g of gaps.current) if (g) g.style.transition = "none";
      widen();
      gaps.current[0]?.getBoundingClientRect();
      for (const g of gaps.current) if (g) g.style.transition = "";
      k.bodies.forEach((b, i) => {
        if (b.state !== "held") Object.assign(b, home(i), { peel: 0, state: "stuck" });
      });
      show();
      if (first) el.dataset.live = sheets ? "paper" : "flat";
    };

    const spark = (g: Spot) => {
      const e = sparks.current[g];
      if (!e || g === 2) return;
      e.querySelectorAll("path").forEach((p, i) => {
        p.animate(
          [
            { opacity: 1, strokeDasharray: "0 40", strokeDashoffset: "0" },
            { opacity: 1, strokeDasharray: "18 40", strokeDashoffset: "-6", offset: 0.5 },
            { opacity: 1, strokeDasharray: "0 40", strokeDashoffset: "-28" },
          ],
          { duration: 420, delay: 20 + (i % 3) * 25, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
        );
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      let busy = false;
      k.bodies.forEach((b, i) => {
        const soft = (rate: number) => 1 - Math.exp(-rate * dt);
        const before = { x: b.x, y: b.y };
        if (b.state === "held") {
          busy = true;
          b.peel = Math.min(1, b.peel + dt * 3.8);
          // The glue gives way first, then the whole label comes along.
          const loose = clamp((b.peel - 0.3) / 0.5, 0, 1) ** 2;
          b.scale += (1.02 - b.scale) * soft(13) * loose;
          b.turn += (clamp(k.hand.vx * 0.00012, -0.2, 0.2) - b.turn) * soft(9) * loose;
          const c = Math.cos(b.turn);
          const d = Math.sin(b.turn);
          const gx = (k.hand.gx * c - k.hand.gy * d) * b.scale;
          const gy = (k.hand.gx * d + k.hand.gy * c) * b.scale;
          b.x += (k.hand.x - gx - b.x) * soft(34) * loose;
          b.y += (k.hand.y - gy - b.y) * soft(34) * loose;
          k.hand.vx *= Math.exp(-dt * 9);
          k.hand.vy *= Math.exp(-dt * 9);
        } else {
          const to = home(i);
          const gap = Math.hypot(to.x - b.x, to.y - b.y);
          if (b.state === "fly") {
            busy = true;
            const near = gap < Math.max(26, b.h * b.scale * 0.32);
            if (near && b.peel > 0.98) b.state = "stuck";
            b.peel = Math.min(1, b.peel + dt * 4.2);
            const loose = clamp((b.peel - 0.35) / 0.5, 0, 1);
            b.vx += ((to.x - b.x) * 130 * loose - b.vx * 17) * dt;
            b.vy += ((to.y - b.y) * 130 * loose - b.vy * 17) * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.scale += (to.scale - b.scale) * soft(8) * loose;
            b.turn += (to.turn + clamp(b.vx * 0.0001, -0.22, 0.22) - b.turn) * soft(9) * loose;
            if (b.state === "stuck") {
              // It lands on the side it travels to, and is stroked flat from there.
              const v = Math.hypot(b.vx, b.vy) || 1;
              b.nx = clamp(-b.vx / v, -1, 1) * 0.9 || 0.8;
              b.ny = clamp(-b.vy / v, -1, 1) * 0.5 || 0.4;
              const l = Math.hypot(b.nx, b.ny);
              b.nx /= l;
              b.ny /= l;
              setTimeout(() => alive && spark(k.spots[i]), 130);
            }
          } else {
            const want =
              k.hover === i && k.held < 0 ? 0.15 : i === 3 && k.spots[i] === 2 ? 0.07 : 0;
            const off = Math.abs(b.peel - want);
            b.peel = b.peel > 0.3 ? b.peel - dt * 4.6 : b.peel + (want - b.peel) * soft(12);
            b.x += (to.x - b.x) * soft(20);
            b.y += (to.y - b.y) * soft(20);
            b.scale += (to.scale - b.scale) * soft(18);
            b.turn += (to.turn - b.turn) * soft(16);
            b.vx = 0;
            b.vy = 0;
            if (off > 0.002 || gap > 0.05 || Math.abs(b.scale - to.scale) > 0.0005) busy = true;
          }
        }
        // Paper follows the hand a little late: speed bends it, a spring lets it flutter.
        const air = b.state === "stuck" ? 0 : 1;
        const pull = (v: number) => clamp(v * 0.0000021, -0.0042, 0.0042) * (190 / b.h);
        const sx = pull((b.x - before.x) / dt);
        const sy = pull((b.y - before.y) / dt) + (0.0007 * 190) / b.h;
        b.vb[0] += ((sx * air - b.bx) * 260 - b.vb[0] * 13) * dt;
        b.vb[1] += ((sy * air - b.by) * 260 - b.vb[1] * 13) * dt;
        b.bx += b.vb[0] * dt;
        b.by += b.vb[1] * dt;
        b.lift += ((air ? b.h * 0.3 : 0) - b.lift) * soft(air ? 10 : 16);
      });
      if (k.held >= 0) {
        // The nearest gap opens up while the label is over it.
        const b = k.bodies[k.held];
        const box = el.getBoundingClientRect();
        let aim: Spot = 2;
        let best = b.h * 1.05;
        for (const g of [0, 1] as const) {
          const r = gaps.current[g]?.getBoundingClientRect();
          if (!r) continue;
          const dx = Math.max(0, Math.abs(r.left - box.left + r.width / 2 - b.x) - r.width / 2);
          const d = Math.hypot(dx, r.top - box.top + r.height / 2 - b.y);
          if (d < best) {
            best = d;
            aim = g;
          }
        }
        if (aim !== k.aim) {
          k.aim = aim;
          widen();
        }
      }
      show();
      frame = busy && alive ? requestAnimationFrame(tick) : 0;
    };

    k.wake = () => {
      widen();
      if (calm()) {
        k.bodies.forEach((b, i) => {
          if (b.state === "held") {
            b.x = k.hand.x - k.hand.gx * b.scale;
            b.y = k.hand.y - k.hand.gy * b.scale;
          } else Object.assign(b, home(i), { peel: 0, bx: 0, by: 0, lift: 0, state: "stuck" });
        });
        show();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(measure);
    document.fonts.ready.then(() => {
      if (!alive) return;
      ro.observe(el);
      measure();
      k.wake();
    });
    return () => {
      alive = false;
      ro.disconnect();
      board.removeEventListener("webglcontextlost", lost);
      cancelAnimationFrame(frame);
      sheets?.stop();
      k.bodies = [];
    };
  }, []);

  /** Moves a label. Whatever was there takes its old place, or goes back to the sheet. */
  const put = (i: number, to: Spot) => {
    const k = m.current;
    const next = [...k.spots];
    const old = next[i];
    const there = to === 2 ? -1 : next.indexOf(to);
    if (there >= 0 && there !== i) {
      next[there] = old;
      send(there);
    }
    next[i] = to;
    send(i);
    k.spots = next;
    setSpots(next);
    k.wake();
  };
  const send = (i: number) => {
    const k = m.current;
    const b = k.bodies[i];
    if (!b) return;
    if (b.state === "stuck") {
      b.nx = 0.86;
      b.ny = 0.5;
      b.peel = Math.max(b.peel, 0.02);
    }
    b.state = "fly";
    k.order = [...k.order.filter((o) => o !== i), i];
  };
  /** Without dragging: into the first free gap, or into the one that was filled longest ago. */
  const older = useRef<Spot>(1);
  const tap = (i: number) => {
    const now = m.current.spots;
    if (now[i] !== 2) {
      older.current = now[i];
      put(i, 2);
      return;
    }
    const free = ([0, 1] as Spot[]).find((g) => !now.includes(g));
    const to = free ?? older.current;
    older.current = to === 0 ? 1 : 0;
    put(i, to);
  };

  const place = (e: PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    return { x: e.clientX - (box?.left ?? 0), y: e.clientY - (box?.top ?? 0) };
  };
  const grab = (i: number) => (e: PointerEvent<HTMLButtonElement>) => {
    const k = m.current;
    const b = k.bodies[i];
    if (e.button || !b) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = place(e);
    const c = Math.cos(-b.turn);
    const d = Math.sin(-b.turn);
    const x = (p.x - b.x) / b.scale;
    const y = (p.y - b.y) / b.scale;
    k.hand = { ...p, gx: x * c - y * d, gy: x * d + y * c, vx: 0, vy: 0, t: e.timeStamp };
    k.from = p;
    k.moved = false;
    k.held = i;
    k.hover = -1;
    k.aim = k.spots[i];
    // It comes off at the side it is held.
    const nx = k.hand.gx / b.w || 0.5;
    const ny = (k.hand.gy / b.h) * 0.6 || 0.3;
    const l = Math.hypot(nx, ny);
    if (b.peel < 0.3) Object.assign(b, { nx: nx / l, ny: ny / l });
    b.state = "held";
    b.vx = 0;
    b.vy = 0;
    k.order = [...k.order.filter((o) => o !== i), i];
    k.wake();
  };
  const drag = (e: PointerEvent) => {
    const k = m.current;
    if (k.held < 0) return;
    const p = place(e);
    const dt = Math.max(4, e.timeStamp - k.hand.t) / 1000;
    if (Math.hypot(p.x - k.from.x, p.y - k.from.y) > 6) k.moved = true;
    k.hand.vx = k.hand.vx * 0.6 + ((p.x - k.hand.x) / dt) * 0.4;
    k.hand.vy = k.hand.vy * 0.6 + ((p.y - k.hand.y) / dt) * 0.4;
    Object.assign(k.hand, p, { t: e.timeStamp });
    k.wake();
  };
  const drop = (e: PointerEvent) => {
    const k = m.current;
    const i = k.held;
    if (i < 0) return;
    k.held = -1;
    const b = k.bodies[i];
    b.vx = clamp(k.hand.vx, -2600, 2600);
    b.vy = clamp(k.hand.vy, -2600, 2600);
    if (!k.moved && e.type === "pointerup") {
      tap(i);
      return;
    }
    // A throw counts from where it would land.
    let to = k.aim;
    const box = root.current?.getBoundingClientRect();
    if (to === 2 && box && Math.hypot(b.vx, b.vy) > 500) {
      const x = b.x + b.vx * 0.16;
      const y = b.y + b.vy * 0.16;
      let best = b.h * 1.3;
      for (const g of [0, 1] as const) {
        const r = gaps.current[g]?.getBoundingClientRect();
        if (!r) continue;
        const d = Math.hypot(
          Math.max(0, Math.abs(r.left - box.left + r.width / 2 - x) - r.width / 2),
          r.top - box.top + r.height / 2 - y,
        );
        if (d < best) {
          best = d;
          to = g;
        }
      }
    }
    put(i, e.type === "pointercancel" ? k.spots[i] : to);
  };
  const keys = (i: number) => (e: KeyboardEvent) => {
    const to = ({ ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 2 } as Record<string, Spot>)[
      e.key
    ];
    if (to === undefined) return;
    e.preventDefault();
    if (m.current.spots[i] !== to) put(i, to);
  };
  const hover = (i: number) => (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    m.current.hover = i;
    m.current.wake();
  };

  return (
    <div ref={root} className={s.stage}>
      {children}

      <h1 className={s.title}>
        <span className={s.quiet}>{sentence}</span>
        {([0, 1] as const).map((g) => (
          <span key={g} className={s.half} aria-hidden="true">
            <span className={s.fixed}>{g ? "half" : "Half"}</span>
            <span className={s.pair}>
              <span
                ref={(e) => {
                  gaps.current[g] = e;
                }}
                className={s.gap}
              >
                <span className={s.first} data-look={g + 1}>
                  {labels[g]}
                </span>
                <svg
                  ref={(e) => {
                    sparks.current[g] = e;
                  }}
                  viewBox="0 0 100 100"
                  className={s.sparks}
                  aria-hidden="true"
                >
                  <path d="M18 34 0 12" />
                  <path d="M34 26 28-2" />
                  <path d="M12 56-14 54" />
                  <path d="M82 66 100 88" />
                  <path d="M66 74 72 102" />
                  <path d="M88 44 114 46" />
                </svg>
              </span>
              {g ? "." : ","}
            </span>
          </span>
        ))}
      </h1>

      <div className={s.low}>
        <div className={s.say}>
          <p key={line} aria-live="polite">
            {line}
          </p>
          <a href="#start" className={s.start}>
            Start something
          </a>
        </div>

        <ul className={s.sheet} aria-label="Words for the sentence">
          {labels.map((l, i) => (
            <li
              key={l}
              ref={(e) => {
                slots.current[i] = e;
              }}
            >
              <span aria-hidden="true">{l}</span>
              <button
                ref={(e) => {
                  buttons.current[i] = e;
                }}
                type="button"
                className={s.label}
                data-look={i + 1}
                data-spot={spots[i]}
                aria-label={
                  spots[i] === 2
                    ? `${l}, on the sheet`
                    : `${l}, in the ${spots[i] ? "second" : "first"} half`
                }
                onPointerDown={grab(i)}
                onPointerMove={drag}
                onPointerUp={drop}
                onPointerCancel={drop}
                onPointerEnter={hover(i)}
                onPointerLeave={hover(-1)}
                onKeyDown={keys(i)}
                onClick={(e) => {
                  // Pointers are settled on release; this is for the keyboard and assistive tools.
                  if (e.detail === 0) tap(i);
                }}
              >
                {l}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <canvas ref={canvas} className={s.paper} />
    </div>
  );
}
