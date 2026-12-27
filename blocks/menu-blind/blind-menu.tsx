"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Cloth, makeCloth } from "./cloth";
import s from "./menu-blind.module.css";

const stops = [
  { id: "tonight", name: "Tonight", line: "The Weather Clerk, half past seven" },
  { id: "season", name: "Season", line: "Eleven plays, September to June" },
  { id: "tickets", name: "Tickets", line: "£9, or £5 if you are under 26" },
  { id: "visit", name: "Visit", line: "Twelve steps, one lift, no dress code" },
  { id: "bar", name: "Bar", line: "Open from five, toasties till late" },
  { id: "backstage", name: "Backstage", line: "Walks behind the curtain, Saturdays" },
  { id: "workshops", name: "Workshops", line: "Bring a sentence, leave with a scene" },
  { id: "contact", name: "Contact", line: "Box office from noon, 01632\u00a0960148" },
];
const LAST = stops.length - 1;
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

export function BlindMenu() {
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState(0);
  /* The name that is in the window, or on its way there. */
  const [shown, setShown] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const arm = useRef<SVGGElement>(null);
  const leaving = useRef(0);
  const resting = useRef(0);
  const grip = useRef<{ kind: "crank" | "cloth"; last: number; moved: number } | null>(null);
  const roll = useRef({ at: 0, speed: 0, goal: 0, stir: 0, time: 0, frame: 0, last: 0 });
  const cloth = useRef<Cloth | null>(null);

  const paint = useCallback(() => {
    const { at, speed, stir, time } = roll.current;
    if (strip.current) strip.current.style.transform = `translateY(${-at * 100}%)`;
    arm.current?.setAttribute("transform", `rotate(${(at * 360).toFixed(2)})`);
    cloth.current?.draw({ at, speed, stir, time });
  }, []);

  /* One spring moves the roll. It gathers speed, runs past, comes back, and then sleeps. */
  const wake = useCallback(() => {
    const r = roll.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(r, { at: r.goal, speed: 0, stir: 0 });
      paint();
      return;
    }
    if (r.frame) return;
    r.last = performance.now();
    const step = (now: number) => {
      const dt = clamp((now - r.last) / 1000, 0.001, 0.034);
      r.last = now;
      const held = grip.current !== null;
      const before = r.speed;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        const push = held
          ? (r.goal - r.at) * 420 - r.speed * 38
          : (r.goal - r.at) * 74 - r.speed * 10.4;
        /* The cloth is heavy: it cannot start faster than this. */
        r.speed = clamp(r.speed + clamp(push, -95, 95) * h, -11, 11);
        r.at += r.speed * h;
      }
      const jolt = Math.abs(r.speed - before) / dt;
      const want = clamp(Math.abs(r.speed) * 0.12 + jolt * 0.007, 0, 1);
      r.stir += (want - r.stir) * (1 - Math.exp(-dt * (want > r.stir ? 12 : 2.6)));
      r.time += dt * (0.35 + r.stir * 0.75);
      const quiet =
        !held && Math.abs(r.goal - r.at) < 0.0006 && Math.abs(r.speed) < 0.004 && r.stir < 0.006;
      if (quiet) Object.assign(r, { at: r.goal, speed: 0, stir: 0 });
      paint();
      r.frame = quiet || document.hidden ? 0 : requestAnimationFrame(step);
    };
    r.frame = requestAnimationFrame(step);
  }, [paint]);

  const rollTo = useCallback(
    (to: number) => {
      const k = clamp(to, 0, LAST);
      clearTimeout(resting.current);
      roll.current.goal = k;
      setShown(k);
      wake();
    },
    [wake],
  );

  /** Winds by hand: any amount, with a little give at both ends. */
  const wind = useCallback(
    (by: number) => {
      const r = roll.current;
      r.goal = clamp(r.goal + by, -0.22, LAST + 0.22);
      setShown(clamp(Math.round(r.goal), 0, LAST));
      wake();
    },
    [wake],
  );
  const settle = useCallback(() => rollTo(Math.round(roll.current.goal)), [rollTo]);

  /* The cloth is drawn over the plain text as soon as the fonts are there. */
  useEffect(() => {
    let gone = false;
    let made: Cloth | null = null;
    let sizes: ResizeObserver | undefined;
    const el = canvas.current;
    const begin = async () => {
      await document.fonts.ready;
      if (gone || !el || !strip.current) return;
      made = makeCloth(el, strip.current);
      if (!made) return;
      cloth.current = made;
      sizes = new ResizeObserver(() => {
        made?.resize();
        paint();
        el.dataset.ready = "true";
      });
      sizes.observe(el);
    };
    begin();
    const lost = () => {
      cloth.current = null;
      if (el) el.dataset.ready = "false";
    };
    el?.addEventListener("webglcontextlost", lost);
    const back = () => !document.hidden && wake();
    document.addEventListener("visibilitychange", back);
    return () => {
      gone = true;
      sizes?.disconnect();
      cloth.current = null;
      el?.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", back);
      cancelAnimationFrame(roll.current.frame);
      roll.current.frame = 0;
      clearTimeout(leaving.current);
      clearTimeout(resting.current);
    };
  }, [paint, wake]);

  /* The wheel winds too. At the ends of the roll it goes back to scrolling the page. */
  useEffect(() => {
    const el = glass.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const by = (event.deltaMode ? event.deltaY * 30 : event.deltaY) / 420;
      const { goal } = roll.current;
      if ((goal <= 0 && by < 0) || (goal >= LAST && by > 0)) return;
      event.preventDefault();
      wind(clamp(by, -0.5, 0.5));
      clearTimeout(resting.current);
      /* One notch is enough for the next name: it always goes on in the direction it was wound. */
      const on =
        by > 0 ? Math.ceil(roll.current.goal - 0.12) : Math.floor(roll.current.goal + 0.12);
      resting.current = window.setTimeout(() => rollTo(on), 170);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [wind, rollTo]);

  const show = () => {
    clearTimeout(leaving.current);
    setOpen(true);
    /* It comes down running and stops at the page you are on. */
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      roll.current.at = page > LAST / 2 ? page - 2.4 : page + 2.4;
    rollTo(page);
    requestAnimationFrame(() =>
      menu.current?.querySelectorAll<HTMLElement>("nav a")[page]?.focus({ preventScroll: true }),
    );
  };
  const hide = useCallback(() => {
    clearTimeout(leaving.current);
    setOpen(false);
    requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true }));
  }, []);

  /** The name rolls into the window first, then the menu goes up. */
  const visit = (event: MouseEvent, k: number) => {
    event.preventDefault();
    if (event.detail && grip.current) return;
    const far = Math.abs(roll.current.at - k);
    rollTo(k);
    setPage(k);
    clearTimeout(leaving.current);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    leaving.current = window.setTimeout(hide, still ? 250 : 480 + Math.min(far, 5) * 150);
  };

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      return hide();
    }
    const box = event.currentTarget;
    if (event.key === "Tab") {
      const all = [...box.querySelectorAll<HTMLElement>("a[href], button, [tabindex='0']")];
      const edge = event.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement !== edge) return;
      event.preventDefault();
      (event.shiftKey ? all[all.length - 1] : all[0]).focus();
      return;
    }
    const to = {
      ArrowDown: shown + 1,
      ArrowRight: shown + 1,
      ArrowUp: shown - 1,
      ArrowLeft: shown - 1,
      Home: 0,
      End: LAST,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const k = clamp(to, 0, LAST);
    rollTo(k);
    if ((event.target as Element).getAttribute("role") !== "slider")
      box.querySelectorAll<HTMLElement>("nav a")[k]?.focus();
  };

  /* ---------- winding by hand ---------- */
  const angleAt = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (
      Math.atan2(
        event.clientY - box.top - box.height / 2,
        event.clientX - box.left - box.width / 2,
      ) /
      (Math.PI * 2)
    );
  };
  const take = (kind: "crank" | "cloth") => (event: PointerEvent) => {
    if (event.button || (kind === "cloth" && event.pointerType !== "mouse")) return;
    grip.current = { kind, last: kind === "crank" ? angleAt(event) : event.clientY, moved: 0 };
    if (kind === "crank") event.currentTarget.setPointerCapture(event.pointerId);
    clearTimeout(resting.current);
  };
  const turn = (event: PointerEvent) => {
    const g = grip.current;
    if (!g) return;
    let by: number;
    if (g.kind === "crank") {
      const a = angleAt(event);
      by = a - g.last - Math.round(a - g.last);
      g.last = a;
    } else {
      by = (g.last - event.clientY) / event.currentTarget.clientHeight;
      g.last = event.clientY;
      if (g.moved > 0.02) event.currentTarget.setPointerCapture(event.pointerId);
    }
    g.moved += Math.abs(by);
    wind(by);
  };
  const letGo = () => {
    const g = grip.current;
    if (!g) return;
    grip.current = null;
    settle();
  };

  return (
    <div className={s.stage}>
      <div className={s.page} inert={open}>
        <header className={s.bar}>
          <span className={s.brand}>Pell Street Theatre</span>
          <button
            ref={toggle}
            type="button"
            className={s.toggle}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={show}
          >
            Menu
          </button>
        </header>
        <div className={s.here} key={stops[page].id}>
          <h1>{stops[page].name}</h1>
          <p>{stops[page].line}</p>
        </div>
      </div>

      <div
        ref={menu}
        className={s.menu}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-open={open}
        inert={!open}
        onKeyDown={keys}
      >
        <div className={s.bar}>
          <span className={s.brand}>Pell Street Theatre</span>
          <button type="button" className={s.toggle} onClick={hide}>
            Close
          </button>
        </div>

        <div ref={glass} className={s.machine}>
          <div
            className={s.window}
            onPointerDown={take("cloth")}
            onPointerMove={turn}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          >
            <div className={s.print} aria-hidden="true">
              <div ref={strip} className={s.strip}>
                {stops.map(({ id, name, line }, i) => (
                  <div key={id} style={{ "--i": i } as CSSProperties}>
                    <b>{name}</b>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
              <canvas ref={canvas} className={s.cloth} />
            </div>
          </div>
          <div
            role="slider"
            tabIndex={0}
            className={s.crank}
            aria-label="Wind the blind"
            aria-valuemin={1}
            aria-valuemax={stops.length}
            aria-valuenow={shown + 1}
            aria-valuetext={stops[shown].name}
            onPointerDown={take("crank")}
            onPointerMove={turn}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          >
            <svg viewBox="-100 -100 200 200" aria-hidden="true">
              <circle r="96" fill="var(--sec-deep)" />
              <circle r="95" fill="none" stroke="var(--sec-rim)" strokeWidth="2" />
              <g ref={arm}>
                <path
                  d="M-16 0A16 16 0 0 0 16 0L12 -60A12 12 0 0 0 -12 -60Z"
                  fill="var(--sec-muted)"
                />
                <circle r="7" fill="var(--sec-deep)" />
                <circle cy="-60" r="25" fill="var(--sec-accent)" />
              </g>
            </svg>
          </div>
        </div>

        <nav aria-label="Main" className={s.links}>
          <ul>
            {stops.map(({ id, name, line }, k) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  data-shown={shown === k}
                  aria-current={page === k ? "page" : undefined}
                  onPointerEnter={(event) => event.pointerType === "mouse" && rollTo(k)}
                  onFocus={() => rollTo(k)}
                  onClick={(event) => visit(event, k)}
                >
                  {name}
                  <span className={s.hidden}>. {line}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className={s.foot}>12 Pell Street, doors from half past six</p>
      </div>
    </div>
  );
}
