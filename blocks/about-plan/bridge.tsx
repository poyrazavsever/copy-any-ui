"use client";

import { useEffect, useRef } from "react";
import s from "./about-plan.module.css";
import { BAYS, bars, carry, joints, SPAN } from "./truss";

const M = 20;
const LEFT = 40;
const DECK = 250;
/** The drawing bends this much more than the bridge does. */
const MORE = 280;
/** Tractor: 6 tonnes, two thirds of it on the back axle. */
const AXLE = 2.7;
const HEAVY = 6000 * 9.81;
const FROM = -4;
const TO = SPAN + 4;

const rest = bars.map(({ a, b }) => ({
  x1: LEFT + joints[a].x * M,
  y1: DECK - joints[a].y * M,
  x2: LEFT + joints[b].x * M,
  y2: DECK - joints[b].y * M,
}));

export function Bridge() {
  const root = useRef<HTMLElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const tractor = useRef<SVGGElement>(null);
  const place = useRef<HTMLElement>(null);
  const sag = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    const svg = drawing.current;
    const car = tractor.current;
    if (!el || !svg || !car) return;
    const lines = [...svg.querySelectorAll<SVGLineElement>("[data-bar]")];
    const wheels = car.querySelectorAll<SVGGElement>("[data-wheel]");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = SPAN / 2;
    let speed = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const { move, force } = carry([
        { x: x - AXLE / 2, n: HEAVY * 0.66 },
        { x: x + AXLE / 2, n: HEAVY * 0.34 },
      ]);
      const px = (j: number) => LEFT + (joints[j].x + move[j * 2] * MORE) * M;
      const py = (j: number) => DECK - (joints[j].y + move[j * 2 + 1] * MORE) * M;
      bars.forEach(({ a, b }, i) => {
        const l = lines[i];
        l.setAttribute("x1", px(a).toFixed(2));
        l.setAttribute("y1", py(a).toFixed(2));
        l.setAttribute("x2", px(b).toFixed(2));
        l.setAttribute("y2", py(b).toFixed(2));
        const f = force[i];
        const much = Math.min(1, Math.abs(f) / 52000);
        l.dataset.bar = Math.abs(f) < 900 ? "idle" : f > 0 ? "pull" : "push";
        l.style.strokeWidth = `${(1 + much * 5).toFixed(2)}px`;
      });
      const floor = (at: number) => {
        const t = (at / SPAN) * BAYS;
        if (t <= 0 || t >= BAYS) return DECK;
        const i = Math.floor(t);
        return py(i) + (py(i + 1) - py(i)) * (t - i);
      };
      const back = floor(x - AXLE / 2);
      const front = floor(x + AXLE / 2);
      const tilt = (Math.atan2(front - back, AXLE * M) * 180) / Math.PI;
      car.setAttribute(
        "transform",
        `translate(${(LEFT + x * M).toFixed(2)} ${((back + front) / 2 - 2).toFixed(2)}) rotate(${tilt.toFixed(2)})`,
      );
      wheels.forEach((w) => {
        const turn = ((x * M) / Number(w.dataset.wheel)) * (180 / Math.PI);
        w.setAttribute("transform", `rotate(${turn.toFixed(1)})`);
      });
      let low = 0;
      for (let i = 0; i <= BAYS; i++) low = Math.min(low, move[i * 2 + 1]);
      const at = Math.max(0, Math.min(SPAN, x));
      if (place.current) place.current.textContent = at.toFixed(0);
      if (sag.current) sag.current.textContent = (-low * 1000).toFixed(1);
      // On a phone the drawing is wider than the page and travels with the load.
      svg.style.setProperty("--go", (at / SPAN).toFixed(4));
    };
    const goal = () => {
      const box = svg.getBoundingClientRect();
      const mid = (box.top + box.height / 2) / innerHeight;
      return FROM + (TO - FROM) * Math.max(0, Math.min(1, (0.9 - mid) / 0.72));
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now - 16)) / 1000);
      last = now;
      const to = goal();
      speed += ((to - x) * 46 - speed * 12) * dt;
      x += speed * dt;
      const quiet = Math.abs(to - x) < 0.01 && Math.abs(speed) < 0.02;
      draw();
      frame = quiet ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    draw();
    if (still) return;
    // While nobody has come this far the tractor stands in the middle, so the page is never empty.
    const eye = new IntersectionObserver(([e]) => {
      removeEventListener("scroll", wake);
      if (e.isIntersecting) {
        x = goal();
        addEventListener("scroll", wake, { passive: true });
        wake();
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      speed = 0;
      x = e.boundingClientRect.top > 0 ? SPAN / 2 : TO;
      draw();
    });
    eye.observe(svg);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
    };
  }, []);

  const end = LEFT + SPAN * M;
  return (
    <section className={s.load} id="load" ref={root}>
      <h2>
        Six tonnes <span>on Low Weir</span>
      </h2>
      <p className={s.about}>
        Scroll, and the council tractor crosses the bridge. <em>Blue</em> bars are being pulled,
        pale ones pushed, and a thick bar works hard. The bend is drawn {MORE} times too large.
      </p>
      <div className={s.span}>
        <svg
          viewBox="0 0 1240 400"
          ref={drawing}
          role="img"
          aria-label="Drawing of the bridge at Low Weir with a tractor on it, bending a little under the load."
        >
          <path
            className={s.ground}
            d={`M0 250H${LEFT - 6}V292L78 330 150 356H${end - 128}L${end - 34} 318 ${end + 6} 292V250H1240`}
          />
          <path className={s.water} d={`M172 342H${end - 104}M330 350H620M700 349H890`} />
          <path className={s.ground} d={`M${LEFT} 252l-9 14h18ZM${end} 252l-9 14h18Z`} />
          {rest.map((l, i) => (
            <line
              key={`${l.x1} ${l.y1} ${l.x2} ${l.y2}`}
              {...l}
              data-bar="idle"
              data-kind={bars[i].kind}
            />
          ))}
          <g
            ref={tractor}
            className={s.tractor}
            transform={`translate(${LEFT + (SPAN / 2) * M} 248)`}
          >
            <path d="M-34-22V-31L-26-31-22-58H4L8-36 34-32 37-13H-8" />
            <path d="M-17-52H-1L2-36M20-34V-47" />
            <g transform="translate(-27 -17)">
              <g data-wheel="17">
                <circle r="16" />
                <path d="M-6 0H6M0-6V6" />
              </g>
            </g>
            <g transform="translate(27 -11)">
              <g data-wheel="11">
                <circle r="10" />
                <path d="M-4 0H4M0-4V4" />
              </g>
            </g>
          </g>
          <path className={s.measure} d={`M${LEFT} 380H${end}M${LEFT} 370v20M${end} 370v20`} />
        </svg>
      </div>
      <dl>
        <div>
          <dt>Tractor at</dt>
          <dd>
            <b ref={place}>29</b> m
          </dd>
        </div>
        <div>
          <dt>Deck goes down</dt>
          <dd>
            <b ref={sag}>0.0</b> mm
          </dd>
        </div>
        <div>
          <dt>Allowed</dt>
          <dd>
            <b>116</b> mm
          </dd>
        </div>
      </dl>
    </section>
  );
}
