"use client";

import { ArrowLeft, ArrowRight, Check, Plus, X } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { items } from "./data";
import s from "./hotspots.module.css";

// Photo: Fujiphilm on Unsplash (photo-1634954156587-45fcb6564120), warmed a little.

/** x, y: the photo point (0 to 1) held at the middle of the screen. z: natural log of the zoom. */
type Cam = { x: number; y: number; z: number };
const AXES = ["x", "y", "z"] as const;
const PHONE = 1000;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const euros = (n: number) => `€${Math.round(n).toLocaleString("en-US")}`;

export function Room({ titleId }: { titleId: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [basket, setBasket] = useState<number[]>([]);
  const view = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const at = useRef<number | null>(null);
  const cam = useRef<Cam>({ x: 0.5, y: 0.5, z: 0 });
  const vel = useRef<Cam>({ x: 0, y: 0, z: 0 });
  const goal = useRef<Cam>({ x: 0.5, y: 0.5, z: 0 });
  const plug = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const pan = useRef<{ x: number; from: number } | null>(null);

  const box = useCallback(() => {
    const v = view.current;
    const st = stage.current;
    return {
      vw: v?.clientWidth ?? 1,
      vh: v?.clientHeight ?? 1,
      w: st?.offsetWidth ?? 1,
      h: st?.offsetHeight ?? 1,
    };
  }, []);

  /** Keep the photo covering the screen. On phones the foot may lift, it hides behind the card. */
  const hold = useCallback(
    (c: Cam, lift: boolean): Cam => {
      const { vw, vh, w, h } = box();
      const z = Math.exp(c.z);
      const ex = vw / 2 / (w * z);
      const ey = vh / 2 / (h * z);
      const foot = lift && vw < PHONE ? ey * 0.4 : ey;
      return { x: clamp(c.x, ex, 1 - ex), y: clamp(c.y, ey, 1 - foot), z: c.z };
    },
    [box],
  );

  const paint = useCallback(() => {
    const { vw, vh, w, h } = box();
    const c = hold(cam.current, true);
    const z = Math.exp(c.z);
    const st = stage.current;
    if (!st) return;
    st.style.transform = `translate(${vw / 2 - c.x * w * z}px, ${vh / 2 - c.y * h * z}px) scale(${z})`;
    st.style.setProperty("--shrink", String(1 / z));
    if (at.current !== null && line.current) {
      const [dx, dy] = items[at.current].dot;
      const x = vw / 2 + (dx / 100 - c.x) * w * z;
      const y = vh / 2 + (dy / 100 - c.y) * h * z;
      const p = plug.current;
      const bend =
        vw < PHONE ? `L ${x} ${p.y}` : `L ${Math.max(x + 24, p.x - 56)} ${y} L ${p.x} ${p.y}`;
      line.current.setAttribute("d", `M ${x} ${y} ${bend}`);
    }
  }, [box, hold]);

  const roll = useCallback(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cam.current = { ...goal.current };
      paint();
      return;
    }
    if (raf.current) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 20) / 4;
      last = now;
      let moving = false;
      for (let i = 0; i < 4; i++)
        for (const k of AXES) {
          vel.current[k] += ((goal.current[k] - cam.current[k]) * 26 - vel.current[k] * 9.6) * dt;
          cam.current[k] += vel.current[k] * dt;
        }
      for (const k of AXES)
        if (Math.abs(goal.current[k] - cam.current[k]) > 2e-5 || Math.abs(vel.current[k]) > 2e-4)
          moving = true;
      if (!moving) {
        cam.current = { ...goal.current };
        vel.current = { x: 0, y: 0, z: 0 };
      }
      paint();
      raf.current = moving ? requestAnimationFrame(step) : 0;
    };
    raf.current = requestAnimationFrame(step);
  }, [paint]);

  /** Where the camera should stand for an item, and where its card hangs. */
  const aim = useCallback(
    (i: number | null) => {
      const { vw, vh, w, h } = box();
      const phone = vw < PHONE;
      if (i === null) {
        goal.current = hold({ x: phone ? 0.42 : 0.5, y: 0.5, z: 0 }, false);
        return;
      }
      const [fx, fy, fw, fh] = items[i].frame.map((n) => n / 100);
      const z = clamp(
        Math.min(((phone ? 0.9 : 0.54) * vw) / (fw * w), ((phone ? 0.44 : 0.66) * vh) / (fh * h)),
        phone ? 1.02 : 1.22,
        2.7,
      );
      // The item sits left of centre on wide screens and above the card on phones.
      const px = phone ? 0.5 : 0.4;
      const py = phone ? 0.4 : 0.5;
      const g = hold(
        {
          x: fx + fw / 2 + ((0.5 - px) * vw) / (w * z),
          y: fy + fh / 2 + ((0.5 - py) * vh) / (h * z),
          z: Math.log(z),
        },
        true,
      );
      goal.current = g;
      const el = card.current;
      if (!el) return;
      if (phone) {
        el.style.left = "";
        el.style.top = "";
        plug.current = { x: vw / 2, y: el.offsetTop };
        return;
      }
      const right = vw / 2 + (fx + fw - g.x) * w * z;
      const y = vh / 2 + (items[i].dot[1] / 100 - g.y) * h * z;
      const left = clamp(right + 40, 0, vw - el.offsetWidth - 40);
      const top = clamp(y - el.offsetHeight / 2, 110, vh - el.offsetHeight - 90);
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      plug.current = { x: left, y: clamp(y, top + 24, top + el.offsetHeight - 24) };
    },
    [box, hold],
  );

  useLayoutEffect(() => {
    const first = at.current === null && active === null;
    at.current = active;
    aim(active);
    if (first) {
      cam.current = { ...goal.current };
      paint();
    } else roll();
  }, [active, aim, paint, roll]);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const ro = new ResizeObserver(() => {
      aim(at.current);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      cam.current = { ...goal.current };
      vel.current = { x: 0, y: 0, z: 0 };
      paint();
    });
    ro.observe(v);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [aim, paint]);

  const walk = (d: 1 | -1) =>
    setActive((a) =>
      a === null ? (d === 1 ? 0 : items.length - 1) : (a + d + items.length) % items.length,
    );
  const leave = () => {
    const i = active;
    setActive(null);
    if (i !== null) dots.current[i]?.focus({ preventScroll: true });
  };

  // Phones see a slice of the room, so a sideways drag looks around.
  const grab = (e: PointerEvent) => {
    if (active === null) pan.current = { x: e.clientX, from: goal.current.x };
  };
  const look = (e: PointerEvent) => {
    const p = pan.current;
    if (!p) return;
    goal.current = hold({ ...goal.current, x: p.from - (e.clientX - p.x) / box().w }, false);
    roll();
  };

  const item = active === null ? null : items[active];
  const has = active !== null && basket.includes(active);
  const total = basket.reduce((n, i) => n + items[i].price, 0);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrow keys are a shortcut, the buttons do the same
    <div
      ref={view}
      className={s.view}
      data-active={item ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape" && active !== null) leave();
        if (e.key === "ArrowRight") walk(1);
        if (e.key === "ArrowLeft") walk(-1);
      }}
      onPointerDown={grab}
      onPointerMove={look}
      onPointerUp={() => {
        pan.current = null;
      }}
      onPointerLeave={() => {
        pan.current = null;
      }}
    >
      <div ref={stage} className={s.stage}>
        {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
        <img
          className={s.photo}
          src="/sections/hotspots/room.webp"
          alt="Living room with an olive sofa, a walnut coffee table, a brass arc lamp and two low armchairs"
          draggable={false}
        />
        {/* biome-ignore lint/a11y/noStaticElementInteractions: Escape and the close button do the same */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button do the same */}
        <div className={s.dim} onClick={() => item && leave()} />
        {items.map((it, i) => (
          // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
          <img
            key={it.id}
            className={s.cut}
            data-on={active === i ? "" : undefined}
            style={{ left: `${it.cut[0]}%`, top: `${it.cut[1]}%`, width: `${it.cut[2]}%` }}
            src={`/sections/hotspots/${it.id}.webp`}
            alt=""
            draggable={false}
          />
        ))}
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => {
              dots.current[i] = el;
            }}
            type="button"
            className={s.dot}
            style={{ left: `${it.dot[0]}%`, top: `${it.dot[1]}%`, "--i": i } as CSSProperties}
            aria-label={`${it.name}, ${euros(it.price)}`}
            aria-pressed={active === i}
            onClick={() => (active === i ? leave() : setActive(i))}
          />
        ))}
      </div>

      <header className={s.head}>
        <h2 id={titleId}>Buy the lamp, or the whole room</h2>
        <p className={s.basket} aria-live="polite">
          Basket <Total value={total} />
        </p>
      </header>

      <svg className={s.wire} aria-hidden="true">
        <path key={active} ref={line} pathLength={1} />
      </svg>

      <div ref={card} className={s.card} inert={!item}>
        <div key={active} className={s.cardIn}>
          <h3>{item?.name ?? items[0].name}</h3>
          <p>{item?.detail ?? items[0].detail}</p>
          <div className={s.buy}>
            <span>{euros(item?.price ?? 0)}</span>
            <button
              type="button"
              aria-pressed={has}
              onClick={() =>
                active !== null &&
                setBasket((b) => (has ? b.filter((n) => n !== active) : [...b, active]))
              }
            >
              {has ? <Check aria-hidden /> : <Plus aria-hidden />}
              {has ? "Added" : "Add"}
            </button>
          </div>
          <button type="button" className={s.close} aria-label="Back to the room" onClick={leave}>
            <X aria-hidden />
          </button>
        </div>
      </div>

      <div className={s.walk}>
        <button type="button" aria-label="Previous item" onClick={() => walk(-1)}>
          <ArrowLeft aria-hidden />
        </button>
        <button type="button" aria-label="Next item" onClick={() => walk(1)}>
          <ArrowRight aria-hidden />
        </button>
        <span aria-live="polite">
          {active === null ? "Walk the room" : `${active + 1} of ${items.length}`}
        </span>
      </div>
    </div>
  );
}

/** Counts to the new total instead of jumping. */
function Total({ value }: { value: number }) {
  const out = useRef<HTMLElement>(null);
  const shown = useRef(0);
  useEffect(() => {
    const el = out.current;
    if (!el) return;
    const from = shown.current;
    if (from === value) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let id = 0;
    const step = (now: number) => {
      const t = calm ? 1 : clamp((now - t0) / 600, 0, 1);
      shown.current = from + (value - from) * (1 - (1 - t) ** 3);
      el.textContent = euros(shown.current);
      if (t < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <strong ref={out}>€0</strong>;
}
