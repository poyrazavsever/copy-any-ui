"use client";

import { Check, Pause, Play, X } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import s from "./dash-focus.module.css";
import { type Block, clamp, long, names, span } from "./plan";
import { calm, fit, Water } from "./water";

const speeds = [
  { rate: 1, name: "Real time" },
  { rate: 60, name: "1 min a second" },
  { rate: 600, name: "10 min a second" },
];
/** Share of the sheet that a full block fills; above it the liquid has room to move. */
const BRIM = 0.86;
const OPEN = { duration: 720, easing: "cubic-bezier(0.3, 0, 0.1, 1)", fill: "both" } as const;

const digits = (minutes: number) => {
  const all = Math.ceil(minutes * 60 - 0.001);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(all / 3600)}:${two(Math.floor(all / 60) % 60)}:${two(all % 60)}`;
};

/** One block, opened over the whole week. What is left of it is liquid, and it runs out. */
export function Timer({
  block,
  onMinute,
  onClose,
}: {
  block: Block;
  onMinute: (worked: number) => void;
  onClose: (worked: number, done: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const figure = useRef<HTMLParagraphElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const [running, setRunning] = useState(true);
  const [rate, setRate] = useState(60);
  const [told, setTold] = useState("");
  const state = useRef({ running: true, rate: 60, worked: block.worked, leaving: false });
  const calls = useRef({ onMinute, onClose });
  calls.current = { onMinute, onClose };
  const wake = useRef(() => {});
  const { id, len, kind } = block;

  /** The outline of the block in the week, as a hole in this layer. */
  const hole = useCallback(() => {
    const [mine, home] = [box.current, document.getElementById(`focus-${id}`)];
    if (!mine || !home) return "inset(50% round 16px)";
    const [a, b] = [mine.getBoundingClientRect(), home.getBoundingClientRect()];
    return `inset(${b.top - a.top}px ${a.right - b.right}px ${a.bottom - b.bottom}px ${b.left - a.left}px round 16px)`;
  }, [id]);

  const leave = useCallback(
    (done: boolean) => {
      const now = state.current;
      const el = box.current;
      if (now.leaving || !el) return;
      now.leaving = true;
      wake.current();
      const worked = done ? now.worked : Math.floor(now.worked);
      const out = () => calls.current.onClose(worked, done);
      if (calm()) return out();
      const from = getComputedStyle(el).clipPath;
      el.dataset.leaving = "";
      for (const a of el.getAnimations()) a.cancel();
      const way = [{ clipPath: from === "none" ? "inset(0px round 24px)" : from }];
      el.animate([...way, { clipPath: hole() }], { ...OPEN, duration: 620 }).finished.then(
        out,
        () => {},
      );
    },
    [hole],
  );

  useEffect(() => {
    const [el, paper, text] = [box.current, canvas.current, figure.current];
    if (!el || !paper || !text) return;
    const still = calm();
    const now = state.current;
    const css = getComputedStyle(el);
    const [front, behind] = ["--solid", "--deep"].map((n) => css.getPropertyValue(n));
    const water = new Water();
    const last = { frame: 0, clock: performance.now(), minute: Math.floor(now.worked), text: "" };
    const opened = performance.now() + (still ? 0 : 760);
    const signs = [...text.querySelectorAll("span")];
    let [frame, phase, swell] = [0, 0, 0];
    let ended = 0;

    const share = () => (1 - now.worked / len) * BRIM;
    const show = () => {
      const pen = fit(paper);
      if (!pen) return;
      const { c, w, h } = pen;
      c.fillStyle = behind;
      water.trace(c, w, h, swell * 1.5, 2.2 - phase * 0.7);
      c.fill();
      c.fillStyle = front;
      c.save();
      c.translate(0, swell * 0.7);
      water.trace(c, w, h, swell, phase);
      c.fill();
      c.restore();
    };
    const write = () => {
      const next = digits(Math.max(0, len - now.worked));
      if (next === last.text) return;
      last.text = next;
      for (let i = 0; i < signs.length; i++) signs[i].textContent = next[i];
    };
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - (last.frame || t - 16)) / 1000);
      last.frame = t;
      // The clock follows the wall, not the frames, so a hidden tab does not lose time.
      const passed = Math.max(0, t - Math.max(last.clock, opened));
      last.clock = t;
      if (now.running && !now.leaving && now.worked < len) {
        const before = Math.floor(now.worked / 30);
        now.worked = Math.min(len, now.worked + (passed / 60000) * now.rate);
        if (Math.floor(now.worked / 30) !== before && !still) water.poke(0.88, 9, 7);
        const minute = Math.floor(now.worked);
        if (minute !== last.minute) {
          last.minute = minute;
          calls.current.onMinute(minute);
        }
        if (now.worked >= len) {
          ended = t;
          setTold(`${block.name} is done`);
        }
      }
      const moving = now.running && !now.leaving;
      swell += ((moving ? 5 : 0) - swell) * (1 - Math.exp(-dt * 2));
      phase += dt * 1.5;
      water.goal = now.leaving ? 0 : share();
      const busy = water.step(dt, now.leaving ? 6 : t < opened + 900 ? 4.2 : 12);
      if (still) {
        water.rest();
        swell = 0;
      }
      show();
      write();
      if (ended && t - ended > 750) {
        ended = 0;
        leave(true);
      }
      const go = (moving && now.worked < len) || busy || ended || swell > 0.05;
      frame = go && !document.hidden ? requestAnimationFrame(step) : 0;
      if (!frame) last.frame = 0;
    };
    wake.current = () => {
      if (frame || document.hidden) return;
      if (!now.running) last.clock = performance.now();
      frame = requestAnimationFrame(step);
    };
    const stir = (e: PointerEvent) => {
      const r = paper.getBoundingClientRect();
      const y = (e.clientY - r.top) / r.height;
      if (still || Math.abs(1 - y - water.level) > 0.16) return;
      const force = e.movementY * 0.9 + Math.abs(e.movementX) * 0.12;
      water.poke((e.clientX - r.left) / r.width, clamp(force, -9, 9));
      wake.current();
    };
    if (!still) {
      el.animate([{ clipPath: hole() }, { clipPath: "inset(0px round 24px)" }], OPEN);
      water.poke(0.2, 26, 14);
    }
    wake.current();
    main.current?.focus({ preventScroll: true });
    const size = new ResizeObserver(() => !frame && show());
    size.observe(paper);
    const back = () => wake.current();
    el.addEventListener("pointermove", stir);
    document.addEventListener("visibilitychange", back);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      el.removeEventListener("pointermove", stir);
      document.removeEventListener("visibilitychange", back);
    };
  }, [len, hole, leave, block.name]);

  const set = (part: { running?: boolean; rate?: number }) => {
    // Bring the clock up to date before its pace changes.
    wake.current();
    Object.assign(state.current, part);
    if (part.running !== undefined) setRunning(part.running);
    if (part.rate) setRate(part.rate);
    wake.current();
  };
  const marks = [];
  for (let m = 30; m < len; m += 30) marks.push(m);

  return (
    <div
      ref={box}
      className={s.timer}
      data-kind={kind}
      role="dialog"
      aria-label={`${block.name}, timer`}
      onKeyDown={(e) => {
        if (e.key === "Escape") leave(false);
      }}
    >
      <canvas ref={canvas} />
      <ol className={s.marks} aria-hidden="true">
        {marks.map((m) => (
          <li
            key={m}
            data-hour={m % 60 ? undefined : ""}
            style={{ "--up": (m / len) * BRIM } as CSSProperties}
          >
            {long(m)}
          </li>
        ))}
      </ol>
      <header>
        <div>
          <h2>{block.name}</h2>
          <p>
            {names[kind]}, {span(block)}
          </p>
        </div>
        <button type="button" aria-label="Put it back in the week" onClick={() => leave(false)}>
          <X size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </header>
      <div className={s.clock}>
        <p className={s.figure} ref={figure} role="timer" aria-label="Time left">
          {[...digits(len - block.worked)].map((c, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: seven fixed places
            <span key={i} data-colon={c === ":" ? "" : undefined}>
              {c}
            </span>
          ))}
        </p>
        <div className={s.controls}>
          <button
            ref={main}
            type="button"
            className={s.main}
            onClick={() => set({ running: !running })}
          >
            {running ? (
              <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            ) : (
              <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            )}
            {running ? "Pause" : "Go on"}
          </button>
          <button type="button" className={s.finish} onClick={() => leave(true)}>
            <Check size={19} strokeWidth={2.2} aria-hidden="true" />
            Done early
          </button>
          <fieldset className={s.speeds}>
            <legend>Speed of the clock</legend>
            {speeds.map((p) => (
              <label key={p.rate}>
                <input
                  type="radio"
                  name="speed"
                  checked={rate === p.rate}
                  onChange={() => set({ rate: p.rate })}
                />
                <span>{p.name}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <span className={s.unseen} role="status">
          {told}
        </span>
      </div>
    </div>
  );
}
