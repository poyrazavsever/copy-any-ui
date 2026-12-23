"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import s from "./saas.module.css";

/** Programs a club ends up with. They all go into the laptop. */
const windows = [
  {
    x: 40,
    y: 206,
    title: "RotaMole",
    fill: "sky",
    art: "M20 66c10-26 22-26 32 0s22 26 32 0 18-22 24-10",
  },
  {
    x: 118,
    y: 66,
    title: "CashCub",
    fill: "sun",
    art: "M64 34a20 20 0 1 0 .1 0M64 44v22M56 50h13M56 60h13",
  },
  { x: 262, y: 6, title: "FormFerret", fill: "coral", art: "M34 36h60M34 50h60M34 64h34" },
  {
    x: 430,
    y: 46,
    title: "MailMoth",
    fill: "pink",
    art: "M64 54c-14-22-36-18-34 2 2 14 22 14 34-2 12 16 32 16 34 2 2-20-20-24-34-2v16",
  },
  { x: 520, y: 172, title: "KeyKite", fill: "dark", art: "M40 62 64 34l24 28-24 12zM64 74v12" },
];

/** A desk that clears itself as it moves up the screen; the two buttons do the same by hand. */
export function Office() {
  const svg = useRef<SVGSVGElement>(null);
  const goal = useRef(0);
  const forced = useRef<number | null>(null);
  const kick = useRef<() => void>(() => {});
  const [tidy, setTidy] = useState(false);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let now = 0;
    let frame = 0;
    let last = 0;
    const paint = () => {
      el.style.setProperty("--t", now.toFixed(4));
      setTidy(now > 0.55);
    };
    const tick = (t: number) => {
      // Same pace on any screen, whatever its frame rate.
      const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
      last = t;
      now += (goal.current - now) * (1 - Math.exp(-dt * 5.5));
      if (Math.abs(goal.current - now) < 0.001) now = goal.current;
      paint();
      frame = now === goal.current ? 0 : requestAnimationFrame(tick);
      if (!frame) last = 0;
    };
    const read = () => {
      const r = el.getBoundingClientRect();
      const mid = (r.top + r.height / 2) / innerHeight;
      goal.current = forced.current ?? Math.min(1, Math.max(0, (0.72 - mid) / 0.34));
      if (still) {
        now = goal.current > 0.5 ? 1 : 0;
        paint();
      } else if (!frame && goal.current !== now) frame = requestAnimationFrame(tick);
    };
    kick.current = read;
    read();
    const onScroll = () => {
      // Scrolling on takes the wheel back from the buttons.
      if (forced.current === null) read();
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) forced.current = null;
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const force = useCallback((v: number) => {
    forced.current = v;
    kick.current();
  }, []);

  return (
    <section className={s.office} id="office" aria-labelledby="office-title">
      <div className={s.officeText}>
        <h2 id="office-title">Fewer windows, less paper, home by six</h2>
        <p>
          Most clubs run on five programs that do not talk to each other, and one person who does
          the talking for them. That person has a job, a family and a boat to row.
        </p>
        <p>
          Gatepost puts the five in one place. Change a name once and the invoice, the mailing list
          and the door all know.
        </p>
        <fieldset className={s.switch}>
          <legend className={s.srOnly}>Show the desk</legend>
          <button type="button" aria-pressed={!tidy} onClick={() => force(0)}>
            Before
          </button>
          <button type="button" aria-pressed={tidy} onClick={() => force(1)}>
            With Gatepost
          </button>
        </fieldset>
      </div>

      <svg
        ref={svg}
        className={s.desk}
        viewBox="0 0 700 690"
        role="img"
        aria-label={
          tidy
            ? "A club secretary with a coffee at a clean desk"
            : "A club secretary behind a desk, surrounded by open programs and loose paper"
        }
      >
        <path
          className={s.floor}
          d="M96 566l60-10-18-9 90-6 260-3 92 9 84 2-22 11 34 8-46 14 12 12-88 8-26 13-150 6-190-9 22-12-92-6 20-13z"
        />

        {windows.map((w, i) => (
          <g
            key={w.title}
            className={s.popup}
            style={
              {
                "--dx": `${386 - (w.x + 70)}px`,
                "--dy": `${400 - (w.y + 50)}px`,
                "--i": i,
                transformOrigin: `${w.x + 70}px ${w.y + 50}px`,
              } as CSSProperties
            }
          >
            <g transform={`translate(${w.x} ${w.y})`}>
              <rect className={s.sheet} width="140" height="100" rx="3" />
              <path data-fill={w.fill} d="M4 24h132v72H4z" />
              <path d="M0 21h140" />
              <circle className={s.solid} cx="11" cy="11" r="3" />
              <circle className={s.solid} cx="21" cy="11" r="3" />
              <circle className={s.solid} cx="31" cy="11" r="3" />
              <text x="133" y="16" textAnchor="end">
                {w.title}
              </text>
              <path className={s.art} data-light={w.fill === "dark" || undefined} d={w.art} />
            </g>
          </g>
        ))}

        {/* Chair */}
        <path className={s.white} d="M470 330c30-12 58 4 60 40l4 92c0 14-8 20-20 20h-46z" />
        <path d="M452 500v52M452 552l-46 30M452 552l48 28M452 552v36" />
        <circle className={s.white} cx="404" cy="588" r="8" />
        <circle className={s.white} cx="502" cy="586" r="8" />
        <circle className={s.white} cx="452" cy="596" r="8" />

        {/* Legs and shoes */}
        <path
          className={s.solid}
          d="M340 458h130c14 0 18 12 16 26-3 22-20 30-46 30h-16l-8 96h-52l-4-92-2 2-10 92h-46l2-118c0-24 14-36 36-36z"
        />
        <path className={s.white} d="M262 612h46v20h-72c-8 0-10-6-4-10 10-6 22-4 30-10z" />
        <path className={s.white} d="M368 612h50v20h-78c-8 0-10-6-4-10 10-6 24-4 32-10z" />

        {/* Body */}
        <path
          className={s.white}
          d="M372 268c-34 10-50 34-54 72l-10 74c-2 22 4 46 14 60h150c16-40 24-96 18-146-4-34-20-54-52-62z"
        />
        <path d="M398 282c-8 44-10 100-6 160M350 356c4 22 2 44-4 64" />
        {[320, 356, 392].map((y) => (
          <circle key={y} className={s.solid} cx="403" cy={y} r="2.6" />
        ))}

        {/* Head: turns from the screens to the coffee */}
        <g className={s.head}>
          <path
            className={s.skin}
            d="M382 236l-2 34c12 20 40 20 54-2l-2-56c0-40-20-62-48-62-26 0-42 20-42 46 0 8-2 14-8 24-4 6-2 10 6 10-1 20 14 28 42 6z"
          />
          <path
            className={s.solid}
            d="M336 184c-6-34 18-60 54-58 40 2 60 32 56 70-2 22-10 36-18 46-6-6-8-14-8-24-2-4-2-8-2-12-20 0-34-10-40-26-10 8-24 10-42 4z"
          />
          <path className={s.skin} d="M416 204c10-6 18 0 16 10s-10 14-17 9z" />
          <circle className={s.solid} cx="357" cy="202" r="4" />
          <path className={s.brow} d="M344 188l18 3" />
          <path className={s.frown} d="M349 238q8-7 17-2" />
          <path className={s.smile} d="M348 230q8 11 20 5" />
          <path className={s.white} d="M380 262l-22 12 22 20 18-14 22 14 20-24-18-10-24 20z" />
        </g>

        {/* Desk */}
        <path
          className={s.white}
          d="M196 470h14v176h-14zM566 458h14v140h-14zM286 494h15v182h-15z"
        />
        <path className={s.white} d="M176 458 520 432l84 24-316 40z" />
        <path className={s.white} d="M176 458v14l112 38 316-42v-12l-316 40z" />

        {/* Paper: loose around the desk, then one pile */}
        {[
          { x: -120, y: 60, r: -24 },
          { x: 262, y: 96, r: 20 },
          { x: 196, y: 158, r: -14 },
          { x: -60, y: 168, r: 30 },
        ].map((p, i) => (
          <g
            key={p.x}
            className={s.paper}
            style={
              {
                "--x": `${p.x}px`,
                "--y": `${p.y}px`,
                "--r": `${p.r}deg`,
                "--i": i,
              } as CSSProperties
            }
          >
            <path className={s.sheet} d="M222 451l52-5 26 9-56 7z" />
            <path className={s.thin} d="M242 452l28-3M250 456l30-4" />
          </g>
        ))}

        {/* Laptop, seen from behind, and the arms around it */}
        <path className={s.white} d="M330 468l130-14 24 8-138 18z" />
        <path className={s.white} d="M346 480l-14-86c-1-6 2-9 8-10l128-15c6-1 9 2 10 7l12 86z" />
        <circle className={s.solid} cx="411" cy="426" r="7" />
        <path
          className={s.white}
          d="M322 312c-28 26-42 66-46 108-1 12 6 20 18 22l28 4 8-26-14-6 20-46"
        />
        <path className={s.skin} d="M322 446c10-6 24-4 32 4 6 6 0 12-8 10l-26-2z" />
        <path className={s.white} d="M480 320c26 20 36 52 32 84-1 14-10 22-22 24l-10 2" />
        <path
          className={s.skin}
          d="M486 404c-10-4-20 0-22 8-1 8 4 16 14 18 12 1 18-6 16-16-1-5-4-8-8-10z"
        />

        {/* Plant */}
        <g transform="translate(540 392)">
          <g className={s.leaves}>
            <path
              className={s.solid}
              d="M0 14c-6-30-22-54-34-66 20 6 34 26 38 46-2-34-8-62-14-84 16 18 24 50 24 80 6-26 16-52 34-68-6 20-18 48-24 72 10-18 24-32 42-38-18 14-34 36-42 58z"
            />
          </g>
          <path className={s.white} d="M-22 12h52l-6 44c-1 6-4 8-10 8H-6c-6 0-9-2-10-8z" />
        </g>

        {/* Mug: on the floor with its coffee, or on the desk */}
        <path
          className={s.puddle}
          d="M70 640c12-10 40-4 60-8 16-2 34 2 30 12-6 12-34 8-52 12-20 4-50-4-38-16z"
        />
        <g className={s.mug}>
          <path className={s.white} d="M236 420c-14-4-16 20 2 20" />
          <path className={s.white} d="M234 410h34v36c0 6-4 9-10 9h-14c-6 0-10-3-10-9z" />
          <ellipse className={s.solid} cx="251" cy="411" rx="17" ry="5" />
          <path className={s.steam} d="M246 398c-6-8 6-12 0-22M258 398c-6-8 6-12 0-22" />
        </g>
      </svg>
    </section>
  );
}
