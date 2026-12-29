"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { THINGS } from "./data";
import { Flat } from "./flat";
import s from "./insurance-agent.module.css";

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const pc = (n: number, of: number) => `${(n / of) * 100}%`;

export function Hero() {
  const [index, setIndex] = useState(2);
  const [line, setLine] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const goal = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  const thing = THINGS[index];

  /** From the thing, down through the floor, along, and to the answer. */
  const measure = useCallback(() => {
    if (!stage.current || !strip.current || !goal.current || !scroller.current) return;
    const base = stage.current.getBoundingClientRect();
    const flat = strip.current.getBoundingClientRect();
    const end = goal.current.getBoundingClientRect();
    const [dx, dy] = THINGS[index].dot;
    const x = flat.left - base.left + (dx / 1600) * flat.width;
    const y = flat.top - base.top + (dy / 500) * flat.height;
    const tx = end.left - base.left + end.width / 2;
    const ty = end.top - base.top + end.height / 2;
    const turn = scroller.current.getBoundingClientRect().bottom - base.top + 18;
    const way = Math.sign(tx - x) || 1;
    const r = Math.min(14, Math.abs(tx - x) / 2);
    setLine(
      `M${x} ${y}V${turn - r}Q${x} ${turn} ${x + way * r} ${turn}H${tx - way * r}Q${tx} ${turn} ${tx} ${turn + r}V${ty}`,
    );
  }, [index]);

  useIsoLayout(() => {
    const box = scroller.current;
    if (box && strip.current && box.scrollWidth > box.clientWidth + 1) {
      const [x, , w] = THINGS[index].box;
      const calm = first.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollTo({
        left: ((x + w / 2) / 1600) * strip.current.offsetWidth - box.clientWidth / 2,
        behavior: calm ? "auto" : "smooth",
      });
    }
    first.current = false;
    measure();
    const watch = new ResizeObserver(measure);
    if (stage.current) watch.observe(stage.current);
    return () => watch.disconnect();
  }, [index, measure]);

  const step = (by: number) => setIndex((i) => (i + by + THINGS.length) % THINGS.length);

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.ask}>
        <h1 id="hero-title">
          What if{" "}
          <span key={thing.id} className={s.swap}>
            {thing.question}
          </span>
        </h1>
        <p>
          We are an independent insurance broker in Dunmere. Touch something in the flat and see who
          usually pays.
        </p>
      </div>

      <div className={s.stage} ref={stage}>
        <section
          className={s.scroller}
          ref={scroller}
          onScroll={measure}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row has to be reachable by keyboard
          tabIndex={0}
          aria-label="A flat cut open, with nine things to touch"
        >
          <div className={s.strip} ref={strip}>
            <Flat active={thing.id} />
            {THINGS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                className={s.touch}
                aria-pressed={i === index}
                aria-label={t.label}
                onClick={() => setIndex(i)}
                style={{
                  left: pc(t.box[0], 1600),
                  top: pc(t.box[1], 500),
                  width: pc(t.box[2], 1600),
                  height: pc(t.box[3], 500),
                }}
              />
            ))}
            {THINGS.map((t, i) => (
              <span
                key={t.id}
                aria-hidden="true"
                className={i === index ? `${s.dot} ${s.dotOn}` : s.dot}
                style={{ left: pc(t.dot[0], 1600), top: pc(t.dot[1], 500) }}
              />
            ))}
          </div>
        </section>

        <div className={s.answer}>
          <div className={s.answerIn} aria-live="polite">
            <h2>
              <span className={s.goal} ref={goal} aria-hidden="true" />
              {thing.cover}
            </h2>
            <p>{thing.says}</p>
            <div>
              <h3>Keep</h3>
              <ul>
                {thing.keep.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className={s.steps}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous thing">
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span>
              {index + 1} of {THINGS.length}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next thing">
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
          <p className={s.note}>
            A general guide, not advice on your policy. Policies differ, so check yours.
          </p>
        </div>

        <svg className={s.line} aria-hidden="true">
          <path key={thing.id} d={line} pathLength={1} />
        </svg>
      </div>
    </section>
  );
}
