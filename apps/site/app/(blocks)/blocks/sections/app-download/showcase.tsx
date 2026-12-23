"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./app-download.module.css";
import { Phone } from "./phone";

const scenes = [
  {
    label: "Read the tide",
    text: "High, low and the calm hour in between, for the beach you actually use.",
  },
  {
    label: "Find a way in",
    text: "Slipways, steps and soft sand, marked by people who swim there.",
  },
  {
    label: "Keep your swims",
    text: "Minutes in, water temperature, how it felt. That is the whole log.",
  },
];

/** Static 21x21 pattern: three finder squares and a fixed bit sequence. It is a drawing, not a real code. */
const qr = (() => {
  let d = "";
  let bits = 0x5a3c9;
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      bits = ((bits * 1103 + 12345) >>> 0) % 1048573;
      if (!inFinder(x, y) && bits % 100 < 48) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  for (const [x, y] of [
    [0, 0],
    [14, 0],
    [0, 14],
  ]) {
    d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  }
  return d;
})();

export function Showcase({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [lifted, setLifted] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) setAuto(false);
    // The layers leave the glass once the phone is nearly upright.
    const t = setTimeout(() => setLifted(true), still ? 0 : 950);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => {
      clearTimeout(t);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={root}
      className={s.stage}
      data-paused={!visible || undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !tilt.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        tilt.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        tilt.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }}
      onPointerLeave={() => {
        tilt.current?.style.setProperty("--px", "0");
        tilt.current?.style.setProperty("--py", "0");
      }}
    >
      <div className={s.head}>
        {children}
        <ul className={s.scenes}>
          {scenes.map((it, i) => (
            <li key={it.label} data-active={i === active || undefined} className={s.scene}>
              <span className={s.track} aria-hidden="true">
                <span
                  className={s.bar}
                  data-auto={auto || undefined}
                  onAnimationEnd={() => setActive((a) => (a + 1) % scenes.length)}
                />
              </span>
              <button
                type="button"
                aria-expanded={i === active}
                aria-controls={`app-scene-${i}`}
                onClick={() => {
                  setAuto(false);
                  setActive(i);
                }}
              >
                {it.label}
              </button>
              <div id={`app-scene-${i}`} className={s.sceneText} aria-hidden={i !== active}>
                <p>{it.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.scenery} aria-hidden="true">
        <div ref={tilt} className={s.tilt} style={{ "--px": 0, "--py": 0 } as CSSProperties}>
          <Phone scene={lifted ? active : -1} />
        </div>
      </div>

      <div className={s.get}>
        <svg className={s.qr} viewBox="-2 -2 25 25" aria-hidden="true">
          <path d={qr} fill="currentColor" fillRule="evenodd" />
        </svg>
        <a href="#ios" className={s.store}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6.5" y="2.5" width="11" height="19" rx="3" fill="none" stroke="currentColor" />
            <path d="M10.5 5h3" stroke="currentColor" strokeLinecap="round" />
          </svg>
          <span>
            <small>Download for</small>iPhone
          </span>
        </a>
        <a href="#android" className={s.store}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M6 4.6v14.8c0 .8.9 1.3 1.6.9l12-7.4a1 1 0 0 0 0-1.8l-12-7.4c-.7-.4-1.6.1-1.6.9z"
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            <small>Download for</small>Android
          </span>
        </a>
      </div>
    </div>
  );
}
