"use client";

import { ArrowRight } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./architect.module.css";
import { pavilion, tower } from "./sketches";

const kinds = ["A house", "A chapel", "Guest rooms", "Something else"];

/** Draws every stroke in turn when the drawing comes into view. Without the script it is simply there. */
function Sketch({ strokes, className }: { strokes: [string, number][]; className: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let running: Animation[] = [];
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        const paths = [...svg.querySelectorAll("path")];
        const step = 3200 / paths.length;
        running = paths.map((p, i) => {
          const len = p.getTotalLength();
          return p.animate(
            { strokeDasharray: [`${len} ${len}`, `${len} ${len}`], strokeDashoffset: [len, 0] },
            {
              delay: i * step,
              duration: 220 + Math.min(700, len * 1.6),
              easing: "cubic-bezier(0.4, 0, 0.3, 1)",
              fill: "backwards",
            },
          );
        });
      },
      { threshold: 0.12 },
    );
    seen.observe(svg);
    return () => {
      seen.disconnect();
      for (const a of running) a.cancel();
    };
  }, []);
  return (
    <svg ref={ref} className={className} viewBox="0 0 620 420" aria-hidden>
      {strokes.map(([d, w]) => (
        <path key={d} d={d} strokeWidth={w} />
      ))}
    </svg>
  );
}

export function Commission() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState("");
  const first = useRef<HTMLInputElement>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("name")));
  };

  return (
    <section
      className={s.commission}
      id="commission"
      data-open={open}
      aria-labelledby="commission-title"
    >
      <Sketch strokes={tower} className={s.tower} />
      <div className={s.commissionText}>
        <h2 id="commission-title">Bring us your ground</h2>
        <p>
          We take three a year. The first day on your ground costs €600 and you keep the drawings,
          whoever builds it.
        </p>
        {sent ? (
          <p className={s.thanks} role="status">
            Thank you, {sent}. One of us will call within the week to ask about the ground.
          </p>
        ) : (
          <>
            <button
              type="button"
              className={s.button}
              aria-expanded={open}
              aria-controls="commission-form"
              onClick={() => {
                setOpen(!open);
                if (!open) setTimeout(() => first.current?.focus({ preventScroll: true }), 60);
              }}
            >
              {open ? "Not now" : "Write to the studio"}
              <ArrowRight aria-hidden />
            </button>
            <div className={s.fold} data-open={open} id="commission-form" inert={!open}>
              <div>
                <form onSubmit={submit}>
                  <fieldset>
                    <legend>What should stand there?</legend>
                    {kinds.map((k, i) => (
                      <label key={k}>
                        <input type="radio" name="kind" value={k} defaultChecked={i === 0} />
                        <span>{k}</span>
                      </label>
                    ))}
                  </fieldset>
                  <label>
                    Name
                    <input ref={first} name="name" required autoComplete="name" />
                  </label>
                  <label>
                    Phone or email
                    <input name="contact" required />
                  </label>
                  <label>
                    Where is the ground?
                    <input name="place" required placeholder="Village, or a pin" />
                  </label>
                  <button type="submit" className={s.button}>
                    Send
                    <ArrowRight aria-hidden />
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
      <Sketch strokes={pavilion} className={s.pavilion} />
    </section>
  );
}
