"use client";

import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./realestate.module.css";

const links = [
  ["Houses", "#houses"],
  ["A night in", "#night"],
  ["About", "#about"],
  ["Viewings", "#viewing"],
];

const START = 17 * 60 + 40;
const LENGTH = 230;
const clock = (t: number) => {
  const m = START + Math.round((t * LENGTH) / 5) * 5;
  return `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`;
};
const ramp = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
/** When each part of the house switches on, as a share of the evening. */
const LAMPS = [
  ["garden", 0.26],
  ["down", 0.42],
  ["up", 0.6],
] as const;

const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 61.803) % 100,
  y: (i * i * 7.31 + i * 13) % 62,
  r: 0.5 + ((i * 37) % 10) / 12,
}));

/** The header, and the hero house whose evening runs with the scroll and with the slider. */
export function Dusk() {
  const card = useRef<HTMLElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const label = useRef<HTMLOutputElement>(null);
  const setHand = useRef<(t: number) => void>(() => {});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hand = still ? 0.5 : 0;
    let shown = hand;
    let frame = 0;
    let touched = false;
    const scrolled = () =>
      still ? 0 : Math.min(1, Math.max(0, (scrollY - 20) / (el.offsetHeight * 0.55)));
    const goal = () => hand + (1 - hand) * scrolled();
    const paint = () => {
      const t = shown;
      el.style.setProperty("--night", ramp(t, 0.22, 0.85).toFixed(3));
      el.style.setProperty("--stars", ramp(t, 0.6, 1).toFixed(3));
      el.style.setProperty("--sink", ramp(t, 0.05, 1).toFixed(3));
      for (const [name, at] of LAMPS) el.toggleAttribute(`data-${name}`, t >= at);
      if (range.current) {
        range.current.value = String(Math.round(t * 100));
        range.current.setAttribute("aria-valuetext", clock(t));
        range.current.style.setProperty("--fill", `${t * 100}%`);
      }
      if (label.current) label.current.textContent = clock(t);
    };
    const tick = () => {
      const d = goal() - shown;
      shown = Math.abs(d) < 0.002 || still ? goal() : shown + d * 0.11;
      paint();
      frame = shown === goal() ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(tick);
    };
    setHand.current = (t) => {
      touched = true;
      const p = scrolled();
      hand = p > 0.98 ? t : Math.max(0, (t - p) / (1 - p));
      wake();
    };
    paint();
    // The garden lamps come on by themselves, so the slider explains itself.
    const hint = setTimeout(() => {
      if (touched || still) return;
      hand = 0.3;
      wake();
    }, 1100);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      clearTimeout(hint);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <section className={s.hero} id="top" ref={card} aria-label="Vesper">
      <div className={s.sky} aria-hidden>
        {/* Sky: Unsplash 1775589805702-1bc62e544d9b, graded */}
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img src="/blocks/realestate/sky.webp" alt="" width={1600} height={733} />
        <svg className={s.stars} aria-hidden>
          {STARS.map((p) => (
            <circle key={p.x} cx={`${p.x}%`} cy={`${p.y}%`} r={p.r} />
          ))}
        </svg>
      </div>

      <p className={s.word} aria-hidden>
        <span>VESPER</span>
      </p>

      {/* House: Unsplash 1748063578185-3d68121b11ff, cut out, with its lamps masked into layers */}
      <div className={s.scene}>
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img
          src="/blocks/realestate/house.webp"
          alt="A white two-storey modern house with glass corners, seen from the garden path at sunset"
          width={2000}
          height={1383}
          fetchPriority="high"
        />
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img
          className={s.dark}
          src="/blocks/realestate/house.webp"
          alt=""
          width={2000}
          height={1383}
        />
        {LAMPS.map(([name]) => (
          // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
          <img
            key={name}
            className={s[name]}
            src={`/blocks/realestate/lit-${name}.webp`}
            alt=""
            width={1600}
            height={1107}
          />
        ))}
      </div>

      <header className={s.header}>
        <a className={s.logo} href="#top">
          Vesper
        </a>
        <nav id="vesper-nav" className={s.nav} data-open={open} aria-label="Main">
          {links.map(([name, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {name}
            </a>
          ))}
        </nav>
        <a className={s.call} href="tel:+351210000140" aria-label="Call +351 21 000 0140">
          <Phone aria-hidden />
          <span>+351 21 000 0140</span>
        </a>
        <button
          type="button"
          className={s.menu}
          aria-expanded={open}
          aria-controls="vesper-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </header>

      <div className={s.heroFoot}>
        <h1>
          Houses, shown
          <br />
          after sunset
        </h1>
        <div className={s.time}>
          <label htmlFor="vesper-time">Move the evening along</label>
          <output ref={label} htmlFor="vesper-time">
            {clock(0)}
          </output>
          <input
            ref={range}
            id="vesper-time"
            type="range"
            min={0}
            max={100}
            defaultValue={0}
            style={{ "--fill": "0%" } as CSSProperties}
            onChange={(e) => setHand.current(Number(e.target.value) / 100)}
          />
        </div>
        <a className={s.discover} href="#houses">
          See the houses
          <span>
            <ArrowUpRight aria-hidden />
          </span>
        </a>
      </div>
    </section>
  );
}
