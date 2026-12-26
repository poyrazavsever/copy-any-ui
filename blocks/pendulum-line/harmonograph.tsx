"use client";

import { Download, Volume2, VolumeX } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  firstLaunch,
  inkWidth,
  intervals,
  type Launch,
  type Place,
  type Pull,
  paths,
  place,
  shortLength,
  topSpeed,
} from "./figure";
import s from "./pendulum-line.module.css";
import { hush, play } from "./sound";

/** Seconds one slow swing takes at full reach. Small swings run quicker, so the pen keeps its pace. */
const beat = 0.7;
const grain = 1 / 240;
const depth = 0.34;

type Part = "a" | "b" | "pen";
type Kept = { id: number; launch: Launch; until: number; src: string };

const reach = { a: 0.64, b: 0.5, pen: 0.97 };

function clamp(x: number, y: number, max: number): [number, number] {
  const d = Math.hypot(x, y);
  return d > max ? [(x / d) * max, (y / d) * max] : [x, y];
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Everything that moves lives outside React and writes straight to the page. */
function machine(host: HTMLElement, onRest: (resting: boolean) => void) {
  const pick = <T extends Element>(name: string) =>
    host.querySelector(`[data-part="${name}"]`) as T;
  const box = pick<HTMLElement>("box");
  const still = pick<HTMLElement>("still");
  const penEl = pick<HTMLElement>("pen");
  const hang = { a: pick<HTMLElement>("a"), b: pick<HTMLElement>("b") };
  const sheets = [pick<HTMLCanvasElement>("sheet0"), pick<HTMLCanvasElement>("sheet1")];

  let front = 0;
  let ctx = sheets[0].getContext("2d");
  let size = 0;
  let launch: Launch = firstLaunch;
  let t = intervals[launch.interval].swings;
  let inked = 0;
  let top = topSpeed(launch);
  let running = false;
  let seen = true;
  let frame = 0;
  let before = 0;
  let ratio = shortLength(intervals[launch.interval]);
  let held: Part | undefined;
  let used = false;
  const at: Place = place(launch, t);
  const goal = { x: 0, y: 0 };

  function hangTo(el: HTMLElement, x: number, y: number, share: number) {
    const length = el.offsetHeight;
    const k = length ? Number.parseFloat(getComputedStyle(el).getPropertyValue("--throw")) : 0;
    const dx = x * k;
    const dy = y * k * depth;
    const drop = length * share + dy;
    el.style.setProperty("--x", dx.toFixed(2));
    el.style.setProperty("--y", dy.toFixed(2));
    el.style.setProperty("--share", share.toFixed(4));
    el.style.setProperty("--turn", `${Math.atan2(-dx, drop).toFixed(5)}rad`);
    el.style.setProperty("--long", (length ? Math.hypot(dx, drop) / length : 1).toFixed(5));
    el.style.setProperty("--near", (1 + y * 0.18).toFixed(4));
  }

  function show() {
    hangTo(hang.a, at.ax, at.ay, 1);
    hangTo(hang.b, at.bx, at.by, ratio);
    penEl.style.transform = `translate(${((at.x * size) / 2).toFixed(2)}px, ${((at.y * size) / 2).toFixed(2)}px)`;
  }

  /** Ink from where the line stops up to `to`. */
  function ink(to: number) {
    if (!ctx || !size) return;
    const half = size / 2;
    let from = place(launch, inked);
    while (inked < to) {
      const next = Math.min(to, inked + grain);
      const now = place(launch, next);
      const step = next - inked;
      if (step <= 0) break;
      const speed = Math.hypot(now.x - from.x, now.y - from.y) / step / top;
      ctx.lineWidth = Math.max(0.55, (inkWidth(speed) * size) / 1000);
      ctx.beginPath();
      ctx.moveTo(half + from.x * half, half + from.y * half);
      ctx.lineTo(half + now.x * half, half + now.y * half);
      ctx.stroke();
      from = now;
      inked = next;
    }
  }

  function prepare(sheet: HTMLCanvasElement) {
    const sharp = Math.min(2, devicePixelRatio || 1);
    sheet.width = Math.round(size * sharp);
    sheet.height = sheet.width;
    const c = sheet.getContext("2d");
    if (!c) return;
    c.scale(sheet.width / size, sheet.width / size);
    c.lineCap = "round";
    c.strokeStyle = getComputedStyle(host).getPropertyValue("--hero-fg");
    return c;
  }

  /** A clean sheet slides in front, the old drawing fades behind it. */
  function turnSheet() {
    sheets[front].style.opacity = "0";
    front = 1 - front;
    ctx = prepare(sheets[front]) ?? null;
    sheets[front].style.opacity = "1";
    inked = 0;
  }

  function resize() {
    const now = box.clientWidth;
    if (!now || now === size) return;
    size = now;
    const to = inked;
    ctx = prepare(sheets[front]) ?? null;
    inked = 0;
    ink(to);
    show();
  }

  function rest() {
    running = false;
    still.style.opacity = "0";
    onRest(true);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
    before = now;
    const target = shortLength(intervals[launch.interval]);
    const moving = Math.abs(target - ratio) > 0.0005;
    ratio = moving ? ratio + (target - ratio) * (1 - Math.exp(-dt * 7)) : target;
    let again = moving;

    if (held) {
      // The hand pulls a weight: it follows a little late.
      const k = 1 - Math.exp(-dt * 16);
      const pull = (key: "a" | "b", x: number, y: number) => {
        const nx = at[`${key}x`] + (x - at[`${key}x`]) * k;
        const ny = at[`${key}y`] + (y - at[`${key}y`]) * k;
        at[`${key}x`] = nx;
        at[`${key}y`] = ny;
      };
      if (held === "pen") {
        pull("a", goal.x * 0.64, goal.y * 0.64);
        pull("b", goal.x * 0.36, goal.y * 0.36);
      } else {
        pull(held, goal.x, goal.y);
        pull(held === "a" ? "b" : "a", 0, 0);
      }
      at.x = at.ax + at.bx;
      at.y = at.ay + at.by;
      again = true;
    } else if (running) {
      const end = intervals[launch.interval].swings;
      const left = 1 - t / end;
      t = Math.min(end, t + (dt / beat) * Math.min(2.9, 1 / Math.max(0.2, left)));
      ink(t);
      Object.assign(at, place(launch, t));
      if (t >= end) rest();
      else again = true;
    }
    show();
    if (again && seen) frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (frame || !seen) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function start(next: Launch, keepStill = false) {
    launch = next;
    top = topSpeed(next);
    turnSheet();
    still.style.opacity = keepStill ? "0.26" : "0";
    if (calm()) {
      complete();
      return;
    }
    t = 0;
    running = true;
    onRest(false);
    wake();
  }

  function complete(until = 1) {
    t = intervals[launch.interval].swings * until;
    ink(t);
    Object.assign(at, place(launch, intervals[launch.interval].swings));
    ratio = shortLength(intervals[launch.interval]);
    show();
    rest();
  }

  const watch = new ResizeObserver(resize);
  watch.observe(box);
  const eye = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  eye.observe(box);
  resize();

  // The server's still is the first launch, finished. Then the pen goes over it for real.
  const intro = setTimeout(() => {
    if (!used && !calm()) start(firstLaunch, true);
  }, 900);

  return {
    grab(part: Part) {
      used = true;
      held = part;
      goal.x = part === "pen" ? at.x : at[`${part}x`];
      goal.y = part === "pen" ? at.y : at[`${part}y`];
      sheets[front].style.opacity = "0.3";
      still.style.opacity = t > 0 && inked === 0 ? "0.3" : "0";
      wake();
    },
    pull(x: number, y: number) {
      if (!held) return;
      [goal.x, goal.y] = clamp(x, y, reach[held]);
      if (calm()) wake();
    },
    /** `turn` is the sideways flick at release, -1 to 1. */
    letGo(turn: number) {
      if (!held) return;
      const part = held;
      held = undefined;
      const round = Math.abs(turn) < 0.12 ? 0.92 : Math.sign(turn) * Math.max(0.3, Math.abs(turn));
      const v = launch.interval;
      if (Math.hypot(goal.x, goal.y) < 0.09) {
        // Not a real pull: put everything back as it was.
        sheets[front].style.opacity = "1";
        if (inked === 0) still.style.opacity = "1";
        if (!running) Object.assign(at, place(launch, intervals[v].swings));
        wake();
        return;
      }
      const other = (p: Pull, sign: number, big: number): Pull => {
        const d = Math.hypot(p.x, p.y) || 1;
        const m = Math.max(big, Math.min(0.97 - Math.hypot(goal.x, goal.y), d));
        const g = Math.hypot(goal.x, goal.y);
        // The second weight starts in line with the pulled one, so the first stroke is a clean one.
        return { x: (goal.x / g) * m, y: (goal.y / g) * m, round: sign };
      };
      let a: Pull = { ...goal, round };
      let b: Pull = { ...goal, round: -round };
      if (part === "pen") {
        a = { x: goal.x * 0.64, y: goal.y * 0.64, round };
        b = { x: goal.x * 0.36, y: goal.y * 0.36, round: -round * 0.96 };
      } else if (part === "a") b = other(launch.b, -round * 0.96, 0.28);
      else a = other(launch.a, round * 0.96, 0.4);
      start({ interval: v, a, b });
      return intervals[v];
    },
    change(interval: number) {
      used = true;
      start({ ...launch, interval });
    },
    recall(k: Kept) {
      used = true;
      held = undefined;
      launch = k.launch;
      top = topSpeed(launch);
      turnSheet();
      complete(k.until);
    },
    now: () => ({ launch, until: t / intervals[launch.interval].swings }),
    frame() {
      const r = box.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, half: r.width / 2 };
    },
    throwOf: (part: "a" | "b") =>
      Number.parseFloat(getComputedStyle(hang[part]).getPropertyValue("--throw")),
    /** A thumbnail of the drawing up to now. */
    snap(until: number) {
      const c = document.createElement("canvas");
      c.width = 168;
      c.height = 168;
      const g = c.getContext("2d");
      if (!g) return "";
      g.strokeStyle = getComputedStyle(host).getPropertyValue("--hero-fg");
      g.scale(c.width / 4000, c.width / 4000);
      for (const p of paths(launch, until)) {
        g.lineWidth = Math.max(22, p.width * 2.4);
        g.stroke(new Path2D(p.d));
      }
      return c.toDataURL("image/png");
    },
    stop() {
      clearTimeout(intro);
      cancelAnimationFrame(frame);
      watch.disconnect();
      eye.disconnect();
      hush();
    },
  };
}

/** The poster: the line, the interval, the workshop. */
function poster(launch: Launch, until: number, ink: string, paper: string) {
  const v = intervals[launch.interval];
  const line = paths(launch, until, 120)
    .map((p) => `<path d="${p.d}" stroke-width="${p.width.toFixed(1)}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5000 6600" width="500" height="660"><rect width="5000" height="6600" fill="${paper}"/><g transform="translate(500 480)" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${line}</g><g fill="${ink}" font-family="Helvetica Neue, Arial, sans-serif" font-weight="300"><text x="360" y="6160" font-size="640" letter-spacing="-20">${v.name}</text><text x="4640" y="6160" font-size="190" text-anchor="end">${v.high}:${v.low}, Tarn Strings</text></g></svg>`;
}

export function Harmonograph({ still }: { still: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const works = useRef<ReturnType<typeof machine>>(null);
  const [interval, setInterval] = useState(firstLaunch.interval);
  const [sound, setSound] = useState(false);
  const [kept, setKept] = useState<Kept[]>([]);
  const [said, setSaid] = useState("");
  const [resting, setResting] = useState(true);
  const hand = useRef({ id: -1, x: 0, y: 0, vx: 0, vy: 0, at: 0 });
  const keys = useRef<{ part: Part; x: number; y: number } | null>(null);
  const count = useRef(0);

  useEffect(() => {
    if (!host.current) return;
    const m = machine(host.current, setResting);
    works.current = m;
    return () => m.stop();
  }, []);

  function locate(part: Part, e: PointerEvent): [number, number] {
    const m = works.current;
    if (!m) return [0, 0];
    if (part === "pen") {
      const f = m.frame();
      return [(e.clientX - f.x) / f.half, (e.clientY - f.y) / f.half];
    }
    const k = m.throwOf(part);
    const h = hand.current;
    return [(e.clientX - h.x) / k, (e.clientY - h.y) / (k * depth)];
  }

  function down(part: Part, e: PointerEvent<HTMLElement>) {
    if (e.button || hand.current.id !== -1) return;
    if (part === "pen" && e.pointerType === "touch" && e.target === e.currentTarget) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const h = hand.current;
    h.id = e.pointerId;
    if (part !== "pen") {
      // The weight's own resting place, so it stays under the finger.
      const el = e.currentTarget.parentElement as HTMLElement;
      const r = el.getBoundingClientRect();
      const share = Number.parseFloat(el.style.getPropertyValue("--share") || "1");
      h.x = r.left + r.width / 2;
      h.y = r.top + el.offsetHeight * share;
    }
    h.vx = 0;
    h.vy = 0;
    h.at = e.timeStamp;
    keys.current = null;
    works.current?.grab(part);
    const [x, y] = locate(part, e);
    works.current?.pull(x, y);
    last.current = [x, y];
  }
  const last = useRef<[number, number]>([0, 0]);

  function move(part: Part, e: PointerEvent) {
    const h = hand.current;
    if (h.id !== e.pointerId) return;
    const [x, y] = locate(part, e);
    const dt = Math.max(1, e.timeStamp - h.at) / 1000;
    h.vx += ((x - last.current[0]) / dt - h.vx) * 0.4;
    h.vy += ((y - last.current[1]) / dt - h.vy) * 0.4;
    h.at = e.timeStamp;
    last.current = [x, y];
    works.current?.pull(x, y);
  }

  function release(turn: number) {
    const v = works.current?.letGo(turn);
    if (v && sound) play(v.high / v.low);
  }

  function up(e: PointerEvent) {
    const h = hand.current;
    if (h.id !== e.pointerId) return;
    h.id = -1;
    const [x, y] = last.current;
    const d = Math.hypot(x, y) || 1;
    const quiet = e.timeStamp - h.at > 90 ? 0 : 1;
    release(Math.max(-1, Math.min(1, ((x * h.vy - y * h.vx) / d / 3) * quiet)));
  }

  const drag = (part: Part) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => down(part, e),
    onPointerMove: (e: PointerEvent) => move(part, e),
    onPointerUp: up,
    onPointerCancel: up,
  });

  const arrows: Record<string, [number, number]> = {
    ArrowLeft: [-0.12, 0],
    ArrowRight: [0.12, 0],
    ArrowUp: [0, -0.12],
    ArrowDown: [0, 0.12],
  };

  const pullKeys = (part: Part) => ({
    onKeyDown: (e: KeyboardEvent) => {
      const by = arrows[e.key];
      if (by) {
        e.preventDefault();
        if (keys.current?.part !== part) {
          keys.current = { part, x: 0, y: 0 };
          works.current?.grab(part);
        }
        const k = keys.current;
        [k.x, k.y] = clamp(k.x + by[0], k.y + by[1], reach[part]);
        works.current?.pull(k.x, k.y);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!keys.current) {
          works.current?.grab(part);
          works.current?.pull(reach[part] * 0.9, reach[part] * -0.3);
        }
        keys.current = null;
        release(0);
      }
    },
    onBlur: () => {
      if (!keys.current) return;
      keys.current = null;
      release(0);
    },
  });

  function choose(i: number) {
    setInterval(i);
    works.current?.change(i);
    if (sound) play(intervals[i].high / intervals[i].low);
  }

  function keep() {
    const m = works.current;
    if (!m || !host.current) return;
    const { launch, until } = m.now();
    if (until < 0.01) return;
    count.current += 1;
    const id = count.current;
    const look = getComputedStyle(host.current);
    const svg = poster(
      launch,
      until,
      look.getPropertyValue("--hero-fg"),
      look.getPropertyValue("--hero-bg"),
    );
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    const file = `tarn-strings-${intervals[launch.interval].id}-${id}.svg`;
    a.href = url;
    a.download = file;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setKept((k) => [...k, { id, launch, until, src: m.snap(until) }].slice(-4));
    setSaid(`Saved ${file}`);
  }

  function recall(k: Kept) {
    setInterval(k.launch.interval);
    works.current?.recall(k);
  }

  function toggleSound() {
    const on = !sound;
    setSound(on);
    if (on) play(intervals[interval].high / intervals[interval].low);
    else hush();
  }

  const short = { "--share": shortLength(intervals[firstLaunch.interval]) } as CSSProperties;

  return (
    <div className={s.works} ref={host}>
      <div className={s.box} data-part="box" {...drag("pen")}>
        <div className={s.stillBox} data-part="still">
          {still}
        </div>
        <div aria-hidden="true">
          <canvas data-part="sheet0" />
          <canvas data-part="sheet1" />
        </div>
        <button
          type="button"
          className={s.pen}
          data-part="pen"
          aria-label="Pen. Pull with the arrow keys, let go with Enter"
          {...pullKeys("pen")}
        >
          <span />
        </button>
      </div>

      <div className={`${s.hang} ${s.hangB}`} data-part="b" style={short}>
        <i />
        <button
          type="button"
          aria-label="Short pendulum. Pull with the arrow keys, let go with Enter"
          {...drag("b")}
          {...pullKeys("b")}
        >
          <span />
        </button>
      </div>
      <div className={`${s.hang} ${s.hangA}`} data-part="a">
        <i />
        <button
          type="button"
          aria-label="Long pendulum. Pull with the arrow keys, let go with Enter"
          {...drag("a")}
          {...pullKeys("a")}
        >
          <span />
        </button>
      </div>
      <p className={s.hint}>
        Pull a weight <br />
        and let go
      </p>

      <div className={s.controls}>
        <fieldset className={s.intervals}>
          <legend>Interval between the two pendulums</legend>
          {intervals.map((v, i) => (
            <label key={v.id}>
              <input
                type="radio"
                name="interval"
                checked={interval === i}
                onChange={() => choose(i)}
              />
              <span>
                {v.name}
                <small>
                  {v.high}:{v.low}
                </small>
              </span>
            </label>
          ))}
        </fieldset>
        <div className={s.keep}>
          <button type="button" className={s.quiet} aria-pressed={sound} onClick={toggleSound}>
            {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            Sound
          </button>
          <button type="button" className={s.quiet} onClick={keep} data-resting={resting}>
            <Download aria-hidden="true" />
            Keep this one
          </button>
          {kept.length > 0 && (
            <ul aria-label="Kept drawings">
              {kept.map((k) => (
                <li key={k.id}>
                  <button type="button" onClick={() => recall(k)}>
                    {/* biome-ignore lint/performance/noImgElement: a small picture made in the page */}
                    <img
                      src={k.src}
                      width={56}
                      height={56}
                      alt={`Show ${intervals[k.launch.interval].name.toLowerCase()}, drawing ${k.id}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className={s.said} aria-live="polite">
          {said}
        </p>
      </div>
    </div>
  );
}
