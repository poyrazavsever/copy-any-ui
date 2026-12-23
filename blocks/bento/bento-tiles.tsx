"use client";

import { type ReactNode, type Ref, useEffect, useRef } from "react";
import s from "./bento.module.css";

const rows = [
  ["Bakeries", "Barbers", "Florists", "Repair shops", "Bookshops", "Cafés", "Dentists"],
  ["Framers", "Greengrocers", "Studios", "Launderettes", "Butchers", "Galleries", "Tailors"],
];
const dark = new Set(["Barbers", "Cafés", "Launderettes"]);

const WIND = 72.4;
/** Needle angle in degrees from "straight up", for a share of 0 to 100. */
const angle = (share: number) => 4 + share * 0.79;
const ticks = Array.from({ length: 19 }, (_, i) => ({ at: (i / 18) * 100, i }));

const easeOut = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Runs `play` when the tile scrolls in, then again on hover, focus or tap. Never restarts a run in progress. */
function usePlay(play: (el: HTMLElement) => (() => void) | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(play);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    const run = () => {
      if (el.getAnimations({ subtree: true }).some((a) => a.id === "play")) return;
      stop?.();
      stop = latest.current(el);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    el.addEventListener("pointerenter", run);
    el.addEventListener("pointerdown", run);
    return () => {
      io.disconnect();
      stop?.();
      el.removeEventListener("pointerenter", run);
      el.removeEventListener("pointerdown", run);
    };
  }, []);
  return ref;
}

const animate = (
  el: Element | null,
  frames: Keyframe[],
  duration: number,
  easing = easeOut,
  delay = 0,
) => el?.animate(frames, { id: "play", duration, easing, delay, fill: "backwards" });

export function BentoTiles() {
  return (
    <div className={s.grid}>
      <Chips />
      <Gauge />
      <Direct />
      <Price />
    </div>
  );
}

function Tile({
  title,
  className,
  tileRef,
  children,
}: {
  title: ReactNode;
  className: string;
  tileRef: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  return (
    <div ref={tileRef} className={`${s.tile} ${className}`}>
      <h3 className={s.title}>{title}</h3>
      {children}
    </div>
  );
}

/** Two rows of chips drift past slowly; hovering brings them up to speed, leaving lets them coast back down. */
function Chips() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tracks = [...el.querySelectorAll<HTMLElement>("[data-track]")].map((t, i) =>
      t.animate(
        [
          { transform: `translateX(${i ? -50 : 0}%)` },
          { transform: `translateX(${i ? 0 : -50}%)` },
        ],
        { duration: 26000, iterations: Number.POSITIVE_INFINITY },
      ),
    );
    const idle = 0.28;
    let rate = idle;
    let goal = idle;
    let raf = 0;
    const ramp = () => {
      rate += (goal - rate) * 0.07;
      if (Math.abs(goal - rate) < 0.01) rate = goal;
      for (const t of tracks) t.playbackRate = rate;
      raf = rate === goal ? 0 : requestAnimationFrame(ramp);
    };
    const to = (v: number) => () => {
      goal = v;
      if (!raf) raf = requestAnimationFrame(ramp);
    };
    const fast = to(2.4);
    const slow = to(idle);
    for (const t of tracks) t.playbackRate = idle;
    const io = new IntersectionObserver(([e]) => {
      for (const t of tracks) e.isIntersecting ? t.play() : t.pause();
    });
    io.observe(el);
    el.addEventListener("pointerenter", fast);
    el.addEventListener("pointerleave", slow);
    el.addEventListener("pointercancel", slow);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      for (const t of tracks) t.cancel();
      el.removeEventListener("pointerenter", fast);
      el.removeEventListener("pointerleave", slow);
      el.removeEventListener("pointercancel", slow);
    };
  }, []);

  return (
    <Tile
      tileRef={ref}
      className={s.chipsTile}
      title={
        <>
          Power for the places
          <br />
          that open at seven
        </>
      }
    >
      <div className={s.rows}>
        {rows.map((row) => (
          <div key={row[0]} className={s.track} data-track>
            {[0, 1].map((copy) => (
              <ul key={copy} className={s.chips} aria-hidden={copy === 1}>
                {row.map((c) => (
                  <li key={c} data-dark={dark.has(c) || undefined}>
                    {c}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </Tile>
  );
}

/** The needle drops to zero, then swings up and overshoots like a real gauge; ticks and number follow it. */
function Gauge() {
  const ref = usePlay((el) => {
    const end = angle(WIND);
    const start = angle(0);
    // A lightly damped spring, sampled once, so needle, ticks and number share the same motion.
    const spring = (t: number) => 1 - Math.exp(-5.2 * t) * Math.cos(8.5 * t);
    const fall = 340;
    const total = 2100;
    const at = (ms: number) => {
      if (ms < fall) return (1 - (ms / fall) ** 2 * (3 - (2 * ms) / fall)) * WIND;
      return Math.max(0, WIND * spring(((ms - fall) / (total - fall)) * 1.5));
    };
    const n = 70;
    const frames = Array.from({ length: n + 1 }, (_, i) => {
      const share = i === n ? WIND : at((i / n) * total);
      return { transform: `rotate(${start + ((end - start) * share) / WIND}deg)` };
    });
    const swing = animate(el.querySelector("[data-needle]"), frames, total, "linear");
    animate(
      el.querySelector("[data-blades]"),
      [{ transform: "rotate(0deg)" }, { transform: "rotate(600deg)" }],
      total + 700,
      "cubic-bezier(0.2, 0.6, 0.2, 1)",
    );
    const out = el.querySelector<HTMLElement>("[data-value]");
    const marks = [...el.querySelectorAll<SVGElement>("[data-tick]")];
    const show = (share: number) => {
      if (out) out.textContent = `${share.toFixed(1)}%`;
      for (const m of marks) m.toggleAttribute("data-on", Number(m.dataset.tick) <= share);
    };
    let raf = 0;
    const follow = () => {
      const t = Number(swing?.currentTime ?? total);
      if (swing?.playState !== "running" || t >= total) return show(WIND);
      show(Math.min(100, at(t)));
      raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(raf);
      swing?.cancel();
      show(WIND);
    };
  });

  return (
    <Tile
      tileRef={ref}
      className={s.gaugeTile}
      title={
        <>
          Mostly wind,
          <br />
          and you can check
        </>
      }
    >
      <div className={s.pivot}>
        <svg viewBox="-200 -200 400 400" className={s.dial} aria-hidden="true">
          {ticks.map(({ at, i }) => (
            <line
              key={i}
              y1={-196}
              y2={-184}
              transform={`rotate(${angle(at)})`}
              data-tick={at}
              data-on={at <= WIND ? "" : undefined}
              className={s.tick}
            />
          ))}
          <g data-needle className={s.needle} style={{ transform: `rotate(${angle(WIND)}deg)` }}>
            <line y1={0} y2={-178} />
          </g>
        </svg>
        <span className={s.badge} aria-hidden="true">
          <svg viewBox="-24 -24 48 48" aria-hidden="true">
            <g data-blades className={s.blades}>
              {[0, 120, 240].map((r) => (
                <path
                  key={r}
                  d="M-1.8-3C-4.5-10-2-18 .6-21 1.8-14 2.4-8 1.8-3Z"
                  transform={`rotate(${r})`}
                />
              ))}
              <circle r="3.2" />
            </g>
          </svg>
        </span>
      </div>
      <p className={s.reading}>
        <span>Wind share now</span>
        {/* The live number is a flourish; the text below is what gets read out. */}
        <b aria-hidden="true" data-value>
          {WIND}%
        </b>
        <span className={s.srOnly}>{WIND}%</span>
      </p>
    </Tile>
  );
}

/** One unbroken line from the turbine to the shop: it draws, and the shop's light comes on when it lands. */
function Direct() {
  const ref = usePlay((el) => {
    const q = (n: string) => el.querySelector(`[data-${n}]`);
    const ease = "cubic-bezier(0.65, 0, 0.25, 1)";
    animate(q("wire"), [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 1000, ease, 180);
    animate(
      q("from"),
      [{ transform: "scale(1)" }, { transform: "scale(1.7)" }, { transform: "scale(1)" }],
      520,
    );
    animate(
      q("to"),
      [
        { transform: "scale(0.35)", offset: 0 },
        { transform: "scale(1.7)", offset: 0.45 },
        { transform: "scale(1)", offset: 1 },
      ],
      620,
      "ease-out",
      1060,
    );
    return undefined;
  });
  return (
    <Tile tileRef={ref} className={s.directTile} title="Nobody in between">
      <div className={s.wire}>
        <i data-from className={s.from} />
        <span>Our turbine</span>
        <i data-wire className={s.line} />
        <i data-to className={s.to} />
        <span>Your shop</span>
      </div>
    </Tile>
  );
}

/** The two tariffs race out from the left; ours stops early. */
function Price() {
  const ref = usePlay((el) => {
    const bars = el.querySelectorAll("[data-bar]");
    animate(
      bars[0],
      [{ clipPath: "inset(0 100% 0 0 round 99px)" }, { clipPath: "inset(0 0 0 0 round 99px)" }],
      900,
    );
    animate(
      bars[1],
      [{ clipPath: "inset(0 100% 0 0 round 99px)" }, { clipPath: "inset(0 0 0 0 round 99px)" }],
      1500,
    );
    const out = el.querySelector<HTMLElement>("[data-value]");
    const t0 = performance.now();
    let raf = 0;
    const count = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1500));
      if (out) out.textContent = `${Math.round(38 * (1 - (1 - p) ** 4))}`;
      if (p < 1) raf = requestAnimationFrame(count);
    };
    raf = requestAnimationFrame(count);
    return () => {
      cancelAnimationFrame(raf);
      if (out) out.textContent = "38";
    };
  });
  return (
    <Tile
      tileRef={ref}
      className={s.priceTile}
      title={
        <>
          One flat rate.
          <br />
          No small print to miss
        </>
      }
    >
      <dl className={s.bars}>
        <div data-bar className={s.ours}>
          <dt>Halden</dt>
          <dd>19p</dd>
        </div>
        <div data-bar className={s.theirs}>
          <dt>Standard shop tariff</dt>
          <dd>31p</dd>
        </div>
      </dl>
      <p className={s.big}>
        <span className={s.srOnly}>38% less per unit</span>
        <b aria-hidden="true">
          <span data-value>38</span>%
        </b>
        <span aria-hidden="true">Less per unit</span>
      </p>
    </Tile>
  );
}
