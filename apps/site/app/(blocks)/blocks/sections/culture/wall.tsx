"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import s from "./culture.module.css";
import { doodles, outline } from "./doodles";

type Place = [x: number, y: number, width: number, tilt: number];
export type Photo = {
  id: string;
  alt: string;
  ratio: number;
  at: Place;
  phone: Place;
  tape: [x: number, tilt: number][];
};

type Body = {
  el: HTMLElement;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  /** 0 on the wall, 1 in the hand. */
  lift: number;
  vl: number;
  mode: "rest" | "held" | "loose" | "sent";
  tx: number;
  ty: number;
  tr: number;
  /** Where the hand holds it, from the middle. */
  gx: number;
  gy: number;
  /** Brought to the middle, where it is also larger. */
  out: boolean;
  size: number;
  grow: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Wall({
  photos,
  hint,
  children,
}: {
  photos: Photo[];
  hint: string;
  children: ReactNode;
}) {
  const wall = useRef<HTMLDivElement>(null);
  const bodies = useRef<Body[]>([]);
  const wake = useRef(() => {});
  const top = useRef(photos.length);
  const hand = useRef<{
    i: number;
    id: number;
    x: number;
    y: number;
    t: number;
    far: number;
  } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    bodies.current = [...el.querySelectorAll<HTMLElement>("[data-photo]")].map((x) => ({
      el: x,
      x: 0,
      y: 0,
      r: 0,
      vx: 0,
      vy: 0,
      vr: 0,
      lift: 0,
      vl: 0,
      mode: "rest",
      tx: 0,
      ty: 0,
      tr: 0,
      gx: 0,
      gy: 0,
      out: false,
      size: 1,
      grow: 1,
    }));
    let raf = 0;
    let last = 0;

    const step = (b: Body, dt: number) => {
      const w = b.el.offsetWidth;
      if (b.mode === "held") {
        const vx = (b.tx - b.x) * 26;
        const vy = (b.ty - b.y) * 26;
        b.x += vx * dt;
        b.y += vy * dt;
        // Paper hangs from the fingers: pulled sideways it swings, more so when held near an edge.
        const swing = clamp(vx * 0.011 - ((b.gx * vy - b.gy * vx) / (w * w)) * 5, -24, 24);
        b.vr += ((swing - b.r) * 150 - b.vr * 15) * dt;
      } else if (b.mode === "sent") {
        b.vx += ((b.tx - b.x) * 90 - b.vx * 17) * dt;
        b.vy += ((b.ty - b.y) * 90 - b.vy * 17) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vr += ((b.tr - b.r) * 90 - b.vr * 15) * dt;
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 3 && Math.hypot(b.vx, b.vy) < 60) stick(b);
      } else if (b.mode === "loose") {
        const slow = Math.exp(-3.1 * dt);
        b.vx *= slow;
        b.vy *= slow;
        b.vr *= Math.exp(-2.6 * dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // The middle of a photo never leaves the wall.
        const cx = b.el.offsetLeft + w / 2;
        const cy = b.el.offsetTop + b.el.offsetHeight / 2;
        const [loX, hiX] = [w * 0.3 - cx, el.clientWidth - w * 0.3 - cx];
        const [loY, hiY] = [70 - cy, el.clientHeight - 70 - cy];
        if (b.x < loX || b.x > hiX) {
          b.x = clamp(b.x, loX, hiX);
          b.vx *= -0.42;
          b.vr *= -0.6;
        }
        if (b.y < loY || b.y > hiY) {
          b.y = clamp(b.y, loY, hiY);
          b.vy *= -0.42;
        }
        if (Math.hypot(b.vx, b.vy) < 46) stick(b);
      } else if (Math.abs(b.r) > 11) b.vr += ((Math.sign(b.r) * 11 - b.r) * 60 - b.vr * 14) * dt;
      else b.vr *= Math.exp(-16 * dt);
      b.r += b.vr * dt;
      const up = b.mode === "rest" ? 0 : 1;
      b.vl += ((up - b.lift) * 260 - b.vl * (up ? 24 : 21)) * dt;
      b.lift += b.vl * dt;
      b.size += (b.grow - b.size) * (1 - Math.exp(-9 * dt));
      const still =
        b.mode === "rest" &&
        Math.abs(b.grow - b.size) < 0.002 &&
        Math.abs(b.lift) < 0.004 &&
        Math.abs(b.vl) < 0.05 &&
        Math.abs(b.vr) < 0.3 &&
        Math.abs(b.r) < 11.2;
      if (still) b.lift = b.vl = b.vr = 0;
      const speed = Math.min(1, Math.hypot(b.vx, b.vy) / 1600);
      b.el.style.transform = `translate3d(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px,0) rotate(calc(var(--r) * 1deg + ${b.r.toFixed(2)}deg)) scale(${(b.size * (1 + b.lift * 0.05)).toFixed(4)})`;
      b.el.style.setProperty("--lift", clamp(b.lift, 0, 1.2).toFixed(3));
      b.el.style.setProperty("--flap", (speed * Math.sin(last * 0.045) * 16).toFixed(1));
      return !still;
    };
    const stick = (b: Body) => {
      b.mode = "rest";
      b.vx = b.vy = 0;
      delete b.el.dataset.loose;
    };
    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      let busy = false;
      // Two half steps keep the springs steady on slow screens.
      for (const b of bodies.current)
        if (b.mode !== "rest" || b.lift || b.vl || b.vr || Math.abs(b.grow - b.size) > 0.002) {
          step(b, dt / 2);
          if (step(b, dt / 2)) busy = true;
        }
      raf = busy ? requestAnimationFrame(frame) : 0;
    };
    wake.current = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    // Percent places change with the wall, so everything goes home when its width does.
    let width = el.clientWidth;
    const sizes = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      for (const b of bodies.current) {
        Object.assign(b, { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, out: false, size: 1, grow: 1 });
        b.el.style.removeProperty("transform");
      }
    });
    sizes.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
    };
  }, []);

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const raise = (b: Body) => {
    top.current += 1;
    b.el.style.zIndex = String(top.current);
  };
  const peel = (b: Body, mode: Body["mode"]) => {
    b.mode = mode;
    b.el.dataset.loose = "";
    b.el.dataset.moved = "";
    raise(b);
    wake.current();
  };
  /** Off the wall, over to a spot, stuck again. */
  const send = (b: Body, x: number, y: number, r: number) => {
    if (calm()) {
      raise(b);
      Object.assign(b, { x, y, r, size: b.grow });
      b.el.style.transform = `translate3d(${x}px,${y}px,0) rotate(calc(var(--r) * 1deg + ${r}deg)) scale(${b.grow})`;
      return;
    }
    Object.assign(b, { tx: x, ty: y, tr: r });
    peel(b, "sent");
  };

  const down = (e: PointerEvent, i: number) => {
    if (e.button) return;
    const b = bodies.current[i];
    if (!b || hand.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = b.el.getBoundingClientRect();
    hand.current = { i, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0 };
    dragged.current = false;
    b.gx = e.clientX - box.left - box.width / 2;
    b.gy = e.clientY - box.top - box.height / 2;
    b.tx = b.x;
    b.ty = b.y;
  };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    const b = bodies.current[h.i];
    const dx = e.clientX - h.x;
    const dy = e.clientY - h.y;
    h.far += Math.hypot(dx, dy);
    b.tx += dx;
    b.ty += dy;
    const dt = Math.max(4, e.timeStamp - h.t) / 1000;
    b.vx = b.vx * 0.55 + (dx / dt) * 0.45;
    b.vy = b.vy * 0.55 + (dy / dt) * 0.45;
    h.x = e.clientX;
    h.y = e.clientY;
    h.t = e.timeStamp;
    if (!dragged.current && h.far > 6) {
      dragged.current = true;
      b.out = false;
      b.grow = 1;
      peel(b, "held");
    }
  };
  const up = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    hand.current = null;
    const b = bodies.current[h.i];
    if (!dragged.current) return;
    if (calm()) {
      Object.assign(b, { x: b.tx, y: b.ty, vx: 0, vy: 0 });
    }
    // Held still before letting go: it just sticks where it is.
    if (e.timeStamp - h.t > 90) b.vx = b.vy = 0;
    const fast = Math.hypot(b.vx, b.vy);
    if (fast > 2600) {
      b.vx *= 2600 / fast;
      b.vy *= 2600 / fast;
    }
    const w = b.el.offsetWidth;
    b.vr += clamp(((b.gx * b.vy - b.gy * b.vx) / (w * w)) * 42, -220, 220);
    b.mode = "loose";
    wake.current();
  };

  /** A click or Enter brings a photo to the middle, or takes it back home. */
  const toggle = (i: number) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    const b = bodies.current[i];
    const el = wall.current;
    if (!b || !el) return;
    b.out = !b.out;
    const room = Math.min(
      (el.clientWidth * 0.9) / b.el.offsetWidth,
      (el.clientHeight * 0.8) / b.el.offsetHeight,
    );
    b.grow = b.out ? clamp(room, 1, 1.6) : 1;
    if (!b.out) return send(b, 0, 0, 0);
    const own = Number.parseFloat(getComputedStyle(b.el).getPropertyValue("--r"));
    send(
      b,
      el.clientWidth / 2 - b.el.offsetLeft - b.el.offsetWidth / 2,
      el.clientHeight / 2 - b.el.offsetTop - b.el.offsetHeight / 2,
      -own * 0.6,
    );
  };

  const keys = (e: KeyboardEvent, i: number) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const n = photos.length;
    const all = wall.current?.querySelectorAll<HTMLButtonElement>("[data-photo] > button");
    const next = all?.[(i + by + n) % n];
    if (!all || !next) return;
    for (const x of all) x.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  };

  return (
    <div ref={wall} className={s.wall}>
      {photos.map((p, i) => {
        const d = doodles[p.id];
        const wide = p.id === "dogs";
        return (
          <div
            key={p.id}
            data-photo
            className={s.photo}
            style={
              {
                "--dx": p.at[0],
                "--dy": p.at[1],
                "--dw": p.at[2],
                "--dr": p.at[3],
                "--px": p.phone[0],
                "--py": p.phone[1],
                "--pw": p.phone[2],
                "--pr": p.phone[3],
                "--lag": `${wide ? 200 : 700 + i * 130}ms`,
                aspectRatio: p.ratio,
                zIndex: i + 1,
              } as CSSProperties
            }
          >
            <div className={s.shadow} />
            {/* biome-ignore lint/performance/noImgElement: small local prints, already sized */}
            <img
              className={wide ? s.grey : s.print}
              src={`/sections/culture/${p.id}.webp`}
              alt={p.alt}
              draggable={false}
            />
            {wide && (
              <svg className={s.ink} viewBox="-300 0 1500 758" aria-hidden="true">
                {outline.map((line, n) => (
                  <path
                    key={line.slice(0, 12)}
                    className={s.halo}
                    d={line}
                    pathLength={1}
                    style={{ "--n": n * 4 } as CSSProperties}
                  />
                ))}
              </svg>
            )}
            {wide && (
              // biome-ignore lint/performance/noImgElement: the same photo, cut out
              <img
                className={s.cut}
                src="/sections/culture/dogs-cut.webp"
                alt=""
                draggable={false}
              />
            )}
            <svg className={s.ink} viewBox={`0 0 ${d.w} ${d.h}`} aria-hidden="true">
              {d.lines.map((line, n) => (
                <path
                  key={line.slice(0, 16)}
                  d={line}
                  pathLength={1}
                  style={{ "--n": n + (wide ? 5 : 0) } as CSSProperties}
                />
              ))}
              {d.words?.map((w) => (
                <text
                  key={w.text}
                  x={w.x}
                  y={w.y}
                  transform={`rotate(${w.r} ${w.x} ${w.y})`}
                  style={{ "--n": d.lines.length } as CSSProperties}
                >
                  {w.text}
                </text>
              ))}
            </svg>
            {wide && children}
            {p.tape.map(([x, tilt]) => (
              <span
                key={x}
                className={s.tape}
                style={{ left: `${x}%`, rotate: `${tilt}deg` } as CSSProperties}
              >
                <i />
                <b />
              </span>
            ))}
            <button
              type="button"
              className={s.grab}
              aria-label={`${p.alt}. Photo ${i + 1} of ${photos.length}`}
              aria-describedby="culture-hint"
              tabIndex={i ? -1 : 0}
              onPointerDown={(e) => down(e, i)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onClick={() => toggle(i)}
              onKeyDown={(e) => keys(e, i)}
              onFocus={(e) => {
                const b = bodies.current[i];
                if (b && e.currentTarget.matches(":focus-visible")) raise(b);
              }}
            />
          </div>
        );
      })}
      <p className={s.hint}>{hint}</p>
      <p id="culture-hint" className={s.srOnly}>
        Arrow keys move between photos. Enter brings one to the middle or puts it back.
      </p>
    </div>
  );
}
