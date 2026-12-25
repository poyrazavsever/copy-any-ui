"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import s from "./halftone-lab.module.css";
import { type Rgb, startPress } from "./press";

type Ink = { name: string; tone: "light" | "deep"; id: string };

/** Each set names three inks. Their colours are custom properties in the stylesheet. */
const SETS: { id: string; name: string; inks: Ink[] }[] = [
  {
    id: "orchard",
    name: "Orchard",
    inks: [
      { id: "butter", name: "Butter", tone: "light" },
      { id: "coral", name: "Coral", tone: "light" },
      { id: "cobalt", name: "Cobalt", tone: "deep" },
    ],
  },
  {
    id: "sorbet",
    name: "Sorbet",
    inks: [
      { id: "mint", name: "Mint", tone: "light" },
      { id: "rose", name: "Rose", tone: "light" },
      { id: "plum", name: "Plum", tone: "deep" },
    ],
  },
  {
    id: "autumn",
    name: "Autumn",
    inks: [
      { id: "straw", name: "Straw", tone: "light" },
      { id: "rust", name: "Rust", tone: "light" },
      { id: "pine", name: "Pine", tone: "deep" },
    ],
  },
  {
    id: "coast",
    name: "Coast",
    inks: [
      { id: "sky", name: "Sky", tone: "light" },
      { id: "buoy", name: "Buoy", tone: "light" },
      { id: "tar", name: "Tar", tone: "deep" },
    ],
  },
];

const PLATES = ["first", "second", "third"] as const;
const DOTS = Array.from({ length: 27 }, (_, i) => i / 26);

/** A native range input drawn as a row of dots that swells where the value is. */
function DotRow(p: {
  label: string;
  value: number;
  text: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const at = (p.value - p.min) / (p.max - p.min);
  return (
    <div className={s.setting}>
      <div className={s.line}>
        <label htmlFor={id}>{p.label}</label>
        <span aria-hidden="true">/</span>
        <output htmlFor={id}>{p.text}</output>
      </div>
      <div className={s.track}>
        <span className={s.dots} aria-hidden="true">
          {DOTS.map((d) => (
            <i
              key={d}
              style={{
                transform: `scale(${(0.2 + 0.8 * Math.exp(-(((d - at) * 7) ** 2))).toFixed(3)})`,
              }}
            />
          ))}
        </span>
        <input
          id={id}
          type="range"
          min={p.min}
          max={p.max}
          step={p.step}
          value={p.value}
          aria-valuetext={p.text}
          onChange={(e) => p.onChange(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

export function Lab() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const glass = useRef<HTMLButtonElement>(null);
  const bare = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLDivElement | null)[]>([]);
  const under = useRef<(HTMLSpanElement | null)[]>([]);
  const press = useRef<ReturnType<typeof startPress>>(null);
  const grab = useRef({ x: 0, y: 0, from: 0, moved: false });

  /** The finger or cursor on the glass, and whether the glass is in the hand yet. */
  const hand = useRef({ x: 0, y: 0, held: false });
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [cfg, setCfg] = useState({ angle: 45, lpi: 16, drift: 0.8 });
  const [set, setSet] = useState(0);
  const [away, setAway] = useState([0, 0, 0]);
  const [broken, setBroken] = useState(false);
  const inks = SETS[set].inks;

  useEffect(() => {
    if (!stage.current || !sheet.current || !canvas.current || !glass.current) return;
    const p = startPress(stage.current, sheet.current, canvas.current, glass.current, (r) => {
      if (bare.current) bare.current.textContent = `${Math.round(r.bare * 100)}%`;
      r.off.forEach((x, k) => {
        const tab = tabs.current[k];
        if (tab) tab.style.transform = `translateX(${x.toFixed(2)}px)`;
        const read = under.current[k];
        if (read) read.textContent = `${Math.round(r.under[k] * 100)}%`;
      });
      if (glass.current)
        glass.current.style.transform = `translate(${r.x.toFixed(2)}px, ${r.y.toFixed(2)}px) translate(-50%, -50%) scale(calc(1 + 0.07 * var(--lift, 0)))`;
    });
    press.current = p;
    if (!p) {
      setBroken(true);
      return;
    }
    const halt = p.run();
    // A vertical swipe scrolls the page, unless the glass has already been lifted.
    const el = glass.current;
    const keep = (e: TouchEvent) => {
      if (hand.current.held && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", keep, { passive: false });
    return () => {
      el.removeEventListener("touchmove", keep);
      clearTimeout(rest.current);
      halt();
      p.stop();
      press.current = null;
    };
  }, []);

  useEffect(() => press.current?.set(cfg), [cfg]);

  const first = useRef(true);
  useEffect(() => {
    if (!root.current) return;
    const css = getComputedStyle(root.current);
    // Read the inks from the stylesheet, so a new theme also changes the print.
    const list = SETS[set].inks.map(({ id }) => {
      const hex = css.getPropertyValue(`--ink-${id}`).trim().replace("#", "");
      return [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
    });
    press.current?.inks(list, first.current);
    first.current = false;
  }, [set]);

  const put = (k: number, to: number, held = false) => {
    const v = Math.max(0, Math.min(1, to));
    press.current?.slide(k, v, held);
    setAway((old) => old.map((o, i) => (i === k ? v : o)));
  };

  const tabDown = (e: PointerEvent, k: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX, y: 0, from: away[k], moved: false };
  };
  const tabMove = (e: PointerEvent, k: number) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - grab.current.x;
    if (!grab.current.moved && Math.abs(dx) < 5) return;
    grab.current.moved = true;
    put(k, grab.current.from + dx / (press.current?.width() ?? 1), true);
  };
  const tabUp = (e: PointerEvent, k: number) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    // A tap sends the plate all the way; a drag leaves it, but snaps when it is nearly home or gone.
    if (!grab.current.moved) put(k, away[k] > 0.5 ? 0 : 1);
    else if (away[k] < 0.06) put(k, 0);
    else if (away[k] > 0.94) put(k, 1);
  };
  const tabKey = (e: KeyboardEvent, k: number) => {
    const to = {
      ArrowRight: away[k] + 0.1,
      ArrowUp: away[k] + 0.1,
      ArrowLeft: away[k] - 0.1,
      ArrowDown: away[k] - 0.1,
      Home: 0,
      End: 1,
      Enter: away[k] > 0.5 ? 0 : 1,
      " ": away[k] > 0.5 ? 0 : 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    put(k, Math.round(to * 100) / 100);
  };

  const point = (e: PointerEvent) => {
    const r = sheet.current?.getBoundingClientRect();
    return r ? { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width } : null;
  };
  const pick = (e: PointerEvent, onGlass: boolean) => {
    // On touch the sheet answers to a tap (below), so that a swipe over it can scroll.
    if (!onGlass && e.pointerType === "touch") {
      hand.current = { x: e.clientX, y: e.clientY, held: false };
      return;
    }
    const p = point(e);
    const now = press.current?.where();
    if (!p || !now) return;
    // Keep the spot under the finger when the glass itself is taken; elsewhere it comes to you.
    grab.current = {
      x: onGlass ? now.x - p.x : 0,
      y: onGlass ? now.y - p.y : 0,
      from: 0,
      moved: false,
    };
    if (!onGlass) press.current?.glass(p.x, p.y);
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { x: e.clientX, y: e.clientY, held: false };
    const lift = () => {
      hand.current.held = true;
      press.current?.lift(true);
    };
    // A finger has to rest for a moment, or start sideways (below).
    if (e.pointerType === "touch") rest.current = setTimeout(lift, 180);
    else lift();
  };
  const carry = (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (!hand.current.held) {
      const dx = Math.abs(e.clientX - hand.current.x);
      const dy = Math.abs(e.clientY - hand.current.y);
      if (Math.max(dx, dy) < 6) return;
      clearTimeout(rest.current);
      if (dx <= dy) return;
      hand.current.held = true;
      press.current?.lift(true);
    }
    const p = point(e);
    if (p) press.current?.glass(p.x + grab.current.x, p.y + grab.current.y);
  };
  const drop = () => {
    clearTimeout(rest.current);
    hand.current.held = false;
    press.current?.lift(false);
  };
  const tap = (e: PointerEvent) => {
    const still = Math.hypot(e.clientX - hand.current.x, e.clientY - hand.current.y) < 10;
    const p = point(e);
    if (e.pointerType === "touch" && still && p) press.current?.glass(p.x, p.y);
    drop();
  };
  const glassKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.025;
    const d = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[e.key];
    const now = press.current?.where();
    if (!d || !now) return;
    e.preventDefault();
    press.current?.glass(now.x + d[0], now.y + d[1]);
  };

  return (
    <div className={s.lab} ref={root}>
      <header className={s.head}>
        <p className={s.brand}>Overlap Press</p>
        <h1 className={s.title}>
          This picture is <span ref={bare}>50%</span> paper.
        </h1>
        <p className={s.intro}>
          The rest is three inks, dot by dot. Pull a tab to slide one off, or drag the glass to see
          how they sit.
        </p>
      </header>

      <div className={s.stage} ref={stage}>
        <div
          className={s.sheet}
          ref={sheet}
          onPointerDown={(e) => pick(e, false)}
          onPointerMove={carry}
          onPointerUp={tap}
          onPointerCancel={drop}
        />
        <canvas
          ref={canvas}
          className={s.canvas}
          role="img"
          aria-label="A pear, a jug and a lamp on a table, printed in three inks"
        />
        {broken && <p className={s.broken}>This browser cannot run the press. It needs WebGL.</p>}
        <div className={s.over}>
          {inks.map((ink, k) => (
            <div
              key={PLATES[k]}
              ref={(el) => {
                tabs.current[k] = el;
              }}
              className={s.tab}
              data-tone={ink.tone}
              style={{ "--ink": `var(--ink-${ink.id})`, "--n": k } as CSSProperties}
              role="slider"
              tabIndex={0}
              aria-label={`${ink.name} plate`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(away[k] * 100)}
              aria-valuetext={
                away[k] < 0.01 ? "On the paper" : `${Math.round(away[k] * 100)}% off the paper`
              }
              onPointerDown={(e) => tabDown(e, k)}
              onPointerMove={(e) => tabMove(e, k)}
              onPointerUp={(e) => tabUp(e, k)}
              onKeyDown={(e) => tabKey(e, k)}
            >
              <span>{ink.name}</span>
            </div>
          ))}
          <button
            type="button"
            ref={glass}
            className={s.glass}
            aria-label="Magnifier. Move it with the arrow keys."
            onPointerDown={(e) => pick(e, true)}
            onPointerMove={carry}
            onPointerUp={drop}
            onPointerCancel={drop}
            onKeyDown={glassKey}
          />
        </div>
      </div>

      <form className={s.ticket} onSubmit={(e) => e.preventDefault()} aria-label="Job ticket">
        <DotRow
          label="Screen"
          text={`${cfg.angle}°`}
          value={cfg.angle}
          min={0}
          max={90}
          step={1}
          onChange={(angle) => setCfg((c) => ({ ...c, angle }))}
        />
        <DotRow
          label="Ruling"
          text={`${cfg.lpi} lpi`}
          value={cfg.lpi}
          min={6}
          max={30}
          step={1}
          onChange={(lpi) => setCfg((c) => ({ ...c, lpi }))}
        />
        <DotRow
          label="Drift"
          text={`${cfg.drift.toFixed(1)} mm`}
          value={cfg.drift}
          min={0}
          max={4}
          step={0.1}
          onChange={(drift) => setCfg((c) => ({ ...c, drift }))}
        />

        <fieldset className={s.sets}>
          <legend className={s.line}>
            <span>Inks</span>
            <span aria-hidden="true">/</span>
            <span>{SETS[set].name}</span>
          </legend>
          <div className={s.chips}>
            {SETS.map((x, i) => (
              <label key={x.id} className={s.chip}>
                <input
                  type="radio"
                  name="halftone-inks"
                  checked={i === set}
                  aria-label={x.name}
                  onChange={() => setSet(i)}
                />
                <span aria-hidden="true">
                  {x.inks.map((ink) => (
                    <i key={ink.id} style={{ background: `var(--ink-${ink.id})` }} />
                  ))}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <h2 className={s.caption}>Under the glass</h2>
        <dl className={s.under}>
          {inks.map((ink, k) => (
            <div key={PLATES[k]} className={s.line}>
              <dt>{ink.name}</dt>
              <span aria-hidden="true">/</span>
              <dd>
                <span
                  ref={(el) => {
                    under.current[k] = el;
                  }}
                >
                  0%
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </form>
    </div>
  );
}
