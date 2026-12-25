"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { outline, word } from "./glyphs";
import { type Setting, tall, wide, words } from "./settings";
import s from "./swiss-letter.module.css";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const four = (n: number) => ((n % 4) + 4) % 4;
/** Slow, fast, slow: the lines wait, cross over and stand still again. */
const crisp = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
/** The angle that shows. It clings to every quarter and hurries over the middle. */
const notch = (a: number) => a - (90 / (2 * Math.PI)) * 0.78 * Math.sin((a / 90) * 2 * Math.PI);

const vars = (prefix: string, v: Setting) => ({
  [`--${prefix}-head`]: v.head,
  [`--${prefix}-facts`]: v.facts,
  [`--${prefix}-a`]: v.cols[0],
  [`--${prefix}-b`]: v.cols[1],
});
const start = {
  ...vars("w", wide[0]),
  ...vars("t", tall[0]),
  "--w-x": wide[0].letter.x,
  "--w-y": wide[0].letter.y,
  "--w-size": wide[0].letter.size,
  "--t-x": tall[0].letter.x,
  "--t-y": tall[0].letter.y,
  "--t-size": tall[0].letter.size,
  "--w-l0": wide[0].loose[0],
  "--w-l1": wide[0].loose[1],
  "--t-l0": tall[0].loose[0],
  "--t-l1": tall[0].loose[1],
  "--w-c": wide[0].cols[2],
  "--t-c": tall[0].cols[2],
} as CSSProperties;

export function Poster() {
  const [now, setNow] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const cols = useRef<HTMLDivElement>(null);
  const turnTo = useRef<(n: number) => void>(() => {});

  useEffect(() => {
    const [el, box, path] = [stage.current, svg.current, shape.current];
    if (!el || !box || !path) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let [w, h, row, edge, upright] = [1, 1, 1, 0, false];
    // `angle` is where the letter is, `goal` where the hand or the next notch wants it.
    let angle = 0;
    let speed = 0;
    let goal = 0;
    let shown = 0;
    let grip: { id: number; last: number; far: number; at: number; x: number; y: number } | null =
      null;
    let centre = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const draw = () => {
      const seen = notch(angle);
      const n = Math.floor(seen / 90);
      const t = crisp(seen / 90 - n);
      const [a, b] = [(upright ? tall : wide)[four(n)], (upright ? tall : wide)[four(n + 1)]];
      const size =
        mix(a.letter.size, b.letter.size, t) *
        (upright ? Math.min(w, h * 0.46) : Math.min(h, w * 0.66));
      // Halfway the letter pulls in a little, so it swings past the words and not over them.
      const lean = Math.sin(t * Math.PI);
      centre = {
        x: mix(a.letter.x, b.letter.x, t) * w,
        y: mix(a.letter.y, b.letter.y, t) * h,
      };
      const drawn = size * (1 - lean * 0.12);
      box.style.width = box.style.height = `${drawn.toFixed(2)}px`;
      box.style.left = `${(centre.x - drawn / 2).toFixed(2)}px`;
      box.style.top = `${(centre.y - drawn / 2).toFixed(2)}px`;
      path.setAttribute("d", outline(seen));

      const inner = w - edge * 2;
      const ys = [
        mix(a.head, b.head, t) * h,
        mix(a.head, b.head, t) * h + row,
        mix(a.facts, b.facts, t) * h,
        mix(a.loose[0], b.loose[0], t) * h,
        mix(a.loose[1], b.loose[1], t) * h,
      ];
      ys.forEach((y, i) => {
        const line = rows.current?.children[i] as HTMLElement | undefined;
        if (line) line.style.transform = `translateY(${y.toFixed(2)}px)`;
      });
      a.cols.forEach((c, i) => {
        const line = cols.current?.children[i] as HTMLElement | undefined;
        if (line)
          line.style.transform = `translateX(${(edge + mix(c, b.cols[i], t) * inner).toFixed(2)}px)`;
      });
      const next = Math.round(seen / 90);
      if (next !== shown) {
        shown = next;
        el.dataset.turned = "";
        setNow(four(next));
      }
    };

    const step = (time: number) => {
      const dt = Math.min(0.034, (time - (last || time)) / 1000);
      last = time;
      // A heavy letter: in the hand it lags, let go it rolls into the notch and rocks once.
      const [k, c] = grip ? [210, 25] : [62, 11.5];
      for (let i = 0; i < 4; i++) {
        speed += ((goal - angle) * k - speed * c) * (dt / 4);
        angle += speed * (dt / 4);
      }
      const still = !grip && Math.abs(goal - angle) < 0.01 && Math.abs(speed) < 0.05;
      if (still) {
        angle = goal;
        speed = 0;
      }
      draw();
      frame = still ? 0 : requestAnimationFrame(step);
      if (still) last = 0;
    };
    const wake = () => {
      if (calm.matches && !grip) {
        angle = goal;
        speed = 0;
        draw();
      } else if (!frame) frame = requestAnimationFrame(step);
    };

    turnTo.current = (n) => {
      const here = Math.round(goal / 90);
      let by = four(n - here);
      if (by === 3) by = -1;
      goal = (here + by) * 90;
      wake();
    };

    // The hand circles the spot where the letter stood when it was picked up, even if that moves on.
    const pointer = (e: PointerEvent, x: number, y: number) => {
      const m = el.getBoundingClientRect();
      return (Math.atan2(e.clientY - m.top - y, e.clientX - m.left - x) * 180) / Math.PI;
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      path.setPointerCapture(e.pointerId);
      const { x, y } = centre;
      grip = { id: e.pointerId, last: pointer(e, x, y), far: 0, at: performance.now(), x, y };
      goal = angle;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!grip || e.pointerId !== grip.id) return;
      const at = pointer(e, grip.x, grip.y);
      let by = at - grip.last;
      if (by > 180) by -= 360;
      if (by < -180) by += 360;
      grip.last = at;
      grip.far += Math.abs(by);
      goal += clamp(by, -40, 40);
      wake();
    };
    const up = (e: PointerEvent) => {
      if (!grip || e.pointerId !== grip.id) return;
      const tapped = grip.far < 2 && performance.now() - grip.at < 350;
      grip = null;
      if (tapped) goal = (Math.round(angle / 90) + 1) * 90;
      else {
        // A good push carries it one notch on.
        const from = Math.round(angle / 90);
        goal = clamp(Math.round((angle + speed * 0.22) / 90), from - 1, from + 1) * 90;
      }
      wake();
    };
    path.addEventListener("pointerdown", down);
    path.addEventListener("pointermove", move);
    path.addEventListener("pointerup", up);
    path.addEventListener("pointercancel", up);

    const size = new ResizeObserver(() => {
      [w, h] = [el.clientWidth, el.clientHeight];
      edge = (rows.current?.firstElementChild as HTMLElement | null)?.offsetLeft ?? 0;
      row = el.querySelector("h1")?.offsetHeight ?? 0;
      upright = w / h <= 1;
      if (!frame) draw();
    });
    size.observe(el);
    // One small nudge shows that the letter can be turned.
    const hint = setTimeout(() => {
      if (calm.matches || angle || goal || grip || document.hidden) return;
      speed = 175;
      wake();
    }, 1400);

    return () => {
      clearTimeout(hint);
      cancelAnimationFrame(frame);
      size.disconnect();
      path.removeEventListener("pointerdown", down);
      path.removeEventListener("pointermove", move);
      path.removeEventListener("pointerup", up);
      path.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className={s.stage} ref={stage} style={start}>
      <div className={s.rows} ref={rows} aria-hidden="true">
        <i /> <i /> <i /> <i /> <i />
      </div>
      <div className={s.cols} ref={cols} aria-hidden="true">
        <i /> <i /> <i />
      </div>
      <svg className={s.letter} ref={svg} viewBox="-50 -50 100 100" aria-hidden="true">
        <path ref={shape} d={outline(0)} />
      </svg>

      <header className={s.top}>
        <fieldset
          className={s.name}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 3, ArrowUp: 3 }[e.key];
            if (!by) return;
            e.preventDefault();
            const next = four(now + by);
            turnTo.current(next);
            (e.currentTarget.querySelectorAll("button")[next] as HTMLElement).focus();
          }}
        >
          <legend>Fuge. Turn the big letter to</legend>
          {word.map((c, i) => (
            <button
              key={c}
              type="button"
              aria-pressed={i === now}
              onClick={() => turnTo.current(i)}
            >
              {i ? c.toLowerCase() : c}
            </button>
          ))}
        </fieldset>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#typefaces">Typefaces</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {words.map((v, i) => {
        const Head = i === 0 ? "h1" : "h2";
        return (
          <section
            key={v.head[0]}
            className={s.words}
            data-on={i === now || undefined}
            inert={i !== now}
            style={{ ...vars("w", wide[i]), ...vars("t", tall[i]) } as CSSProperties}
          >
            <Head>
              {v.head.map((line) => (
                <span key={line}>
                  <span>{line} </span>
                </span>
              ))}
            </Head>
            <p className={s.tint}>
              {v.tint.map((line) => (
                <span key={line}>
                  <span>{line} </span>
                </span>
              ))}
            </p>
            <p className={s.text}>
              <span>{v.text}</span>
            </p>
          </section>
        );
      })}
    </div>
  );
}
