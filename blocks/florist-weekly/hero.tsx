"use client";

import { useEffect, useRef } from "react";
import { backToFront, balance, MIDDLE, MOUTH, place, stems } from "./bunch";
import s from "./florist-weekly.module.css";
import { Head } from "./flowers";
import { moods, pounds, type Size, sizes } from "./fridays";
import { OrderButton, useOrder } from "./order";

/** How far a stem is lifted when it is out of the picture. */
const OUT = 900;
const OPENING = sizes.S.stems;
const opening = balance(stems.map((_, i) => (i < OPENING ? 1 : 0)));

/** Stems drop in upright, then every stem leans until the bunch is in balance again. */
function Bunch({ count }: { count: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const go = useRef<(count: number, wait: number) => void>(undefined);
  const opened = useRef(false);

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const parts = stems.map((_, i) => {
      const g = root.querySelector<SVGGElement>(`[data-stem="${i}"]`);
      return { g, path: g?.querySelector("path"), extra: g?.querySelectorAll<SVGGElement>("g") };
    });
    const state = stems.map((stem, i) => {
      const inside = i < OPENING;
      return {
        lean: inside ? stem.lean + opening : stem.lean * 0.2,
        turn: 0,
        lift: inside ? 0 : OUT,
        slide: 0,
        inside,
        at: 0,
      };
    });
    let frame = 0;
    let last = 0;

    const draw = () => {
      state.forEach((st, i) => {
        const { g, path, extra } = parts[i];
        if (!g || !path || !extra) return;
        g.style.visibility = st.lift >= OUT ? "hidden" : "visible";
        const p = place(stems[i], st.lean, st.lift);
        g.setAttribute("transform", p.whole);
        path.setAttribute("d", p.path);
        for (const el of extra) el.setAttribute("transform", el.dataset.leaf ? p.leaf : p.head);
      });
    };

    const step = (now: number) => {
      // Two half steps keep the springs steady on slow screens.
      const dt = Math.max(0, Math.min(0.034, (now - last) / 1000)) / 2;
      last = now;
      let busy = false;
      for (let half = 0; half < 2; half++) {
        const shift = balance(state.map((st) => Math.max(0, 1 - st.lift / 160)));
        state.forEach((st, i) => {
          if (now < st.at) {
            busy = true;
            return;
          }
          // The far target is beyond the edge, so a leaving stem does not slow down in sight.
          const liftTo = st.inside ? 0 : OUT + 80;
          st.slide += ((liftTo - st.lift) * 62 - st.slide * 13.5) * dt;
          st.lift = Math.min(OUT, Math.max(-7, st.lift + st.slide * dt));
          if (!st.inside && st.lift >= OUT) {
            Object.assign(st, { slide: 0, turn: 0, lean: stems[i].lean * 0.2 });
            return;
          }
          const landed = st.inside && st.lift < 110;
          const leanTo = landed ? stems[i].lean + shift : stems[i].lean * 0.2;
          st.turn += ((leanTo - st.lean) * 52 - st.turn * 5.6) * dt;
          st.lean += st.turn * dt;
          const resting =
            st.inside &&
            Math.abs(st.turn) < 0.002 &&
            Math.abs(leanTo - st.lean) < 0.001 &&
            Math.abs(st.slide) < 1 &&
            Math.abs(st.lift) < 0.3;
          if (!resting) busy = true;
        });
      }
      draw();
      frame = busy ? requestAnimationFrame(step) : 0;
    };

    go.current = (next, wait) => {
      const now = performance.now();
      const turns = stems.map((_, i) => i);
      // The last one in is the first one out.
      if (state.filter((st) => st.inside).length > next) turns.reverse();
      let queue = 0;
      for (const i of turns) {
        const st = state[i];
        const inside = i < next;
        if (st.inside === inside) continue;
        st.inside = inside;
        st.at = now + wait + queue++ * (inside ? 330 : 90);
      }
      if (calm.matches) {
        const shift = balance(state.map((st) => (st.inside ? 1 : 0)));
        state.forEach((st, i) => {
          Object.assign(st, { at: 0, turn: 0, slide: 0, lift: st.inside ? 0 : OUT });
          st.lean = stems[i].lean + shift;
        });
        draw();
        return;
      }
      if (!frame) {
        last = now;
        frame = requestAnimationFrame(step);
      }
    };
    return () => {
      cancelAnimationFrame(frame);
      opened.current = false;
    };
  }, []);

  useEffect(() => {
    go.current?.(count, opened.current ? 0 : 700);
    opened.current = true;
  }, [count]);

  return (
    <svg
      ref={svg}
      className={s.bunch}
      viewBox="0 0 640 800"
      role="img"
      aria-label={`A glass vase with ${count} stems: tulips, ranunculus, anemones, alliums, stock and ox-eye daisies`}
    >
      <path
        d="M300 800V774H380C470 770 560 778 584 790 592 796 580 800 560 800Z"
        className={s.vaseShadow}
      />
      <path d={`M246 ${MOUTH - 8}H394L380 800H260Z`} className={s.glass} />
      {backToFront.map((i) => {
        const inside = i < OPENING;
        const stem = stems[i];
        const p = place(stem, inside ? stem.lean + opening : stem.lean * 0.2, inside ? 0 : OUT);
        return (
          <g
            key={i}
            data-stem={i}
            transform={p.whole}
            style={{ visibility: inside ? "visible" : "hidden" }}
          >
            <path d={p.path} className={s.stem} />
            {stem.leaf && (
              <g data-leaf="1" transform={p.leaf}>
                <use href="#fw-leaf" />
              </g>
            )}
            <g transform={p.head}>
              <Head flower={stem.flower} />
            </g>
          </g>
        );
      })}
      <path d="M251 580H389L380 800H260Z" className={s.water} />
      <path d={`M${MIDDLE - 62} ${MOUTH + 10}L${MIDDLE - 51} 772`} className={s.shine} />
    </svg>
  );
}

export function Hero() {
  const { size, setSize, mood, setMood } = useOrder();
  return (
    <section className={s.hero} data-mood={mood} aria-labelledby="fw-title">
      <h1 id="fw-title">
        <span>Flowers </span>
        <span>on Friday</span>
      </h1>
      <Bunch count={sizes[size].stems} />
      <div className={s.table}>
        <div className={s.choose}>
          <fieldset className={s.sizes}>
            <legend>Size</legend>
            {(Object.keys(sizes) as Size[]).map((key) => (
              <label key={key}>
                <input
                  type="radio"
                  name="fw-size"
                  className={s.hidden}
                  checked={size === key}
                  aria-label={`${key}, ${sizes[key].stems} stems, ${pounds(sizes[key].price)}`}
                  onChange={() => setSize(key)}
                />
                <b>{key}</b>
                <span>{sizes[key].stems} stems</span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.moods}>
            <legend>Colour mood</legend>
            {moods.map((m) => (
              <label key={m} data-mood={m}>
                <input
                  type="radio"
                  name="fw-mood"
                  className={s.hidden}
                  checked={mood === m}
                  onChange={() => setMood(m)}
                />
                <i aria-hidden="true" />
                {m}
              </label>
            ))}
          </fieldset>
        </div>
        <div className={s.offer}>
          <p>
            <b>{pounds(sizes[size].price)}</b> a bunch, brought to your door in Cawsby before noon.
            Skip a week or stop whenever you like.
          </p>
          <a className={s.button} href="#fridays">
            Choose your Fridays
          </a>
        </div>
      </div>
    </section>
  );
}

export function Header() {
  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Stengel
      </a>
      <nav aria-label="Main">
        <a href="#fridays">Your Fridays</a>
        <a href="#season">In season</a>
        <a href="#singles">Single bunches</a>
        <a href="#work">For work</a>
        <a href="#round">Delivery</a>
      </nav>
      <OrderButton />
    </header>
  );
}
