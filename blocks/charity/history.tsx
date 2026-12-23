"use client";

import { useEffect, useRef } from "react";
import s from "./charity.module.css";

const years = [
  {
    year: "1987",
    title: "One pump, one Saturday",
    text: "Two farmers in Upper Sallow mend the green pump so the school can stay open.",
  },
  {
    year: "1996",
    title: "The smithy opens",
    text: "We buy a lathe and start casting the parts nobody sells any more.",
  },
  {
    year: "2009",
    title: "The long drought",
    text: "Eleven weeks without rain. Old wells come back into use, and so do we.",
  },
  {
    year: "2024",
    title: "A toolbox in every village",
    text: "Each repair now ends with a day of teaching and a box of spares.",
  },
];

const words = "Rope, bucket, patience.  ";

/** One petal of the asterisk, pointing up from the middle of a 400 unit square. */
const petal = "M163 200 147 28Q146 16 158 16H242Q254 16 253 28L237 200Z";
const petals = [0, 60, 120, 180, 240, 300];

/*
 * Two ribbons, drawn as thick strokes with the words set along the same curve.
 * They cross behind the flower. Narrow screens get a tighter pair.
 */
const wide = {
  box: "0 0 1360 460",
  a: "M-30 236C130 372 330 400 520 318S890 60 1130 74s200 60 262 96",
  b: "M-30 104C160 44 360 60 540 168s350 236 560 214 230-70 292-112",
};
const tall = {
  box: "0 0 390 460",
  a: "M-20 330C70 420 160 396 210 300S320 70 412 96",
  b: "M-20 110C60 50 150 90 200 210S330 420 412 352",
};

function Ribbons({ id, set, className }: { id: string; set: typeof wide; className: string }) {
  return (
    <svg viewBox={set.box} className={`${s.ribbons} ${className}`} aria-hidden="true">
      <defs>
        <path id={`${id}-a`} d={set.a} />
        <path id={`${id}-b`} d={set.b} />
      </defs>
      <g data-dark>
        <use href={`#${id}-b`} />
        <text dy="11">
          <textPath href={`#${id}-b`} data-run="-1" startOffset="-600">
            {words.repeat(14)}
          </textPath>
        </text>
      </g>
      <g>
        <use href={`#${id}-a`} />
        <text dy="11">
          <textPath href={`#${id}-a`} data-run="1" startOffset="-1100">
            {words.repeat(14)}
          </textPath>
        </text>
      </g>
    </svg>
  );
}

const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function History() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const flower = el.querySelector<HTMLElement>("[data-flower]");
    const parts = [...el.querySelectorAll<SVGPathElement>("[data-petal]")];
    const runs = [...el.querySelectorAll<SVGTextPathElement>("[data-run]")];
    const line = el.querySelector<HTMLElement>("[data-line]");
    const list = el.querySelector<HTMLElement>("ol");
    const items = [...el.querySelectorAll<HTMLElement>("ol > li")];
    if (!flower || !line || !list) return;
    let raf = 0;
    let seen = false;
    let now = -1;
    let bloom = 0;
    let drawn = 0;

    const aim = () => {
      const h = innerHeight;
      const f = flower.getBoundingClientRect();
      const l = list.getBoundingClientRect();
      return {
        run: (h - f.top) / (h + f.height),
        // Petals open while the flower climbs from the lower edge to the middle, and stay open.
        open: clamp((h * 0.98 - (f.top + f.height * 0.35)) / (h * 0.5)),
        time: clamp((h * 0.9 - l.top) / (h * 0.42)),
      };
    };
    const step = () => {
      const a = aim();
      now = now < 0 ? a.run : now + (a.run - now) * 0.14;
      bloom = Math.max(bloom, a.open);
      drawn = Math.max(drawn, a.time);
      for (const r of runs) {
        const way = Number(r.dataset.run);
        r.setAttribute(
          "startOffset",
          ((way > 0 ? -1100 : -600) + way * (now - 0.5) * 760).toFixed(1),
        );
      }
      parts.forEach((p, i) => {
        const t = ease(clamp((bloom - i * 0.12) / 0.38));
        p.style.transform = `rotate(${petals[i] - (1 - t) * 50}deg) scale(${(0.5 + t * 0.5).toFixed(4)})`;
      });
      line.style.transform = `scaleX(${drawn.toFixed(4)})`;
      items.forEach((it, i) => {
        it.toggleAttribute("data-lit", drawn > (i + 0.3) / items.length);
      });
      raf = seen && Math.abs(a.run - now) > 0.0004 ? requestAnimationFrame(step) : 0;
    };
    const queue = () => {
      if (!raf && seen) raf = requestAnimationFrame(step);
    };
    const see = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      queue();
    });
    see.observe(el);
    step();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      see.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section ref={root} className={s.history} id="history" aria-labelledby="history-title">
      <h2 id="history-title">Mending since the green pump</h2>
      <div className={s.knot}>
        <Ribbons id="rw" set={wide} className={s.wide} />
        <Ribbons id="rt" set={tall} className={s.tall} />
        <svg
          viewBox="0 0 400 400"
          className={s.flower}
          data-flower
          role="img"
          aria-label="An iron well pulley on a stone wall, cut in the shape of a six-petalled flower"
        >
          <defs>
            <clipPath id="petals">
              {petals.map((r) => (
                <path key={r} d={petal} data-petal style={{ transform: `rotate(${r}deg)` }} />
              ))}
            </clipPath>
          </defs>
          <image
            href="/blocks/charity/pulley.webp"
            width="400"
            height="400"
            clipPath="url(#petals)"
          />
        </svg>
      </div>
      <div className={s.timeline}>
        <i data-line aria-hidden="true" />
        <ol>
          {years.map((y) => (
            <li key={y.year} data-lit>
              <time dateTime={y.year}>{y.year}</time>
              <h3>{y.title}</h3>
              <p>{y.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
