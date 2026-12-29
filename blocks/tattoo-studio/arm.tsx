"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { byId, TONES } from "./drawings";
import { ink, type Tip } from "./needle";
import { Steps, useStudio } from "./studio";
import s from "./tattoo-studio.module.css";

/** The arm is drawn at 40 units to the centimetre, 1440 by 400. */
const CM = 40;
const LONG = 1440;
const WIDE = 400;

const SHAPE =
  "M-3000,34C-1200,34 0,44 190,42C300,40 380,24 520,26C760,30 1010,84 1240,96C1300,99 1350,84 1400,62C1430,48 1480,30 1540,20L1540,372C1480,366 1400,350 1340,326C1300,310 1270,306 1230,308C1010,322 780,372 540,378C400,380 300,366 200,364C0,362 -1200,370 -3000,370Z";
const SHADE =
  "M-3000,300C-1200,300 0,296 190,296C330,298 420,318 560,314C800,306 1020,268 1236,262C1320,262 1400,292 1540,306L1540,420L-3000,420Z";

/** Upper and lower edge of the arm along its length. */
const EDGE = [
  [0, 43, 364],
  [200, 42, 364],
  [520, 26, 378],
  [800, 40, 366],
  [1000, 70, 334],
  [1240, 96, 308],
  [1440, 44, 356],
];

function edges(x: number): [number, number] {
  for (let i = 1; i < EDGE.length; i++) {
    const [bx, bt, bb] = EDGE[i];
    if (x <= bx) {
      const [ax, at, ab] = EDGE[i - 1];
      const k = Math.max(0, (x - ax) / (bx - ax));
      return [at + (bt - at) * k, ab + (bb - ab) * k];
    }
  }
  return [44, 356];
}

const keep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap = (deg: number) => ((((Math.round(deg) + 180) % 360) + 360) % 360) - 180;

type View = { unit: number; upright: boolean; least: number };

export function Arm() {
  const { placed, setPlaced, round, again, tone, setTone, setOver } = useStudio();
  const drawing = byId(placed.id);
  const stage = useRef<HTMLDivElement>(null);
  const hold = useRef<SVGGElement>(null);
  const inked = useRef<SVGGElement>(null);
  const needle = useRef<SVGGElement>(null);
  const [at, setAt] = useState({ x: 740, y: 202 });
  const [view, setView] = useState<View>({ unit: 1, upright: false, least: 60 });
  const [drawingNow, setDrawingNow] = useState(false);

  // What the needle needs on every frame, without a render.
  const live = useRef({ at, placed, view });
  live.current = { at, placed, view };
  const fitted = useRef(false);

  const settle = useCallback((x: number, y: number) => {
    const nx = keep(x, live.current.view.least, 1330);
    const [top, bottom] = edges(nx);
    setAt({ x: nx, y: keep(y, top + 36, bottom - 36) });
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const upright = getComputedStyle(el).getPropertyValue("--upright").trim() === "1";
      const svg = el.querySelector("svg");
      if (!svg) return;
      // clientHeight ignores the quarter turn that stands the arm up on phones.
      const unit = svg.clientHeight / WIDE || 1;
      const seen = (upright ? el.clientHeight : el.clientWidth) / unit;
      const least = LONG - seen + 110;
      setView({ unit, upright, least });
      if (upright && !fitted.current) {
        // The wrist fills a phone, so the first drawing starts small enough to fit it.
        fitted.current = true;
        setPlaced({ ...live.current.placed, cm: 5.5 });
      }
      setAt((now) => {
        const x = keep(now.x, least, 1330);
        if (round > 0) return { ...now, x };
        // Before anybody has touched it, the drawing waits in the middle of what can be seen.
        return { x: keep(LONG - seen * 0.5, 480, 1050), y: 202 };
      });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [round, setPlaced]);

  // The needle.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `round` starts the needle again
  useEffect(() => {
    const group = inked.current;
    const pen = needle.current;
    if (!group || !pen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (tip: Tip | null) => {
      if (!tip) {
        pen.style.opacity = "0";
        setDrawingNow(false);
        return;
      }
      const { at: spot, placed: now, view: v } = live.current;
      const size = (now.cm * CM) / 100;
      const back = v.upright ? -90 : 0;
      const a = ((now.turn + back) * Math.PI) / 180;
      const x = spot.x + (tip.x * Math.cos(a) - tip.y * Math.sin(a)) * size;
      const y = spot.y + (tip.x * Math.sin(a) + tip.y * Math.cos(a)) * size;
      pen.style.opacity = "1";
      pen.setAttribute(
        "transform",
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${back + 38}) translate(0 ${(-tip.lift * 14).toFixed(1)})`,
      );
    };
    setDrawingNow(true);
    const stop = ink(group, drawing.steps, move);
    const hidden = () => document.hidden && stop();
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      stop();
    };
  }, [drawing, round]);

  // A finger on the drawing moves the drawing; anywhere else it scrolls the page.
  useEffect(() => {
    const el = hold.current;
    if (!el) return;
    const still = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchstart", still, { passive: false });
    return () => el.removeEventListener("touchstart", still);
  }, []);

  /** A movement on the screen, in units along and across the arm. */
  const onArm = (dx: number, dy: number): [number, number] => {
    const { unit, upright } = view;
    return upright ? [dy / unit, -dx / unit] : [dx / unit, dy / unit];
  };

  const drag = (e: PointerEvent<SVGGElement>) => {
    if (e.button) return;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const from = { px: e.clientX, py: e.clientY, ...at };
    const onMove = (m: globalThis.PointerEvent) => {
      const [dx, dy] = onArm(m.clientX - from.px, m.clientY - from.py);
      settle(from.x + dx, from.y + dy);
    };
    const end = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
  };

  /** The coral corner: further out is bigger, around is turning. */
  const stretch = (e: PointerEvent<SVGGElement>) => {
    if (e.button) return;
    e.stopPropagation();
    const target = e.currentTarget;
    const middle = hold.current?.querySelector("[data-middle]")?.getBoundingClientRect();
    if (!middle) return;
    target.setPointerCapture(e.pointerId);
    const cx = middle.x + middle.width / 2;
    const cy = middle.y + middle.height / 2;
    const read = (x: number, y: number) => ({
      far: Math.hypot(x - cx, y - cy),
      deg: (Math.atan2(y - cy, x - cx) * 180) / Math.PI,
    });
    const from = read(e.clientX, e.clientY);
    const { cm, turn } = placed;
    const onMove = (m: globalThis.PointerEvent) => {
      const now = read(m.clientX, m.clientY);
      const size = Math.round(cm * (now.far / from.far) * 2) / 2;
      setPlaced({
        id: drawing.id,
        cm: keep(size, drawing.min, drawing.max),
        turn: wrap(turn + now.deg - from.deg),
      });
    };
    const end = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
  };

  const keys = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 40 : 10;
    const go = (dx: number, dy: number) => {
      const [x, y] = onArm(dx * view.unit, dy * view.unit);
      settle(at.x + x, at.y + y);
    };
    const size = (by: number) =>
      setPlaced({ ...placed, cm: keep(placed.cm + by, drawing.min, drawing.max) });
    const turn = (by: number) => setPlaced({ ...placed, turn: wrap(placed.turn + by) });
    const does: Record<string, () => void> = {
      ArrowLeft: () => go(-step, 0),
      ArrowRight: () => go(step, 0),
      ArrowUp: () => go(0, -step),
      ArrowDown: () => go(0, step),
      "+": () => size(0.5),
      "=": () => size(0.5),
      "-": () => size(-0.5),
      ",": () => turn(-5),
      ".": () => turn(5),
      Enter: again,
      " ": again,
    };
    if (does[e.key]) {
      e.preventDefault();
      does[e.key]();
    }
  };

  const size = (placed.cm * CM) / 100;
  const back = view.upright ? -90 : 0;
  const hw = (drawing.box[0] / 2) * size + 22;
  const hh = (drawing.box[1] / 2) * size + 22;
  const px = 1 / view.unit;
  // The label stays clear of the arm's crease lines and is always level with the drawing.
  const label = `${placed.cm} cm`;
  const wide = (label.length * 8 + 18) * px;
  const marks = {
    "--w": (drawing.style === "black" ? 3.4 : 2.3) / size,
    "--dot": 3.9 / size,
  } as CSSProperties;

  const rad = ((placed.turn + back) * Math.PI) / 180;
  const across =
    (Math.abs(Math.sin(rad)) * drawing.box[0] + Math.abs(Math.cos(rad)) * drawing.box[1]) *
    size *
    0.46;
  const [top, bottom] = edges(at.x);
  const over = at.y - across < top || at.y + across > bottom;

  useEffect(() => setOver(over), [over, setOver]);

  return (
    <div className={s.stage} ref={stage} id="arm">
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: the drawing inside is a labelled control; a title would pop up as a tooltip */}
      <svg className={s.arm} viewBox={`0 0 ${LONG} ${WIDE}`}>
        <defs>
          <clipPath id="sennight-arm">
            <path d={SHAPE} />
          </clipPath>
        </defs>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut; the arrow keys on the drawing do the same */}
        <g
          onClick={(e) => {
            const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
            if (!box) return;
            const [x, y] = view.upright
              ? [(e.clientY - box.top) * px, WIDE - (e.clientX - box.left) * px]
              : [(e.clientX - box.left) * px, (e.clientY - box.top) * px];
            settle(x, y);
            again();
          }}
        >
          <path d={SHAPE} className={s.skin} />
          <path d={SHADE} className={s.skinShade} clipPath="url(#sennight-arm)" />
          <g className={s.crease}>
            <path d="M196,92C222,130 226,190 204,250" />
            <path d="M1246,132C1256,170 1256,214 1246,252" />
            <path d="M1264,140C1273,172 1273,212 1264,244" />
            <path d="M1010,186C1090,190 1160,194 1222,196" />
          </g>
        </g>

        <g clipPath="url(#sennight-arm)" className={s.onSkin} style={marks}>
          <g transform={`translate(${at.x} ${at.y}) rotate(${placed.turn + back}) scale(${size})`}>
            <g className={drawingNow ? s.stencil : s.stencilGone}>
              <Steps steps={drawing.steps} />
            </g>
            <g ref={inked} key={drawing.id}>
              <Steps steps={drawing.steps} />
            </g>
          </g>
        </g>

        {/* biome-ignore lint/a11y/useSemanticElements: a button element cannot live inside an SVG */}
        <g
          ref={hold}
          className={s.hold}
          role="button"
          tabIndex={0}
          aria-label={`${drawing.name}, ${label}, on the forearm. Arrow keys move it, plus and minus change the size, comma and full stop turn it, Enter draws it again.`}
          transform={`translate(${at.x} ${at.y}) rotate(${placed.turn + back})`}
          onPointerDown={drag}
          onKeyDown={keys}
        >
          <rect x={-hw} y={-hh} width={hw * 2} height={hh * 2} className={s.grip} />
          <circle r="1" fill="none" data-middle="" />
          <g className={s.tag} transform={`translate(0 ${hh})`}>
            <rect x={-wide / 2} y={-13 * px} width={wide} height={26 * px} />
            <text y={5.4 * px} fontSize={15 * px} textAnchor="middle">
              {label}
            </text>
          </g>
          <g
            className={s.corner}
            transform={`translate(${hw} ${-hh}) scale(${px})`}
            onPointerDown={stretch}
          >
            <circle r="23" fill="transparent" />
            <circle r="11" className={s.knob} />
            <path d="M-4.2,4.2L4.2,-4.2M0,-4.2H4.2V0M-4.2,0V4.2H0" className={s.knobMark} />
          </g>
        </g>

        <g ref={needle} className={s.needle}>
          <path d="M0,0V-44" className={s.steel} />
          <path d="M-5,-34L5,-34L13,-70L-13,-70Z" className={s.nozzle} />
          <rect x="-14" y="-78" width="28" height="10" className={s.band} />
          <path d="M-14,-78H14V-196Q14,-204 6,-204H-6Q-14,-204 -14,-196Z" className={s.barrel} />
        </g>
      </svg>

      <fieldset className={s.tones}>
        <legend className={s.hidden}>Tone of the arm</legend>
        {TONES.map((t, i) => (
          <label key={t.name} className={s.tone} style={{ "--swatch": t.skin } as CSSProperties}>
            <input
              type="radio"
              name="tone"
              checked={i === tone}
              onChange={() => setTone(i)}
              aria-label={t.name}
            />
            <span />
          </label>
        ))}
      </fieldset>
    </div>
  );
}
