"use client";

import { Fragment, useEffect, useRef } from "react";
import { days, rest, type Time } from "./data";
import s from "./festival.module.css";

/** Splits a name into letters that can grow like equaliser bars; read as one word by screen readers. */
function Bars({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      <span className={s.sr}>{text}</span>
      <span aria-hidden className={s.bars}>
        {text.split(" ").map((word) => (
          <span key={`${word}${n}`}>
            {[...word].map((ch) => (
              <i key={n++} data-bar>
                {ch}
              </i>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}

/** Letters near the pointer dip and bounce like level bars, each at its own tempo. */
function useEqualiser() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    type Bar = { el: HTMLElement; x: number; y: number; h: number; k: number; v: number };
    let bars: Bar[] = [];
    let raf = 0;
    let last = 0;
    const at = { x: 0, y: 0, on: false };

    const measure = () => {
      const base = root.getBoundingClientRect();
      const old = new Map(bars.map((b) => [b.el, b]));
      bars = [...root.querySelectorAll<HTMLElement>("[data-bar]")].map((el) => {
        const was = old.get(el);
        const k = was?.k ?? 1;
        const r = el.getBoundingClientRect();
        // undo the current stretch, which grows up from the baseline
        const h = r.height / k;
        return {
          el,
          x: r.left - base.left + r.width / 2,
          y: r.bottom - base.top - h / 2,
          h,
          k,
          v: was?.v ?? 0,
        };
      });
    };
    const step = (now: number) => {
      const dt = Math.min(now - last, 32) / 1000;
      last = now;
      let busy = at.on;
      bars.forEach((b, i) => {
        let to = 1;
        if (at.on) {
          const dx = (at.x - b.x) / (b.h * 1.15);
          const dy = (at.y - b.y) / (b.h * 0.85);
          const near = Math.exp(-dx * dx - dy * dy * dy * dy);
          if (near > 0.01) {
            const beat =
              -0.22 +
              0.36 * Math.sin(now * 0.011 + i * 1.9) +
              0.26 * Math.sin(now * 0.017 + i * 4.1);
            to = 1 + near * Math.min(0.12, 0.5 * beat);
          }
        }
        b.v += ((to - b.k) * 260 - b.v * 21) * dt;
        b.k += b.v * dt;
        if (Math.abs(b.k - 1) > 0.002 || Math.abs(b.v) > 0.02) {
          busy = true;
          b.el.style.transform = `scaleY(${b.k.toFixed(3)})`;
        } else if (b.el.style.transform) {
          b.k = 1;
          b.v = 0;
          b.el.style.transform = "";
        }
      });
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      if (!at.on) measure();
      const r = root.getBoundingClientRect();
      at.x = e.clientX - r.left;
      at.y = e.clientY - r.top;
      at.on = true;
      wake();
    };
    const leave = () => {
      at.on = false;
    };
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerdown", move);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointercancel", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointercancel", leave);
    };
  }, []);
  return ref;
}

export function Bill({ time, setTime }: { time: Time; setTime: (t: Time) => void }) {
  const stage = useEqualiser();
  const list = rest[time];
  return (
    <section id="line-up" className={s.bill} aria-labelledby="bill-title">
      <div className={s.billTop}>
        <h2 id="bill-title">Who plays when</h2>
        <div>
          <p>
            {time === "day"
              ? "The Clearing and The Lake play from noon to eleven. One headliner a day, always at golden hour."
              : "When the big stages go quiet, The Kiln and The Hollow open between the trees until five."}
          </p>
          <fieldset className={s.switch}>
            <legend className={s.sr}>Time of day</legend>
            {(["day", "night"] as const).map((t) => (
              <label key={t}>
                <input
                  type="radio"
                  name="bill-time"
                  checked={time === t}
                  onChange={() => setTime(t)}
                />
                {t === "day" ? "By day" : "After dark"}
              </label>
            ))}
          </fieldset>
        </div>
      </div>
      <div ref={stage} className={s.names}>
        <div key={time} className={s.change}>
          <ul className={s.heads}>
            {days.map((d) => (
              <li key={d.id}>
                <span className={s.when}>
                  {d.name} {d.date}
                </span>
                <h3>
                  <Bars text={time === "day" ? d.head : d.late} />
                </h3>
              </li>
            ))}
          </ul>
          {([list.mid, list.small] as const).map((names, i) => (
            <p key={names[0]} className={i ? s.small : s.mid}>
              {names.map((n, k) => (
                <Fragment key={n}>
                  <span className={s.name}>
                    <Bars text={n} />
                    {k < names.length - 1 && <b aria-hidden />}
                  </span>{" "}
                </Fragment>
              ))}
            </p>
          ))}
        </div>
      </div>
      <a href="#tickets" className={`${s.pill} ${s.solid}`}>
        Pick your days
      </a>
    </section>
  );
}
