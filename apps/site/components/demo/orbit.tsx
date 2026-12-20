"use client";

import { ArrowRight, Maximize2, X } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Orbit: a studio hero on a white page. One short sentence in the middle, and around it thirty
 * small oval project thumbnails on a two-armed spiral that turns slowly and draws inward. The
 * outermost ones smear into coloured motion-blur streaks. Hover one and the spiral holds still.
 */

const CSS = `
.orbit-item { position: absolute; left: 0; top: 0; will-change: transform, opacity; }
.orbit-hit { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); padding: 6px; cursor: pointer; border-radius: 999px; }
.orbit-hit:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.orbit-zoom { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
.orbit-hit:hover .orbit-zoom, .orbit-hit:focus-visible .orbit-zoom { transform: scale(2.3); }
.orbit-rot { position: relative; transform-origin: 50% 50%; }
.orbit-photo { position: relative; border-radius: 50%; box-shadow: inset 0 0 0 0.5px rgba(0,0,0,0.25); }
.orbit-streak { position: absolute; left: 30%; top: 50%; height: 78%; transform: translateY(-50%); border-radius: 999px; filter: blur(3px); pointer-events: none; }
.orbit-cap { position: absolute; left: 50%; top: 100%; transform: translate(-50%, 4px); opacity: 0; white-space: nowrap; pointer-events: none; transition: opacity 240ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1); }
.orbit-hit:hover ~ .orbit-cap, .orbit-hit:focus-visible ~ .orbit-cap { opacity: 1; transform: translate(-50%, 34px); }
@keyframes orbit-rise { from { opacity: 0; transform: translateY(10px); filter: blur(4px); } }
.orbit-rise { animation: orbit-rise 900ms cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--drape-index, 0) * 110ms); }
.orbit-item:has(.orbit-hit:hover), .orbit-item:has(.orbit-hit:focus-visible) { z-index: 5; }
@keyframes orbit-open { from { opacity: 0; transform: translateY(6px) scale(0.97); } }
.orbit-open { animation: orbit-open 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .orbit-rise, .orbit-open { animation: none; }
  .orbit-zoom, .orbit-cap { transition: none; }
}
`;

/* Tiny "photos": stone, cobalt, rust, olive, cream, smoke. */
const PHOTOS = [
  "radial-gradient(circle at 32% 28%, #b9b7ae 0 6%, #6d6b63 22%, #2a2925 58%, #0f0f0d 100%)",
  "radial-gradient(circle at 40% 35%, #9fb4ff 0 4%, #2f4bff 28%, #13207a 64%, #070b2b 100%)",
  "radial-gradient(circle at 62% 30%, #f0a173 0 5%, #b5532a 30%, #5e230c 66%, #250c03 100%)",
  "radial-gradient(circle at 35% 40%, #c9c58e 0 6%, #8c8a5a 30%, #4a4828 66%, #1f1e10 100%)",
  "radial-gradient(circle at 50% 30%, #fffaf0 0 10%, #efe6cf 36%, #b8a888 74%, #7a6c52 100%)",
  "radial-gradient(circle at 45% 55%, #f2f2ef 0 8%, #a9a9a4 34%, #55554f 70%, #1d1d1a 100%)",
  "linear-gradient(135deg, #1a1a18 0 30%, #d8d6cf 31% 36%, #2b2a26 37% 100%)",
  "radial-gradient(circle at 30% 70%, #d9a47a 0 8%, #7a4a2b 36%, #2e1a0e 72%, #120a05 100%)",
];
const TAILS = [
  "#5b6cff, #ffd23f 45%, #ff6a2b 70%, transparent",
  "#ff6a2b, #ffcf33 40%, #6b7dff 72%, transparent",
  "#8a5bff, #3fa8ff 45%, #ffe27a 72%, transparent",
];

const PROJECTS = [
  ["Halvor Ceramics", "2026"],
  ["Northfield Archive", "2025"],
  ["Mesa Optics", "2026"],
  ["Tarn & Co.", "2024"],
  ["Basalt Records", "2025"],
  ["Linden School", "2026"],
  ["Okra Kitchen", "2023"],
  ["Pell Bicycles", "2025"],
  ["Quarry Hotel", "2024"],
  ["Ferro Lighting", "2026"],
  ["Sable Press", "2025"],
  ["Wend Outdoor", "2023"],
  ["Ivo Studio", "2024"],
  ["Coastline Trust", "2026"],
  ["Marrow Wine", "2025"],
];

const COUNT = 30;
const ARMS = 2;
const PER_ARM = COUNT / ARMS;
const TURNS = 1.2;
const CYCLE_MS = 52000;

const r2 = (v: number) => Math.round(v * 100) / 100;
const frac = (v: number) => v - Math.floor(v);

/** Where thumbnail i sits at phase t in a w×h frame. */
function place(i: number, t: number, w: number, h: number) {
  const arm = i % ARMS;
  const k = Math.floor(i / ARMS);
  const s = frac(k / PER_ARM + t);
  const theta = s * Math.PI * 2 * TURNS + arm * Math.PI + 0.6;
  const r = 0.14 + 0.94 * s;
  const ry = h * 0.5;
  const rx = Math.min(w * 0.52, ry * 1.75);
  const dx = Math.cos(theta) * r * rx;
  const dy = Math.sin(theta) * r * ry;
  const stretch = Math.min(1, Math.max(0, (s - 0.74) / 0.26));
  let alpha = 1;
  if (s < 0.22) alpha = Math.max(0, (s - 0.08) / 0.14);
  if (s > 0.975) alpha = (1 - s) / 0.025;
  return {
    x: r2(w / 2 + dx),
    y: r2(h / 2 + dy),
    angle: r2((Math.atan2(dy, dx) * 180) / Math.PI),
    size: r2(0.5 + 0.7 * s),
    stretch: r2(stretch),
    alpha: r2(alpha),
  };
}

function Thumb({
  i,
  register,
}: {
  i: number;
  register: (i: number, el: HTMLElement | null) => void;
}) {
  const notify = useContext(NotifyContext);
  const p = place(i, 0, 1000, 608);
  const [name, year] = PROJECTS[i % PROJECTS.length];
  return (
    <div
      ref={(el) => register(i, el)}
      className="orbit-item"
      style={{ transform: `translate3d(${p.x}px, ${p.y}px, 0)`, opacity: p.alpha }}
    >
      <button
        type="button"
        aria-label={`${name}, ${year}`}
        className="orbit-hit"
        data-orbit-hit
        onClick={() => notify(`${name} — case study opens next week`)}
      >
        <span className="orbit-zoom block">
          <span
            className="orbit-rot block"
            data-orbit-rot
            style={{ transform: `rotate(${p.angle}deg) scale(${p.size})` }}
          >
            <span
              className="orbit-streak"
              data-orbit-streak
              style={{
                width: `${r2(100 + p.stretch * 320)}%`,
                opacity: p.stretch,
                background: `linear-gradient(90deg, ${TAILS[i % TAILS.length]})`,
              }}
            />
            <span
              className="orbit-photo block h-[var(--orbit-h)] w-[var(--orbit-w)]"
              data-orbit-photo
              style={{
                background: PHOTOS[(i * 5) % PHOTOS.length],
                transform: `scaleX(${r2(1 + p.stretch * 1.3)})`,
              }}
            />
          </span>
        </span>
      </button>
      <span className="orbit-cap rounded-full bg-foreground px-2 py-0.5 text-[10px] leading-4 text-background">
        {name} <span className="font-mono opacity-60">{year}</span>
      </span>
    </div>
  );
}

function Spiral() {
  const frame = useRef<HTMLDivElement>(null);
  const items = useRef<Array<HTMLElement | null>>([]);
  const paused = useRef(false);
  const register = (i: number, el: HTMLElement | null) => {
    items.current[i] = el;
  };

  useEffect(() => {
    const root = frame.current;
    if (!root) return;
    let w = root.clientWidth || 1000;
    let h = root.clientHeight || 608;
    const ro = new ResizeObserver(() => {
      w = root.clientWidth;
      h = root.clientHeight;
      draw();
    });
    ro.observe(root);

    let elapsed = 0;
    let last = performance.now();
    let raf = 0;

    function draw() {
      const t = -elapsed / CYCLE_MS;
      items.current.forEach((el, i) => {
        if (!el) return;
        const p = place(i, t, w, h);
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        el.style.opacity = String(p.alpha);
        el.style.pointerEvents = p.alpha < 0.4 ? "none" : "";
        const rot = el.querySelector<HTMLElement>("[data-orbit-rot]");
        const streak = el.querySelector<HTMLElement>("[data-orbit-streak]");
        const photo = el.querySelector<HTMLElement>("[data-orbit-photo]");
        if (rot) rot.style.transform = `rotate(${p.angle}deg) scale(${p.size})`;
        if (streak) {
          streak.style.width = `${100 + p.stretch * 320}%`;
          streak.style.opacity = String(p.stretch);
        }
        if (photo) photo.style.transform = `scaleX(${1 + p.stretch * 1.3})`;
      });
    }

    const still =
      root.closest("[data-still]") !== null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    draw();
    if (!still) {
      const tick = (now: number) => {
        const dt = Math.min(64, now - last);
        last = now;
        if (!paused.current) {
          elapsed += dt;
          draw();
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    const hold = (e: Event) => {
      if ((e.target as HTMLElement).closest?.("[data-orbit-hit]")) paused.current = true;
    };
    const release = (e: Event) => {
      if ((e.target as HTMLElement).closest?.("[data-orbit-hit]")) paused.current = false;
    };
    root.addEventListener("pointerover", hold);
    root.addEventListener("pointerout", release);
    root.addEventListener("focusin", hold);
    root.addEventListener("focusout", release);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointerover", hold);
      root.removeEventListener("pointerout", release);
      root.removeEventListener("focusin", hold);
      root.removeEventListener("focusout", release);
    };
  }, []);

  return (
    <div
      ref={frame}
      className="absolute inset-0 [--orbit-h:18px] [--orbit-w:24px] @2xl:[--orbit-h:27px] @2xl:[--orbit-w:36px]"
    >
      {Array.from({ length: COUNT }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed set of thumbnails
        <Thumb key={i} i={i} register={register} />
      ))}
    </div>
  );
}

const MENU = ["Work", "Studio", "Journal", "Contact"];

export function OrbitShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [menu, setMenu] = useState(false);
  const [talk, setTalk] = useState(false);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="orbit-css" precedence="medium">
        {CSS}
      </style>

      <Spiral />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-5 @2xl:p-6">
        <p className="pointer-events-auto font-heading text-[17px] leading-[0.92] font-semibold tracking-[-0.03em]">
          K7
          <br />
          26.
        </p>
        <div className="pointer-events-auto relative">
          <button
            type="button"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
            className="drape-press flex h-7 items-center gap-2.5 rounded-full bg-secondary px-3 text-[11px] font-medium text-secondary-foreground"
          >
            {menu ? "Close" : "Menu"}
            {menu ? <X className="size-3" /> : <Maximize2 className="size-3" />}
          </button>
          {menu ? (
            <nav className="orbit-open absolute top-9 right-0 w-40 rounded-[var(--radius-lg)] border bg-card p-1.5 shadow-sm">
              {MENU.map((m, i) => (
                <a
                  key={m}
                  href={`#${m.toLowerCase()}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMenu(false);
                  }}
                  className="flex items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 text-sm hover:bg-muted"
                >
                  {m}
                  <span className="font-mono text-[10px] text-muted-foreground">0{i + 1}</span>
                </a>
              ))}
            </nav>
          ) : null}
        </div>
      </header>

      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center px-6">
        <div className="pointer-events-auto flex max-w-[17rem] flex-col items-center text-center @2xl:max-w-[19rem]">
          <h1 className="orbit-rise font-heading text-[15px] leading-[1.25] font-semibold tracking-[-0.015em] @2xl:text-[17px]">
            We build websites for companies that make real things,{" "}
            <span className="text-muted-foreground">and want the page to feel the same.</span>
          </h1>
          {talk ? (
            <form
              key="form"
              onSubmit={(e) => e.preventDefault()}
              className="orbit-open mt-4 flex w-full items-center gap-1.5 rounded-full border bg-background p-1 pl-3"
            >
              <input
                type="email"
                // biome-ignore lint/a11y/noAutofocus: opened by an explicit click
                autoFocus
                placeholder="you@company.com"
                aria-label="Your email"
                className="h-7 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
              />
              <ActionButton
                size="sm"
                done="Sent"
                toast="Thanks. We answer every note within two days."
                className="h-7 rounded-full px-3 text-[11px]"
              >
                Send <ArrowRight className="size-3" />
              </ActionButton>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setTalk(true)}
              className="orbit-rise drape-press mt-4 h-7 rounded-full bg-primary px-3.5 text-[11px] font-medium text-primary-foreground"
              style={at(3)}
            >
              Let&rsquo;s talk
            </button>
          )}
        </div>
      </div>

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-5 font-mono text-[10px] text-muted-foreground @2xl:p-6">
        <span>Selected work · 30 projects</span>
        <span className="hidden @xl:inline">Copenhagen · 55.67° N</span>
      </footer>
    </div>
  );
}
