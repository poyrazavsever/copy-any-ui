"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { Cable, lay, type Point } from "./cable";
import s from "./lost-plug.module.css";

/** lying: on the table. held: in the hand. led: on its way after the button. going: into the socket. */
type State = "lying" | "held" | "led" | "going" | "in" | "out";
type Pose = Point & { a: number };

const TAIL = 84;
/** Distance between the middles of plug and socket when they are together. */
const JOINED = 58;
const TILT = (-19 * Math.PI) / 180;
const COLOURS = ["pink", "blue", "mint", "sun"];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const near = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** Short strokes around something, like in a comic. */
function Rays({ list, className }: { list: [number, number, number][]; className: string }) {
  return (
    <g className={className}>
      {list.map(([deg, from, to]) => {
        const a = (deg * Math.PI) / 180;
        const [x, y] = [Math.cos(a), Math.sin(a)];
        return (
          <path
            key={`${deg} ${from}`}
            d={`M${(x * from).toFixed(1)} ${(y * from).toFixed(1)}L${(x * to).toFixed(1)} ${(y * to).toFixed(1)}`}
          />
        );
      })}
    </g>
  );
}

export function Room() {
  const [on, setOn] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const floor = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const plug = useRef<SVGGElement>(null);
  const socket = useRef<SVGGElement>(null);
  const wire = useRef<SVGGElement>(null);
  const mains = useRef<SVGPathElement>(null);
  const sparks = useRef<SVGGElement>(null);
  const act = useRef({
    grab: (_: ReactPointerEvent, __: boolean) => {},
    move: (_: ReactPointerEvent) => {},
    drop: () => {},
    press: () => {},
  });

  useEffect(() => {
    const box = scene.current;
    const board = panel.current;
    const foot = floor.current;
    if (!box || !board || !foot) return;

    let k = 1;
    let W = 0;
    let H = 0;
    let edge = { l: 0, t: 0, r: 0, b: 0 };
    let state: State = "lying";
    let cable = new Cable([{ x: 0, y: 0 }], 1);
    let at: Pose = { x: 0, y: 0, a: TILT };
    let v = { x: 0, y: 0, a: 0 };
    let rest: Pose = at;
    let hole: Pose = at;
    let hand: Point | null = null;
    let slip = { x: 0, y: 0 };
    let line: { i: number; to: Point } | null = null;
    let knock = 0;
    let knockV = 0;
    let armed = true;
    let frame = 0;
    let then = 0;
    let left = 0;
    let quiet = 0;

    const along = (p: Pose, d: number) => ({
      x: p.x + Math.cos(p.a) * d,
      y: p.y + Math.sin(p.a) * d,
    });
    const tail = () => along(at, -TAIL * k);
    const joined = (): Pose => ({ ...along(hole, -JOINED * k), a: hole.a });

    const show = () => {
      const d = cable.path();
      for (const el of wire.current?.children ?? []) el.setAttribute("d", d);
      const deg = (a: number) => ((a * 180) / Math.PI).toFixed(2);
      plug.current?.setAttribute(
        "transform",
        `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${deg(at.a)}) scale(${k})`,
      );
      const h = along(hole, knock);
      socket.current?.setAttribute(
        "transform",
        `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${deg(hole.a)}) scale(${k})`,
      );
      const o = along({ ...h, a: hole.a }, 28 * k);
      const far = box.clientWidth + 200;
      const reach = far - o.x;
      mains.current?.setAttribute(
        "d",
        `M${o.x} ${o.y}C${o.x + 60 * k} ${o.y - 14 * k} ${o.x + reach * 0.22} ${o.y + 74 * k} ${o.x + reach * 0.42} ${o.y + 50 * k}S${o.x + reach * 0.62} ${o.y - 74 * k} ${far} ${o.y - 60 * k}`,
      );
    };

    const light = () => {
      const p = along(hole, -34 * k);
      board.style.setProperty("--x", `${p.x - board.offsetLeft}px`);
      board.style.setProperty("--y", `${p.y - board.offsetTop}px`);
      setOn(true);
      if (calm()) return;
      const g = sparks.current;
      g?.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${k})`);
      for (const [i, el] of [...(g?.children ?? [])].entries()) {
        const a = (i / (g?.children.length ?? 1)) * Math.PI * 2 + (i % 3) * 0.12;
        const go = 96 + ((i * 47) % 90);
        el.animate(
          [
            { transform: `rotate(${a}rad) translateX(60px) scaleX(.2)`, opacity: 1 },
            {
              transform: `rotate(${a}rad) translateX(${go}px) scaleX(1.5)`,
              opacity: 1,
              offset: 0.45,
            },
            { transform: `rotate(${a}rad) translateX(${go + 34}px) scaleX(0)`, opacity: 1 },
          ],
          { duration: 420 + ((i * 31) % 240), easing: "cubic-bezier(.15,.8,.3,1)" },
        );
      }
    };

    const spring = (to: Pose, stiff: number, damp: number, dt: number) => {
      v.x += ((to.x - at.x) * stiff - v.x * damp) * dt;
      v.y += ((to.y - at.y) * stiff - v.y * damp) * dt;
      v.a += (near(at.a, to.a) * stiff * 0.8 - v.a * damp) * dt;
      at.x += v.x * dt;
      at.y += v.y * dt;
      at.a += v.a * dt;
    };

    const enter = () => {
      state = "in";
      at = joined();
      knockV = Math.min(900, Math.hypot(v.x, v.y) * 0.5 + 260) * k;
      v = { x: 0, y: 0, a: 0 };
      armed = false;
      light();
    };

    const tick = (dt: number) => {
      const home = joined();
      const gap = Math.hypot(home.x - at.x, home.y - at.y);
      if (state === "held" && hand) {
        // The hand pulls the plug, the cable behind it decides where it points.
        const b = cable.now[cable.now.length - 7];
        const t = tail();
        const free = Math.atan2(at.y - b.y, at.x - b.x);
        const close = clamp(1 - (gap - 60 * k) / (190 * k), 0, 1);
        const turn =
          at.a + near(at.a, free) * clamp(Math.hypot(t.x - b.x, t.y - b.y) / (90 * k), 0, 1);
        const a = turn + near(turn, hole.a) * (armed ? close : 0);
        spring({ x: hand.x + slip.x, y: hand.y + slip.y, a }, 420, 34, dt);
        if (gap > 175 * k) armed = true;
        const ahead = (home.x - at.x) * Math.cos(hole.a) + (home.y - at.y) * Math.sin(hole.a);
        if (armed && gap < 104 * k && ahead > -20 * k) state = "going";
      } else if (state === "led") {
        const wait: Pose = { ...along(home, -130 * k), a: hole.a };
        spring(wait, 46, 12.5, dt);
        if (Math.hypot(wait.x - at.x, wait.y - at.y) < 26 * k) state = "going";
      } else if (state === "going") {
        spring(home, 300, 20, dt);
        const ahead = (home.x - at.x) * Math.cos(hole.a) + (home.y - at.y) * Math.sin(hole.a);
        if (ahead < 3 * k) enter();
      } else if (state === "out") {
        spring(rest, 60, 13, dt);
        if (Math.hypot(rest.x - at.x, rest.y - at.y) < 1 && Math.hypot(v.x, v.y) < 6)
          state = "lying";
      } else if (state === "in") {
        knockV += (-knock * 620 - knockV * 24) * dt;
        knock += knockV * dt;
        const pull = hand
          ? clamp(
              (hand.x + slip.x - home.x) * Math.cos(hole.a) +
                (hand.y + slip.y - home.y) * Math.sin(hole.a),
              -90 * k,
              0,
            ) * 0.14
          : 0;
        at = { ...along(home, knock + pull), a: hole.a };
      } else {
        const slow = Math.exp(-7 * dt);
        v = { x: v.x * slow, y: v.y * slow, a: v.a * Math.exp(-10 * dt) };
        at = { x: at.x + v.x * dt, y: at.y + v.y * dt, a: at.a + v.a * dt };
      }
      if (state !== "in" && state !== "going") {
        // It stays on the panel, and no further than the cable is long.
        const m = 92 * k;
        const x = clamp(at.x, edge.l + m, edge.r - m);
        const y = clamp(at.y, edge.t + m, edge.b - m);
        if (x !== at.x) v.x *= -0.35;
        if (y !== at.y) v.y *= -0.35;
        at.x = x;
        at.y = y;
        const t = tail();
        const o = cable.now[0];
        const d = Math.hypot(t.x - o.x, t.y - o.y);
        const over = d - cable.length * 0.97;
        if (over > 0) {
          at.x -= ((t.x - o.x) / d) * over;
          at.y -= ((t.y - o.y) / d) * over;
        }
      }
      return cable.tick(tail(), along(at, -TAIL * k - cable.step), line);
    };

    const run = (t: number) => {
      left = Math.min(0.05, left + (then ? (t - then) / 1000 : 0));
      then = t;
      let most = 0;
      while (left >= 1 / 120) {
        most = Math.max(most, tick(1 / 120));
        left -= 1 / 120;
      }
      show();
      const busy =
        hand ||
        line ||
        most > 0.03 ||
        Math.abs(v.x) + Math.abs(v.y) > 3 ||
        Math.abs(knock) + Math.abs(knockV) > 0.3 ||
        ["led", "going", "out"].includes(state);
      quiet = busy ? 0 : quiet + 1;
      frame = quiet > 20 ? 0 : requestAnimationFrame(run);
    };
    const wake = () => {
      quiet = 0;
      if (frame) return;
      then = 0;
      left = 0;
      frame = requestAnimationFrame(run);
    };
    const settle = () => {
      for (let i = 0; i < 160; i++) tick(1 / 120);
      show();
    };

    const place = () => {
      if (W === box.clientWidth && H === box.clientHeight) return;
      W = box.clientWidth;
      H = box.clientHeight;
      const b = {
        l: board.offsetLeft,
        t: board.offsetTop,
        w: board.offsetWidth,
        h: board.offsetHeight,
      };
      edge = { l: b.l, t: b.t, r: b.l + b.w, b: b.t + b.h };
      const wide = W >= 900;
      k = wide ? clamp(Math.min(b.w / 1360, b.h / 660), 0.72, 1.6) : clamp(b.w / 560, 0.56, 1.05);
      const low = foot.offsetTop + 24;
      // On upright screens the drawing takes the lower part of the panel.
      const zone = wide ? b.h : Math.min(b.h, 470 * k + 60);
      const p = (x: number, y: number): Point => ({ x: b.l + b.w * x, y: edge.b - zone * (1 - y) });
      hole = { ...(wide ? p(0.815, 0.42) : p(0.7, 0.34)), a: TILT };
      rest = { ...(wide ? p(0.625, 0.545) : p(0.33, 0.56)), a: TILT };
      at = state === "in" ? joined() : { ...rest };
      v = { x: 0, y: 0, a: 0 };
      const t = along(rest, -TAIL * k);
      const start = wide ? p(0.41, 1) : p(0.86, 1);
      const back = along(rest, -(TAIL + 60) * k);
      const way = wide
        ? [
            { x: start.x, y: low },
            p(0.418, 0.89),
            p(0.476, 0.81),
            p(0.532, 0.852),
            p(0.578, 0.868),
            p(0.612, 0.797),
            p(0.576, 0.727),
            p(0.541, 0.797),
            p(0.566, 0.888),
            p(0.622, 0.928),
            p(0.678, 0.85),
            p(0.645, 0.75),
            p(0.567, 0.695),
            { x: back.x, y: back.y + 14 * k },
            t,
          ]
        : [
            { x: start.x, y: low },
            p(0.85, 0.93),
            p(0.73, 0.8),
            p(0.58, 0.88),
            p(0.6, 0.98),
            p(0.71, 0.95),
            p(0.66, 0.8),
            p(0.46, 0.78),
            p(0.3, 0.88),
            p(0.12, 0.86),
            p(0.08, 0.72),
            { x: back.x, y: back.y + 10 * k },
            t,
          ];
      const laid = lay(way, 64);
      cable = new Cable(laid.points, laid.step);
      cable.low = edge.b - 16 * k;
      if (state === "in") settle();
      show();
      svg.current?.setAttribute("data-ready", "");
      foot.style.setProperty("--x", `${start.x - foot.offsetLeft}px`);
    };

    const point = (e: ReactPointerEvent): Point => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const out = () => {
      armed = false;
      setOn(false);
    };
    act.current = {
      grab: (e, cord) => {
        if (e.button) return;
        e.preventDefault();
        svg.current?.setPointerCapture(e.pointerId);
        const p = point(e);
        if (cord) line = { i: cable.nearest(p), to: p };
        else {
          hand = p;
          slip = { x: at.x - p.x, y: at.y - p.y };
          if (state !== "in") state = "held";
        }
        svg.current?.setAttribute("data-held", "");
        wake();
      },
      move: (e) => {
        if (!hand && !line) return;
        const p = point(e);
        if (line) line.to = p;
        if (hand) {
          hand = p;
          const home = joined();
          if (state === "in" && Math.hypot(p.x + slip.x - home.x, p.y + slip.y - home.y) > 90 * k) {
            state = "held";
            out();
          }
        }
        wake();
      },
      drop: () => {
        line = null;
        hand = null;
        if (state === "held") state = "lying";
        svg.current?.removeAttribute("data-held");
        wake();
      },
      press: () => {
        if (state === "in") {
          state = "out";
          out();
          if (calm()) {
            at = { ...rest };
            state = "lying";
            settle();
          } else {
            v = { x: -Math.cos(hole.a) * 700 * k, y: -Math.sin(hole.a) * 700 * k, a: -2 };
            wake();
          }
        } else if (calm()) {
          enter();
          knock = 0;
          knockV = 0;
          settle();
        } else {
          state = "led";
          wake();
        }
      },
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={s.page} data-on={on || undefined}>
      <header className={s.top}>
        <a href="#home" className={s.brand}>
          Glimworth
        </a>
        <nav aria-label="Main">
          <a href="#table">Table lamps</a>
          <a href="#floor">Floor lamps</a>
          <a href="#shades">Shades</a>
          <a href="#repairs">Repairs</a>
        </nav>
        <a href="#search" className={s.find}>
          Find a lamp
        </a>
      </header>

      <div ref={scene} className={s.scene}>
        <section ref={panel} className={s.panel}>
          <div className={s.glow} aria-hidden="true">
            {COLOURS.map((c) => (
              <i key={c} data-colour={c} />
            ))}
          </div>
          <div className={s.words}>
            <h1>
              <span className={s.code}>404.</span>{" "}
              <span className={s.line}>
                {on ? "But the " : "This page is "}
                <mark>{on ? "light is on." : "unplugged."}</mark>
              </span>
            </h1>
            <p>
              {on
                ? "The page itself is gone for good. The lamps are all where you left them."
                : "Somebody tripped over the cable. Drag the plug back into the socket, or leave it to us."}
            </p>
            <div className={s.keys}>
              {on && (
                <a href="#home" className={s.home}>
                  Take me home
                </a>
              )}
              <button
                type="button"
                className={on ? s.pull : s.home}
                onClick={() => act.current.press()}
              >
                {on ? "Pull the plug" : "Plug it in"}
              </button>
            </div>
          </div>
          <p className={s.srOnly} aria-live="polite">
            {on ? "The plug is in. The light is on." : ""}
          </p>
        </section>

        <svg
          ref={svg}
          className={s.art}
          aria-hidden="true"
          onPointerMove={(e) => act.current.move(e)}
          onPointerUp={() => act.current.drop()}
          onPointerCancel={() => act.current.drop()}
        >
          <g ref={wire}>
            <path className={s.cord} />
            <path className={s.pulse} />
            <path className={s.reach} onPointerDown={(e) => act.current.grab(e, true)} />
          </g>
          <path ref={mains} className={s.cord} />
          <g ref={plug} className={s.plug} onPointerDown={(e) => act.current.grab(e, false)}>
            <Rays
              className={s.rays}
              list={[
                [-172, 104, 122],
                [-150, 98, 126],
                [-150, 134, 142],
                [-122, 96, 122],
                [-98, 98, 126],
                [-70, 100, 118],
              ]}
            />
            <circle r="96" className={s.touch} />
            <path d="M-84 -7H-58L-40 -20V20L-58 7H-84Z" className={s.ink} />
            <path d="M-34 -64H16A27 64 0 0 1 16 64H-34A27 64 0 0 1 -34 -64Z" className={s.ink} />
            <path d="M24 -64H9A27 64 0 0 0 9 64H24Z" className={s.white} />
            <ellipse cx="24" rx="27" ry="64" className={s.white} />
            <rect x="18" y="-33" width="80" height="16" rx="8" className={s.accent} />
            <rect x="22" y="15" width="80" height="16" rx="8" className={s.accent} />
          </g>
          <g ref={socket}>
            <Rays
              className={s.rays}
              list={[
                [-58, 98, 116],
                [-32, 96, 126],
                [16, 100, 118],
                [40, 98, 128],
                [40, 136, 144],
                [66, 98, 118],
                [94, 98, 128],
                [120, 100, 116],
              ]}
            />
            <path d="M-34 -64H16A27 64 0 0 1 16 64H-34A27 64 0 0 1 -34 -64Z" className={s.ink} />
            <path d="M26 -64H9A27 64 0 0 0 9 64H26Z" className={s.white} />
            <ellipse cx="26" rx="27" ry="64" className={s.accent} />
            <ellipse cx="28" rx="12" ry="28" className={s.ink} />
          </g>
          <g ref={sparks} className={s.sparks}>
            {Array.from({ length: 18 }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed row of sparks
              <path key={i} d="M0 0H24" />
            ))}
          </g>
        </svg>

        <footer ref={floor} className={s.floor}>
          <i className={s.flood} aria-hidden="true" />
          <nav aria-label="Lamps">
            <h2>Lamps</h2>
            <a href="#desk">Desk</a>
            <a href="#bedside">Bedside</a>
            <a href="#hallway">Hallway</a>
            <a href="#garden">Garden</a>
          </nav>
          <nav aria-label="Help">
            <h2>Help</h2>
            <a href="#delivery">Delivery</a>
            <a href="#returns">Returns</a>
            <a href="#parts">Spare parts</a>
            <a href="#rewiring">Rewiring</a>
          </nav>
          <address>
            <h2>The shop</h2>
            <p>
              14 Tallow Lane, Whitby
              <br />
              Monday to Saturday, 9 to 5
            </p>
            <a href="mailto:hello@glimworth.example">hello@glimworth.example</a>
          </address>
        </footer>
      </div>
    </div>
  );
}
