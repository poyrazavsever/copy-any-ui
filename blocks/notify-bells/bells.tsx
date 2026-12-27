"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef } from "react";
import { BELLS, type BellId, type House } from "./house";
import s from "./notify-bells.module.css";
import type { makeChime } from "./sound";
import { Swing } from "./swing";

/* Units of the drawing: the coil sits at 0 0 and the bell hangs 104 below it. */
const REACH = 104;
const n = (v: number) => Math.round(v * 100) / 100;

/** The coiled strip, and the arm that runs on from it to the bell. */
function spring(a: number) {
  const steps = 90;
  const turns = 2.6;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = -(1 - t) * turns * Math.PI * 2 - a * t;
    const r = 9 + 33 * t;
    d += `${i ? "L" : "M"}${n(r * Math.cos(angle))} ${n(r * Math.sin(angle))}`;
  }
  const turn = (x: number, y: number) =>
    `${n(x * Math.cos(a) + y * Math.sin(a))} ${n(y * Math.cos(a) - x * Math.sin(a))}`;
  return `${d}C${turn(42, 46)} ${turn(0, 46)} ${turn(0, REACH)}`;
}

/** The ribbon on the clapper, bent from its own angle at the top to another one at the tip. */
function ribbon(top: number, tip: number) {
  const parts = 8;
  const step = 86 / parts;
  let [x, y] = [0, 4];
  const left: string[] = [];
  const right: string[] = [];
  let notch = "";
  for (let i = 0; i <= parts; i++) {
    const t = i / parts;
    const angle = top + (tip - top) * t;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    const w = i === 0 ? 5 : 12.5;
    left.push(`${n(x - w * cos)} ${n(y + w * sin)}`);
    right.push(`${n(x + w * cos)} ${n(y - w * sin)}`);
    if (i === parts) notch = `${n(x - 14 * sin)} ${n(y - 14 * cos)}`;
    x += step * sin;
    y += step * cos;
  }
  return `M${left.join("L")}L${notch}L${right.reverse().join("L")}Z`;
}

const BODY =
  "M-13 14C-39 17-50 42-52 64C-53 79-58 88-66 93Q-71 97-67 102H67Q71 97 66 93C58 88 53 79 52 64C50 42 39 17 13 14Z";
/** Where the ribbon is tied, measured from the loop of the bell. */
const KNOB = 110;

function Drawing({ id }: { id: BellId }) {
  return (
    <svg viewBox="-110 -62 220 372" className={s.drawing} aria-hidden="true">
      <path d="M-13-62H13V-8A13 13 0 0 1-13-8Z" className={s.bracket} />
      <g data-part="spring">
        <path d={spring(0)} className={s.steelDark} />
        <path d={spring(0)} className={s.steel} />
        <path d={spring(0)} className={s.steelLight} />
      </g>
      <circle r="11" className={s.screw} />
      <path d="M-6-3.4L6 3.4" className={s.slot} />
      <g data-part="ribbon" transform={`translate(0 ${REACH + KNOB})`}>
        <path
          d={ribbon(0, 0)}
          className={s.ribbon}
          style={{ "--tie": `var(--${id})` } as CSSProperties}
        />
      </g>
      <g data-part="bell" transform={`translate(0 ${REACH})`}>
        <g data-part="clapper">
          <path d={`M0 40V${KNOB}`} className={s.rod} />
          <circle cy={KNOB - 1} r="13" fill="url(#nb-ball)" />
        </g>
        <circle cy="6" r="9" className={s.loop} />
        <path d={BODY} fill="url(#nb-metal)" />
        <path
          d="M33 27C46 40 45 66 50 80C52 86 56 90 61 94L45 97C38 86 40 60 36 45C35 38 33 32 33 27Z"
          fill="url(#nb-dark)"
        />
        <path
          d="M-27 25C-40 37-42 62-46 78C-47 83-50 88-54 92L-36 95C-30 84-31 60-26 44C-23 35-20 28-15 22C-20 21-24 22-27 25Z"
          fill="#fff"
        />
        <path d={BODY} fill="url(#nb-floor)" />
        <path d="M-57 87Q0 97 57 87" className={s.ring} />
        <path d="M-66 93H66Q71 97 67 102H-67Q-71 97-66 93Z" fill="url(#nb-lip)" />
      </g>
    </svg>
  );
}

/** Shared paints for all six bells. */
function Paints() {
  return (
    <svg width="0" height="0" className={s.paints} aria-hidden="true">
      <defs>
        <linearGradient id="nb-metal" gradientUnits="userSpaceOnUse" x1="-66" x2="66">
          <stop offset="0" stopColor="#9dbfac" />
          <stop offset="0.16" stopColor="#dcebe1" />
          <stop offset="0.45" stopColor="#f7fbf7" />
          <stop offset="0.72" stopColor="#d3e4d9" />
          <stop offset="0.93" stopColor="#e6f1e9" />
          <stop offset="1" stopColor="#a3c4b2" />
        </linearGradient>
        <linearGradient id="nb-dark" gradientUnits="userSpaceOnUse" y1="26" y2="96" x2="0">
          <stop offset="0" stopColor="#5e8c76" stopOpacity="0.35" />
          <stop offset="1" stopColor="#3d705a" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="nb-floor" gradientUnits="userSpaceOnUse" y1="14" y2="102" x2="0">
          <stop offset="0" stopColor="#0c3a29" stopOpacity="0.28" />
          <stop offset="0.25" stopColor="#0c3a29" stopOpacity="0" />
          <stop offset="0.72" stopColor="#0c3a29" stopOpacity="0" />
          <stop offset="1" stopColor="#0c3a29" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id="nb-lip" gradientUnits="userSpaceOnUse" x1="-66" x2="66">
          <stop offset="0" stopColor="#6d9682" />
          <stop offset="0.28" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#cfe2d5" />
          <stop offset="0.82" stopColor="#4d7b66" />
          <stop offset="1" stopColor="#a4c4b2" />
        </linearGradient>
        <radialGradient id="nb-ball" cx="0.36" cy="0.6" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#b9d2c3" />
          <stop offset="1" stopColor="#2f5a47" />
        </radialGradient>
      </defs>
    </svg>
  );
}

type Props = {
  house: House;
  chosen: BellId | null;
  unread: Record<BellId, number>;
  chime: ReturnType<typeof makeChime>;
  onChoose: (id: BellId) => void;
};

export function Bells({ house, chosen, unread, chime, onChoose }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const swings = useRef<Swing[]>([]);
  const wake = useRef<() => void>(() => {});
  const calm = useRef(false);
  const levels = useRef(house.levels);
  levels.current = house.levels;
  const hand = useRef<{ id: number; i: number; x: number; y: number; moved: number } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const parts = [...root.querySelectorAll("svg")].map((svg) => {
      const get = (name: string) => svg.querySelector(`[data-part="${name}"]`);
      return {
        spring: [...(get("spring")?.children ?? [])],
        bell: get("bell"),
        clapper: get("clapper"),
        ribbon: get("ribbon"),
      };
    });
    const all = BELLS.map(
      (b, i) =>
        new Swing((force) => chime.strike(b.note, force, (i / (BELLS.length - 1)) * 1.2 - 0.6)),
    );
    swings.current = all;
    let frame = 0;
    let before = 0;
    let seen = true;

    const paint = () => {
      all.forEach((w, i) => {
        const p = parts[i];
        const d = spring(w.arm);
        for (const path of p.spring) path.setAttribute("d", d);
        const x = n(REACH * Math.sin(w.arm));
        const y = n(REACH * Math.cos(w.arm));
        const deg = (v: number) => n((-v * 180) / Math.PI);
        p.bell?.setAttribute("transform", `translate(${x} ${y}) rotate(${deg(w.bell)})`);
        p.clapper?.setAttribute("transform", `rotate(${deg(w.clap - w.bell)})`);
        const hang = KNOB * Math.cos(w.clap - w.bell);
        const side = KNOB * Math.sin(w.clap - w.bell);
        const kx = n(x + hang * Math.sin(w.bell) + side * Math.cos(w.bell));
        const ky = n(y + hang * Math.cos(w.bell) - side * Math.sin(w.bell));
        p.ribbon?.setAttribute("transform", `translate(${kx} ${ky})`);
        p.ribbon?.firstElementChild?.setAttribute("d", ribbon(w.tail, w.tip));
      });
    };
    const tick = (now: number) => {
      const time = Math.min(0.05, before ? (now - before) / 1000 : 1 / 60);
      before = now;
      const steps = Math.ceil(time / (1 / 480));
      const dt = time / steps;
      for (let k = 0; k < steps; k++) {
        // They share one rail, so a hard ring makes the neighbours shiver.
        const speeds = all.map((w) => w.va);
        all.forEach((w, i) => {
          const beside = (speeds[i - 1] ?? 0) + (speeds[i + 1] ?? 0);
          if (Math.abs(beside) > 0.05) w.nudge(beside * 0.2 * dt);
          w.move(dt);
        });
      }
      paint();
      if (all.every((w) => w.still)) {
        for (const w of all) w.rest();
        paint();
        frame = 0;
        root.removeAttribute("data-moving");
      } else frame = requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (frame || !seen || document.hidden || calm.current) return;
      before = 0;
      root.setAttribute("data-moving", "");
      frame = requestAnimationFrame(tick);
    };
    const sleep = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) wake.current();
      else sleep();
    });
    watch.observe(root);
    const hidden = () => (document.hidden ? sleep() : wake.current());
    document.addEventListener("visibilitychange", hidden);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const prefer = () => {
      calm.current = media.matches;
      if (media.matches) {
        sleep();
        for (const w of all) w.rest();
        paint();
      }
    };
    prefer();
    media.addEventListener("change", prefer);
    return () => {
      sleep();
      watch.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      media.removeEventListener("change", prefer);
    };
  }, [chime]);

  const { strike } = house;
  useEffect(() => {
    BELLS.forEach((bell, i) => {
      if (!strike.bells.includes(bell.id)) return;
      if (calm.current) chime.strike(bell.note, 0.7, 0);
      else swings.current[i]?.ring(levels.current[bell.id]);
    });
    wake.current();
  }, [strike, chime]);

  const pull = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    h.moved = Math.max(h.moved, Math.hypot(e.clientX - h.x, e.clientY - h.y));
    if (h.moved < 5 || calm.current) return;
    const wide = e.currentTarget.getBoundingClientRect().width;
    const lean = Math.max(-1, Math.min(1, ((e.clientX - h.x) / wide) * 1.15));
    dragged.current = true;
    swings.current[h.i].hold(lean);
    wake.current();
  };
  const drop = () => {
    if (hand.current) swings.current[hand.current.i].let();
    hand.current = null;
    wake.current();
  };

  return (
    <div className={s.board}>
      <Paints />
      <ul ref={list} className={s.bells}>
        {BELLS.map((bell, i) => (
          <li key={bell.id} style={{ "--tie": `var(--${bell.id})` } as CSSProperties}>
            <button
              type="button"
              aria-pressed={chosen === bell.id}
              data-dim={chosen !== null && chosen !== bell.id}
              data-rang={strike.bells.includes(bell.id)}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                dragged.current = false;
                hand.current = { id: e.pointerId, i, x: e.clientX, y: e.clientY, moved: 0 };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={pull}
              onPointerUp={drop}
              onPointerCancel={drop}
              onClick={() => {
                if (dragged.current) {
                  dragged.current = false;
                  return;
                }
                swings.current[i].level = 1;
                swings.current[i].nudge(1.6);
                wake.current();
                onChoose(bell.id);
              }}
            >
              <Drawing id={bell.id} />
              <span className={s.name}>
                {bell.name}
                {unread[bell.id] > 0 && (
                  <b>
                    {unread[bell.id]}
                    <span className={s.hidden}> new</span>
                  </b>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
