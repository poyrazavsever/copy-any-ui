"use client";

import { ArrowRight, ArrowUp } from "lucide-react";
import {
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./footer-sun.module.css";
import { createSky, type Hour, type RGB } from "./sky";

const START = 0.55; // the hour when the footer comes into view
const GONE = 0.86; // the sun is under the water
const NIGHT = 0.89; // the headline follows it, and the night says good night
const REST = 14; // seconds the water keeps moving after the last touch
const KEY = "plover-line-star";

const HOURS = [
  { at: 0, name: "--hour-noon" },
  { at: 0.3, name: "--hour-afternoon" },
  { at: 0.55, name: "--hour-gold" },
  { at: 0.8, name: "--hour-dusk" },
  { at: 1, name: "--hour-night" },
];

const links = ["Crossings", "Harbours", "Timetable", "Cabins", "Journal", "Contact"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function parse(list: string): Hour {
  return (list.match(/#[0-9a-f]{6}/gi) ?? []).map((c) =>
    [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16) / 255),
  ) as Hour;
}

function mixed(hours: { at: number; colours: Hour }[], late: number): Hour {
  let i = 0;
  while (i < hours.length - 2 && late > hours[i + 1].at) i++;
  const [a, b] = [hours[i], hours[i + 1]];
  const t = clamp((late - a.at) / (b.at - a.at));
  return a.colours.map((c, k) => c.map((v, j) => v + (b.colours[k][j] - v) * t) as RGB) as Hour;
}

/** Height of the sun's centre above the horizon, in radii, and back again. */
const heightAt = (late: number) =>
  late < START
    ? 0.3 + ((START - late) / START) * 0.85
    : 0.3 - ((late - START) / (GONE - START)) * 1.34;
const lateAt = (height: number) =>
  height > 0.3
    ? START - ((height - 0.3) / 0.85) * START
    : START + ((0.3 - height) / 1.34) * (GONE - START);

export function Shore() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const land = useRef<HTMLDivElement>(null);
  const pull = useRef<{ by: (late: number) => void; to: (px: number) => void } | null>(null);
  const drag = useRef<number | null>(null);
  const [late, setLate] = useState(START);
  const [cm, setCm] = useState<number | null>(null);
  const [mine, setMine] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [sent, setSent] = useState(false);
  const night = late >= NIGHT;

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) setMine(true);
    } catch {}
  }, []);

  useEffect(() => {
    const [box, cv, handle, head, ground] = [
      root.current,
      canvas.current,
      grip.current,
      words.current,
      land.current,
    ];
    if (!box || !cv || !handle || !head || !ground) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = getComputedStyle(box);
    const hours = HOURS.map((k) => ({ at: k.at, colours: parse(style.getPropertyValue(k.name)) }));
    let sky: ReturnType<typeof createSky> = null;
    try {
      sky = createSky(cv);
    } catch (e) {
      console.warn("The sky needs WebGL:", e);
    }

    let [w, h] = [1, 1];
    let shore = 1; // where the land starts on screen: it rises as the page scrolls
    let [from, till] = [1, 0]; // ... at the start and at the end
    let page = 0; // 0 when the footer arrives, 1 at the very end
    let offset = 0; // how far the sun was pulled away from where the page puts it
    let now = START;
    let speed = 0;
    let time = 0;
    let awake = REST;
    let raf = 0;
    let last = 0;
    let seen = true;
    let shown = "";
    const hand: [number, number, number] = [0, 0, 0];
    let handTo = 0;

    const radius = () => Math.min(w * (w < 900 ? 0.42 : 0.22), h * 0.35);
    // The horizon stays ahead of the rising shore; the band of water between them narrows.
    const horizon = () => {
      const risen = clamp((from - shore) / Math.max(1, from - till));
      return shore - h * (0.175 - 0.085 * risen);
    };
    const byPage = () => START + (1 - START) * page;
    const goal = () => clamp(byPage() + offset);

    const read = () => {
      const r = box.getBoundingClientRect();
      const before = page;
      page = clamp(-r.top / Math.max(1, r.height - h));
      shore =
        ground.getBoundingClientRect().top - r.top + Math.min(0, r.top) - Math.min(0, r.bottom - h);
      offset *= 1 - clamp(Math.abs(page - before) * 2.2);
      const doc = document.documentElement;
      const more = Math.max(0, doc.scrollHeight - window.innerHeight - window.scrollY);
      setCm(more < 6 ? 0 : Math.max(1, Math.round((more / 96) * 2.54)));
    };

    const draw = () => {
      const colours = mixed(hours, now);
      const [r, y, x] = [radius(), horizon(), w * 0.655];
      const sunY = y - heightAt(now) * r;
      sky?.draw({
        w,
        h,
        sunX: x,
        sunY,
        radius: r,
        horizon: y,
        even: y - head.offsetHeight,
        hour: colours,
        late: now,
        time,
        hand,
      });
      head.style.transform = `translateY(${y}px)`;
      // Once the sun is under, the place where it went stays within reach.
      const top = Math.max(0, Math.min(sunY - r, y - r * 0.7));
      handle.style.transform = `translate(${x - r}px, ${top}px)`;
      handle.style.width = `${Math.min(r * 2, w - x + r)}px`;
      handle.style.height = `${Math.max(48, Math.min(sunY + r, y + 28) - top)}px`;
      const css = `rgb(${colours[3].map((v) => Math.round(v * 255)).join()})`;
      if (css !== shown) {
        shown = css;
        box.style.setProperty("--land-now", css);
      }
      setLate(Math.round(now * 1000) / 1000);
    };

    const frame = (t: number) => {
      raf = 0;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const to = goal();
      for (let i = 0; i < 4; i++) {
        speed += ((to - now) * 130 - speed * 21) * (dt / 4);
        now += speed * (dt / 4);
      }
      const still = Math.abs(to - now) < 0.0004 && Math.abs(speed) < 0.001;
      if (still) {
        now = to;
        speed = 0;
      }
      hand[2] += (handTo - hand[2]) * Math.min(1, dt * 5);
      awake -= dt;
      // The water comes to rest slowly, it is not cut off.
      time += dt * clamp(awake / 3);
      draw();
      if (seen && (!still || awake > 0)) raf = requestAnimationFrame(frame);
    };
    const wake = (seconds = REST) => {
      awake = Math.max(awake, seconds);
      if (calm) {
        now = goal();
        draw();
      } else if (!raf && seen) {
        last = performance.now() - 16;
        raf = requestAnimationFrame(frame);
      }
    };

    const measure = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      sky?.size(w, h, Math.min(devicePixelRatio || 1, w > 1800 ? 1.25 : 2));
      from = h * 0.74;
      till = Math.min(h * 0.44, h - ground.offsetHeight);
      read();
      now = goal();
      draw();
      wake();
    };
    const scrolled = () => {
      read();
      wake();
    };
    const moved = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = cv.getBoundingClientRect();
      hand[0] = e.clientX - r.left;
      hand[1] = e.clientY - r.top;
      handTo = 1;
      wake(6);
    };
    const gone = () => {
      handTo = 0;
    };
    pull.current = {
      by(d) {
        offset = clamp(goal() + d) - byPage();
        wake();
      },
      to(px) {
        offset = clamp(lateAt(heightAt(goal()) - px / radius())) - byPage();
        wake();
      },
    };
    measure();
    document.fonts?.ready.then(() => seen && measure());
    const ro = new ResizeObserver(measure);
    ro.observe(cv);
    ro.observe(ground);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    io.observe(box);
    window.addEventListener("scroll", scrolled, { passive: true });
    box.addEventListener("pointermove", moved);
    box.addEventListener("pointerleave", gone);
    return () => {
      seen = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", scrolled);
      box.removeEventListener("pointermove", moved);
      box.removeEventListener("pointerleave", gone);
      pull.current = null;
    };
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = e.clientY;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current === null) return;
    pull.current?.to(e.clientY - drag.current);
    drag.current = e.clientY;
  };
  const up = () => {
    drag.current = null;
  };
  const keys = (e: KeyboardEvent) => {
    const by: Record<string, number> = {
      ArrowUp: -0.05,
      ArrowRight: -0.05,
      ArrowDown: 0.05,
      ArrowLeft: 0.05,
      Home: 1,
      End: -1,
    };
    if (!(e.key in by)) return;
    e.preventDefault();
    pull.current?.by(by[e.key]);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    setFresh(!mine);
    setMine(true);
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
  };

  return (
    <div ref={root} className={s.shore}>
      <div className={s.view}>
        <div aria-hidden="true">
          <canvas ref={canvas} className={s.sky} />
        </div>
        {mine && (
          <svg
            viewBox="-20 -20 40 40"
            className={s.star}
            data-fresh={fresh || undefined}
            role="img"
            aria-label="Your star"
          >
            <path d="M0-19C.9-3.4 3.4-.9 19 0 3.4.9.9 3.4 0 19-.9 3.4-3.4.9-19 0-3.4-.9-.9-3.4 0-19Z" />
          </svg>
        )}
        <div ref={words} className={s.words} data-night={night || undefined}>
          <h1 className={s.day}>
            <span>
              The last boat <br />
              can wait.
            </span>
          </h1>
          <p className={s.night} aria-hidden={!night}>
            <span>Good night.</span>
          </p>
        </div>
        <div
          ref={grip}
          role="slider"
          tabIndex={0}
          aria-label="Height of the sun"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((1 - late) * 100)}
          aria-valuetext={
            late < 0.3 ? "High in the sky" : late < GONE ? "Low over the water" : "Under the water"
          }
          className={s.grip}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={keys}
        />
      </div>

      <div ref={land} className={s.land}>
        <svg className={s.edge} viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 14C150 2 330 6 520 26S910 58 1130 46s240-20 310-24V60H0Z" />
        </svg>
        <div className={s.letter}>
          <p>One letter a month: a slow crossing, and the hour the sun goes down there.</p>
          <form onSubmit={submit}>
            {sent ? (
              <p role="status">Thank you. That new star is yours.</p>
            ) : (
              <>
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="Your email"
                  aria-label="Email address"
                />
                <button type="submit">
                  Send it
                  <ArrowRight aria-hidden="true" />
                </button>
              </>
            )}
          </form>
          <p className={s.left}>
            {cm === null
              ? "A little page left"
              : cm === 0
                ? "That was the whole page"
                : `${cm} cm of page left`}
          </p>
        </div>
        <nav aria-label="Footer" className={s.links}>
          <a href="#top" className={s.brand}>
            Plover Line
          </a>
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>
        <div className={s.bar}>
          <p>Slow boats out of Marrow Quay</p>
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <button
            type="button"
            onClick={() => {
              const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
            }}
          >
            Back to daylight
            <ArrowUp aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={s.hold} />
    </div>
  );
}
