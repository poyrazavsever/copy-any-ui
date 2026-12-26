"use client";

import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { makeGrain, type Pose, paint } from "./canvas";
import { blocks, type Hour, inks, type Plan, plan } from "./print";
import s from "./wave-cut.module.css";

const hours: { id: Hour; name: string }[] = [
  { id: "dawn", name: "Dawn" },
  { id: "noon", name: "Noon" },
  { id: "dusk", name: "Dusk" },
];

/** Where each block lands before it is pushed true, and the hair it stays out for good. */
const miss = [
  [9, -6, 0.004],
  [-13, 7, -0.005],
  [15, 4, 0.006],
  [-11, -8, 0.005],
  [14, 9, -0.006],
  [-16, 6, 0.005],
  [12, -9, -0.004],
  [-10, -11, 0.007],
];
const rest = [
  [0, 0],
  [0.6, -0.5],
  [-0.9, 0.7],
  [0.5, 0.6],
  [-0.8, -0.5],
  [0.7, 0.4],
  [1.1, -0.8],
  [-0.5, 0.4],
];

const FALL = 0.3;
const WAIT = 0.13;
const SLIDE = 0.5;
const BEAT = 0.4;
const SHEET = 0.8;
/** The opening: a moment with the finished print, then the blocks slip and slide true one by one. */
const HOLD = 0.6;
const SLIP = 0.28;
const NEXT = 0.11;
const TRUE = 0.55;
/** Seconds the sea keeps rolling after the last sign of a visitor. */
const PATIENCE = 45;
const BLEED = 60;

const force = (kn: number) => {
  const names: [number, string][] = [
    [0, "Calm"],
    [3, "Light air"],
    [6, "Light breeze"],
    [10, "Gentle breeze"],
    [16, "Moderate breeze"],
    [21, "Fresh breeze"],
    [27, "Strong breeze"],
  ];
  return names.find(([top]) => kn <= top)?.[1] ?? "";
};

type Block = { mode: "set" | "slip" | "drop" | "lift" | "off"; since: number; hit: boolean };
type Machine = {
  again: (hour: Hour) => void;
  toggle: (i: number, on: boolean) => void;
  wake: () => void;
};

const out = (t: number) => 1 - (1 - t) ** 3;
const both = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function Press() {
  const [hour, setHour] = useState<Hour>("dawn");
  const [wind, setWind] = useState(12);
  const [on, setOn] = useState(() => blocks.map(() => true));
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(12);
  const machine = useRef<Machine | null>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);

  const blow = useCallback((v: number) => {
    const n = Math.round(Math.max(-25, Math.min(25, v)));
    target.current = n;
    setWind(n);
    machine.current?.wake();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const box = el?.parentElement;
    const g = el?.getContext("2d");
    if (!el || !box || !g) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const paper = getComputedStyle(el).getPropertyValue("--hero-paper").trim() || "#ffffff";
    const n = Number.parseInt(paper.slice(1), 16);
    const rgb: [number, number, number] = [n >> 16, (n >> 8) & 255, n & 255];

    let p: Plan | null = null;
    let grain: HTMLCanvasElement | null = null;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let phase = 0;
    let lean = 1;
    let blown = 12;
    let roll = 0;
    let seen = performance.now();
    let visible = false;
    let begun = false;
    let shown: Hour = "dawn";
    let sheet: { since: number; next: Hour } | null = null;
    let thud = 0;
    let thudSpeed = 0;
    const state: Block[] = blocks.map(() => ({ mode: "set", since: 0, hit: true }));

    const pose = (b: Block, i: number): Pose => {
      const e = clock - b.since;
      const [mx, my, mt] = miss[i];
      const [rx, ry] = rest[i];
      if (b.mode === "off") return { up: 1, alpha: 0, x: 0, y: 0, turn: 0 };
      if (b.mode === "set") return { up: 0, alpha: 1, x: rx, y: ry, turn: 0 };
      if (b.mode === "lift") {
        const t = Math.min(1, e / 0.36);
        return { up: out(t), alpha: 1 - t, x: rx, y: ry, turn: 0 };
      }
      if (b.mode === "slip") {
        const go = both(Math.min(1, Math.max(0, e / SLIP)));
        const back = both(Math.min(1, Math.max(0, (e - SLIP - i * NEXT) / TRUE)));
        const far = go * (1 - back);
        /* On a narrow print the same few per cent are fewer pixels. */
        const fit = Math.min(1, (p?.frame.w ?? 1200) / 1200);
        return {
          up: 0,
          alpha: 1,
          x: rx + (mx * fit - rx) * far,
          y: ry + (my * fit - ry) * far,
          turn: mt * 0.7 * far,
        };
      }
      if (e <= 0) return { up: 1, alpha: 0, x: mx, y: my, turn: mt };
      if (e < FALL) {
        const t = e / FALL;
        return { up: 1 - t ** 2.4, alpha: Math.min(1, t * 1.5), x: mx, y: my, turn: mt };
      }
      const t = both(Math.min(1, Math.max(0, (e - FALL - WAIT) / SLIDE)));
      return { up: 0, alpha: 1, x: mx + (rx - mx) * t, y: my + (ry - my) * t, turn: mt * (1 - t) };
    };

    const draw = () => {
      if (!p) return;
      const { w, h } = p.frame;
      const dpr = el.width / (w + BLEED * 2);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = paper;
      g.fillRect(0, 0, w + BLEED * 2, h + BLEED * 2);
      g.translate(BLEED, BLEED + thud);
      const poses = state.map(pose);
      const strength = blown / 25;
      paint(g, { plan: p, weather: { phase, wind: strength, lean, hour: shown }, poses, paper });
      if (grain) g.drawImage(grain, -4, -4, w + 8, h + 8);
      if (sheet) {
        /* The clean sheet comes in from the right and covers the old print. */
        const t = both(Math.min(1, (clock - sheet.since) / SHEET));
        const x = (w + BLEED + 60) * (1 - t) - BLEED;
        const dark = g.createLinearGradient(x - 46, 0, x, 0);
        dark.addColorStop(0, "rgba(12,51,65,0)");
        dark.addColorStop(1, "rgba(12,51,65,0.24)");
        g.fillStyle = dark;
        g.fillRect(x - 46, -BLEED, 46, h + BLEED * 2);
        g.fillStyle = paper;
        g.fillRect(x, -BLEED, w + BLEED * 2 + 80, h + BLEED * 2);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      clock += dt;

      if (sheet && clock - sheet.since > SHEET) {
        shown = sheet.next;
        sheet = null;
        state.forEach((b, i) => {
          b.mode = "drop";
          b.since = clock + 0.1 + i * BEAT;
          b.hit = false;
        });
      }
      let moving = !!sheet;
      for (const b of state) {
        const e = clock - b.since;
        if (b.mode === "drop") {
          moving = true;
          if (!b.hit && e >= FALL) {
            b.hit = true;
            thudSpeed = 95;
          }
          if (e > FALL + WAIT + SLIDE) b.mode = "set";
        } else if (b.mode === "slip") {
          moving = true;
          if (e > SLIP + NEXT * (state.length - 1) + TRUE) b.mode = "set";
        } else if (b.mode === "lift") {
          moving = true;
          if (e > 0.36) b.mode = "off";
        }
      }
      thudSpeed += (-900 * thud - 34 * thudSpeed) * dt;
      thud += thudSpeed * dt;
      if (Math.abs(thud) < 0.01 && Math.abs(thudSpeed) < 0.5) thud = thudSpeed = 0;

      const goal = target.current;
      const wants = Math.max(-1, Math.min(1, goal / 6)) || 0.14 * Math.sign(lean || 1);
      const ease = 1 - Math.exp(-dt * 2.2);
      blown += (goal - blown) * ease;
      lean += (wants - lean) * ease;
      const printing = !!sheet || state.some((b) => b.mode === "drop" || b.mode === "slip");
      const awake = !printing && now - seen < PATIENCE * 1000;
      roll += ((awake ? 1 : 0) - roll) * (1 - Math.exp(-dt * (awake ? 0.9 : 2.4)));
      const way = Math.max(-1, Math.min(1, lean));
      phase += dt * roll * way * (0.16 + 0.42 * Math.min(1, Math.abs(blown) / 25));

      draw();
      const blowing = Math.abs(goal - blown) > 0.05 || Math.abs(wants - lean) > 0.01;
      if (visible && !document.hidden && (moving || blowing || awake || roll > 0.01 || thud)) {
        raf = requestAnimationFrame(tick);
      } else last = 0;
    };
    const go = () => {
      if (!raf && visible && !document.hidden && !still.matches) raf = requestAnimationFrame(tick);
    };
    const calm = () => {
      /* Without movement every change simply shows its end. */
      blown = target.current;
      lean = Math.max(-1, Math.min(1, blown / 6)) || 0.14;
      draw();
    };

    /** Whoever touches a control does not have to wait for the opening. */
    const skip = () => {
      for (const b of state) if (b.mode === "slip") b.mode = "set";
    };

    machine.current = {
      wake() {
        seen = performance.now();
        skip();
        if (still.matches) calm();
        else go();
      },
      again(next) {
        seen = performance.now();
        skip();
        if (still.matches) {
          shown = next;
          for (const b of state) b.mode = "set";
          calm();
          return;
        }
        sheet = { since: clock, next };
        go();
      },
      toggle(i, down) {
        seen = performance.now();
        skip();
        const b = state[i];
        b.mode = still.matches ? (down ? "set" : "off") : down ? "drop" : "lift";
        b.since = clock;
        b.hit = false;
        if (still.matches) calm();
        else go();
      },
    };

    const size = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      /* Sharp, but never more than about five million pixels a frame. */
      const most = Math.sqrt(5e6 / ((w + BLEED * 2) * (h + BLEED * 2)));
      const dpr = Math.min(2, devicePixelRatio || 1, Math.max(0.8, most));
      el.width = Math.round((w + BLEED * 2) * dpr);
      el.height = Math.round((h + BLEED * 2) * dpr);
      p = plan(w, h);
      grain = makeGrain(w, h, rgb);
      draw();
      el.dataset.ready = "true";
    };
    size();
    const watch = new ResizeObserver(size);
    watch.observe(box);
    const see = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !begun) {
        begun = true;
        if (!still.matches)
          for (const b of state) {
            b.mode = "slip";
            b.since = clock + HOLD;
          }
      }
      go();
    });
    see.observe(box);
    const wake = () => {
      seen = performance.now();
      go();
    };
    const turn = () => (still.matches ? calm() : go());
    addEventListener("pointermove", wake, { passive: true });
    addEventListener("keydown", wake);
    addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", go);
    still.addEventListener("change", turn);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      see.disconnect();
      removeEventListener("pointermove", wake);
      removeEventListener("keydown", wake);
      removeEventListener("scroll", wake);
      document.removeEventListener("visibilitychange", go);
      still.removeEventListener("change", turn);
      machine.current = null;
    };
  }, []);

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, from: target.current };
  };
  const pull = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const reach = Math.max(260, e.currentTarget.clientWidth * 0.55);
    blow(drag.current.from + ((e.clientX - drag.current.x) / reach) * 25);
  };
  const drop = () => {
    drag.current = null;
  };

  const kn = Math.abs(wind);
  const said = kn
    ? `${kn} ${kn === 1 ? "knot" : "knots"} from the ${wind > 0 ? "west" : "east"}`
    : "No wind at all";

  return (
    <>
      <div
        className={s.grab}
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={drop}
        onPointerCancel={drop}
        aria-hidden="true"
      >
        <canvas ref={canvas} className={s.canvas} />
      </div>
      <ul className={s.inks} aria-label="The eight blocks of this print">
        {blocks.map((b, i) => (
          <li key={b.name}>
            <button
              type="button"
              aria-pressed={on[i]}
              aria-label={`Block ${i + 1}, ${b.name.toLowerCase()}`}
              style={{ "--ink": inks[hour][b.ink] } as CSSProperties}
              onClick={() => {
                setOn((l) => l.map((v, k) => (k === i ? !v : v)));
                machine.current?.toggle(i, !on[i]);
              }}
            >
              <span className={s.chip} />
              <span className={s.tip} aria-hidden="true">
                {b.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.bench}>
        <fieldset className={s.hours}>
          <legend>Print again</legend>
          {hours.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-pressed={hour === h.id}
              onClick={() => {
                setHour(h.id);
                setOn(blocks.map(() => true));
                machine.current?.again(h.id);
              }}
            >
              {h.name}
            </button>
          ))}
        </fieldset>
        <label className={s.wind}>
          <span className={s.windName}>Wind</span>
          <input
            type="range"
            min={-25}
            max={25}
            value={wind}
            onChange={(e) => blow(+e.target.value)}
            aria-valuetext={`${force(kn)}, ${said}`}
          />
          <output aria-live="off">
            <b>{force(kn)}</b> {said}
          </output>
        </label>
      </div>
    </>
  );
}
