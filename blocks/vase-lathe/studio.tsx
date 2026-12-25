"use client";

import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type Camera, createLathe, type Paint, project } from "./lathe";
import { AT, HEIGHT, measure, outline, POINTS, type Shape, saved, silhouette } from "./shape";
import s from "./vase-lathe.module.css";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const tenth = (v: number) => Math.round(v * 10) / 10;
const cm = (v: number) => `${v.toFixed(1)} cm`;
const same = (a: Shape, b: Shape) => a.h === b.h && a.r.every((v, i) => v === b.r[i]);
const lens = (width: number, height: number): Camera => ({ width, height, tall: 50, middle: 17.7 });

/** Reads a colour token as three numbers from 0 to 1, whatever way it is written. */
function readColor(el: Element, name: string) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0.5, 0.5, 0.5];
  c.fillStyle = getComputedStyle(el).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
}

function Drawing({ shape }: { shape: Shape }) {
  const m = measure(shape);
  const wide = m.widest / 2;
  const at = outline(shape.r);
  let y = 0;
  for (let i = 0; i <= 40; i++) if (at(i / 40) > at(y)) y = i / 40;
  return (
    <svg className={s.drawing} viewBox="-26 -44 52 49" role="img" aria-label="Outline drawing">
      <path className={s.half} d={silhouette(shape)} />
      <path className={s.line} d={silhouette(shape)} />
      <path className={s.axis} d={`M0 2V${-shape.h - 2}`} />
      <path
        className={s.rule}
        d={`M-18 0V${-shape.h}M-19 0H${-shape.r[0]}M-19 ${-shape.h}H${-shape.r[3]}M${-wide} ${-y * shape.h}H${wide}`}
      />
      <text x="-20.4" y={-shape.h / 2 + 0.5} textAnchor="end">
        {shape.h.toFixed(0)}
      </text>
      <text x={wide + 1.2} y={-y * shape.h + 0.5}>
        Ø {m.widest.toFixed(1)}
      </text>
      <text x={shape.r[3] + 1.2} y={-shape.h + 0.5}>
        Ø {m.mouth.toFixed(1)}
      </text>
      <text x={shape.r[0] + 1.2} y="0.5">
        Ø {m.foot.toFixed(1)}
      </text>
    </svg>
  );
}

export function Studio() {
  const [shape, setShape] = useState<Shape>(saved[0].shape);
  const [held, setHeld] = useState<number | null>(null);
  const [basket, setBasket] = useState<Shape[]>([]);
  const [state, setState] = useState<"wait" | "glass" | "flat">("wait");
  const facts = useMemo(() => measure(shape), [shape]);
  const booked = basket.some((b) => same(b, shape));

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const knobs = useRef<(HTMLButtonElement | null)[]>([]);
  const prints = useRef<(HTMLCanvasElement | null)[]>([]);
  const target = useRef(shape);
  const speed = useRef(2.4);
  const wake = useRef(() => {});
  const cam = useRef<Camera>(lens(700, 800));
  const angle = useRef(0.2);
  const grab = useRef<{ x: number; y: number; from: number; at: number } | null>(null);

  const change = useCallback((next: Shape, push = 0) => {
    target.current = next;
    if (push) speed.current = Math.max(speed.current, push);
    setShape(next);
    wake.current();
  }, []);

  const move = (i: number, value: number) => {
    const now = target.current;
    if (i === 4) change({ ...now, h: Math.round(clamp(value, HEIGHT.min, HEIGHT.max)) });
    else {
      const r = [...now.r] as Shape["r"];
      r[i] = tenth(clamp(value, POINTS[i].min, POINTS[i].max));
      change({ ...now, r }, 0.8);
    }
  };

  useEffect(() => {
    const box = stage.current;
    const el = canvas.current;
    if (!box || !el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const lathe = createLathe(el);
    const paint: Paint = {
      page: readColor(box, "--sec-bg"),
      glass: readColor(box, "--sec-glass"),
      plate: readColor(box, "--sec-plate"),
    };

    // The three saved shapes sit for their picture first, all at the same scale.
    if (lathe) {
      el.width = 360;
      el.height = 480;
      saved.forEach((v, i) => {
        const print = prints.current[i];
        if (!print) return;
        print.width = 360;
        print.height = 480;
        lathe.draw(v.shape, 0.2, { width: 360, height: 480, tall: 47, middle: 18 }, paint, false);
        print.getContext("2d")?.drawImage(el, 0, 0);
      });
    }
    setState(lathe ? "glass" : "flat");

    const now = [...target.current.r, target.current.h];
    const vel = [0, 0, 0, 0, 0];
    let frame = 0;
    let before = 0;
    let seen = true;

    const place = () => {
      const c = cam.current;
      const r = now.slice(0, 4);
      const at = outline(r);
      POINTS.forEach((_, i) => {
        const t = Math.max(AT[i], 0.025);
        const p = project(c, at(t), t * now[4]);
        const k = knobs.current[i];
        if (k) k.style.transform = `translate(${p.x}px, ${p.y}px)`;
      });
      // The ruler stands just beside the wheel.
      const foot = project(c, -17.5, 0);
      const top = project(c, -17.5, now[4]);
      if (ruler.current) {
        ruler.current.style.transform = `translate(${Math.max(foot.x, 26)}px, ${top.y}px)`;
        ruler.current.style.height = `${foot.y - top.y}px`;
      }
    };

    const draw = () => {
      const shown = { r: now.slice(0, 4) as Shape["r"], h: now[4] };
      lathe?.draw(shown, angle.current, cam.current, paint);
      if (!lathe) {
        const flat = box.querySelector("[data-flat]");
        flat?.setAttribute("d", silhouette(shown));
      }
      place();
    };

    const tick = (time: number) => {
      const dt = Math.min((time - before) / 1000, 0.034) || 0.016;
      before = time;
      const goal = [...target.current.r, target.current.h];
      let moving = false;
      for (let i = 0; i < 5; i++) {
        // Warm glass: quick to follow, with one soft swing past the mark.
        for (let step = 0; step < 2; step++) {
          vel[i] += ((goal[i] - now[i]) * 260 - vel[i] * 17) * (dt / 2);
          now[i] += vel[i] * (dt / 2);
        }
        if (calm.matches) vel[i] = goal[i] - now[i];
        if (Math.abs(goal[i] - now[i]) > 0.004 || Math.abs(vel[i]) > 0.01) moving = true;
        if (calm.matches) {
          now[i] = goal[i];
          vel[i] = 0;
        }
      }
      if (calm.matches) speed.current = 0;
      if (!(grab.current && grab.current.from < 0)) {
        angle.current -= speed.current * dt;
        speed.current *= Math.exp(-dt / 4.5);
      }
      draw();
      const turning = Math.abs(speed.current) > 0.04 || grab.current !== null;
      frame = seen && !document.hidden && (moving || turning) ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (frame || !seen || document.hidden) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current = start;

    const fit = () => {
      const { width, height } = box.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      cam.current = lens(width, height);
      draw();
    };
    const size = new ResizeObserver(fit);
    size.observe(box);
    const sight = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      start();
    });
    sight.observe(box);
    document.addEventListener("visibilitychange", start);
    start();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", start);
      wake.current = () => {};
    };
  }, []);

  const knob = (i: number) => {
    const tall = i === 4;
    const value = tall ? shape.h : shape.r[i];
    const range = tall ? HEIGHT : POINTS[i];
    return {
      type: "button" as const,
      role: "slider",
      "data-held": held === i || undefined,
      "aria-label": tall ? "Height" : `${POINTS[i].name}, width`,
      "aria-orientation": tall ? ("vertical" as const) : ("horizontal" as const),
      "aria-valuemin": tall ? range.min : range.min * 2,
      "aria-valuemax": tall ? range.max : range.max * 2,
      "aria-valuenow": tall ? value : tenth(value * 2),
      "aria-valuetext": tall ? `${value} centimetres` : `${tenth(value * 2)} centimetres`,
      onPointerDown: (e: React.PointerEvent) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        grab.current = { x: e.clientX, y: e.clientY, from: value, at: i };
        setHeld(i);
        wake.current();
      },
      onPointerMove: (e: React.PointerEvent) => {
        const g = grab.current;
        if (!g || g.at !== i) return;
        const { scale } = project(cam.current, 0, 18);
        move(i, g.from + (tall ? g.y - e.clientY : e.clientX - g.x) / scale);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onKeyDown: (e: React.KeyboardEvent) => {
        const step = tall ? 1 : e.shiftKey ? 1 : 0.2;
        const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
        if (e.key === "Home") move(i, range.min);
        else if (e.key === "End") move(i, range.max);
        else if (by) move(i, (tall ? target.current.h : target.current.r[i]) + by);
        else return;
        e.preventDefault();
      },
    };
  };
  const release = () => {
    grab.current = null;
    setHeld(null);
  };

  return (
    <>
      <section className={s.shop} aria-labelledby="vase-lathe-title">
        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            Osk &amp; Ember
          </a>
          <nav aria-label="Shop" className={s.links}>
            <a href="#vases">Vases</a>
            <a href="#lamps">Lamps</a>
            <a href="#workshop">Workshop</a>
          </nav>
          <a
            href="#basket"
            className={s.basket}
            aria-label={`Basket, ${basket.length} ${basket.length === 1 ? "vase" : "vases"}`}
          >
            <ShoppingBag aria-hidden="true" />
            <span>{basket.length}</span>
          </a>
        </header>

        <fieldset className={s.saved}>
          <legend className={s.hidden}>Start from a saved shape</legend>
          {saved.map((v, i) => (
            <button
              key={v.name}
              type="button"
              className={s.print}
              aria-pressed={same(v.shape, shape)}
              onClick={() => change(v.shape, 3.4)}
            >
              <span className={s.frame} aria-hidden="true">
                <canvas
                  ref={(el) => {
                    prints.current[i] = el;
                  }}
                />
                {state !== "glass" && (
                  <svg viewBox="-17.6 -41.5 35.2 47" aria-hidden="true">
                    <path d={silhouette(v.shape)} />
                  </svg>
                )}
              </span>
              <span className={s.caption}>
                <span>{v.name}</span>
                <span>€{measure(v.shape).price}</span>
              </span>
            </button>
          ))}
        </fieldset>

        <div
          ref={stage}
          className={s.stage}
          data-state={state}
          onPointerMove={(e) => {
            const g = grab.current;
            if (g?.at === -1) {
              const by = (e.clientX - g.x) / (project(cam.current, 0, 18).scale * 10);
              const gap = Math.max(e.timeStamp - g.y, 4) / 1000;
              angle.current -= by;
              speed.current = clamp(speed.current * 0.6 + (by / gap) * 0.4, -14, 14);
              g.x = e.clientX;
              g.y = e.timeStamp;
              wake.current();
            } else if (!g && Math.abs(speed.current) < 0.5) {
              speed.current = speed.current < 0 ? -0.5 : 0.5;
              wake.current();
            }
          }}
        >
          <canvas
            ref={canvas}
            className={s.glass}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              grab.current = { x: e.clientX, y: e.timeStamp, from: -1, at: -1 };
              speed.current = 0;
              wake.current();
            }}
            onPointerUp={(e) => {
              // Held still before letting go: it stays where it was put.
              if (grab.current && e.timeStamp - grab.current.y > 90) speed.current = 0;
              release();
              wake.current();
            }}
            onPointerCancel={release}
          />
          {state === "flat" && (
            <svg className={s.flat} viewBox="-26 -44.6 52 52" aria-hidden="true">
              <path data-flat d={silhouette(shape)} />
            </svg>
          )}
          <div ref={ruler} className={s.ruler}>
            <button {...knob(4)} className={s.top}>
              <span>{shape.h} cm</span>
            </button>
          </div>
          {POINTS.map((p, i) => (
            <button
              key={p.name}
              {...knob(i)}
              ref={(el) => {
                knobs.current[i] = el;
              }}
              className={s.knob}
            >
              <span className={s.tag}>{cm(shape.r[i] * 2)}</span>
            </button>
          ))}
        </div>

        <div className={s.name}>
          <h1 id="vase-lathe-title">
            Tall
            <br />
            Order
          </h1>
          <p>
            A vase in oxblood glass, blown to the outline you give it. Pull a ring to shape it, push
            the glass to spin it.
          </p>
        </div>

        <div className={s.buy}>
          <dl className={s.facts}>
            <div>
              <dt>Holds</dt>
              <dd>{facts.litres.toFixed(1)} l</dd>
            </div>
            <div>
              <dt>Weighs</dt>
              <dd>{facts.kilos.toFixed(1)} kg</dd>
            </div>
            <div>
              <dt>Costs</dt>
              <dd>€{facts.price}</dd>
            </div>
          </dl>
          <button
            type="button"
            className={s.add}
            data-done={booked || undefined}
            onClick={() => !booked && setBasket([...basket, shape])}
          >
            <span>{booked ? "In your basket" : "Order this shape"}</span>
            {booked ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
          </button>
          <p className={s.hidden} role="status">
            {booked ? `Added: ${shape.h} cm tall, €${facts.price}.` : ""}
          </p>
        </div>
      </section>

      <section className={s.sheet} aria-labelledby="vase-lathe-sheet" id="workshop">
        <Drawing shape={shape} />
        <div className={s.notes}>
          <h2 id="vase-lathe-sheet">Your outline goes straight to the furnace</h2>
          <p>
            We cut it from cherry wood, wet it, and turn the hot glass against it by hand. That
            takes two people and about forty minutes, so no two come out quite alike.
          </p>
          <dl className={s.terms} style={{ "--n": 3 } as CSSProperties}>
            <div>
              <dt>Price</dt>
              <dd>
                €48 for each kilo of glass and €36 for the wooden mould. Yours is{" "}
                {facts.kilos.toFixed(1)} kg, so €{facts.price}.
              </dd>
            </div>
            <div>
              <dt>Waiting</dt>
              <dd>Five weeks. Glass has to cool slowly, and there is a queue at the wheel.</dd>
            </div>
            <div>
              <dt>Tolerance</dt>
              <dd>Within half a centimetre of your drawing, or we blow it again.</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
