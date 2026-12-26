"use client";

import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { Defs, Piece } from "./art";
import type { Key } from "./recipe";
import s from "./recipe-scale.module.css";
import { type Body, brass, DROP, PIVOT, panAt, shapes, sizes, World } from "./world";

const one = (n: number) => Math.round(n * 10) / 10;
const place = (b: Body) => `translate(${one(b.x)} ${one(b.y)}) rotate(${one(b.a)})`;
const hang = (side: -1 | 1, tilt: number, sway: number) => {
  const p = panAt(side, tilt);
  return `translate(${one(p.x)} ${one(p.y)}) rotate(${Math.round(sway * 5730) / 100})`;
};
const lean = (tilt: number) => `rotate(${Math.round(tilt * 5730) / 100} ${PIVOT.x} ${PIVOT.y})`;
const rose = Array.from({ length: 13 }, (_, i) => i - 6);

type Props = { list: ReadonlySet<Key>; guests: number };

export function Scale({ list, guests }: Props) {
  // The first pan is worked out before the first paint, so the page arrives with a level scale.
  const world = useMemo(() => {
    const w = new World();
    w.set(new Set<Key>(["tomatoes", "bread", "garlic", "basil"]), 4);
    w.settle();
    return w;
  }, []);
  const [bodies, setBodies] = useState(() => world.bodies.map(({ id, key }) => ({ id, key })));
  const [reading, setReading] = useState(world.right);
  const [level, setLevel] = useState(true);
  const svg = useRef<SVGSVGElement>(null);
  const beam = useRef<SVGGElement>(null);
  const pans = useRef<(SVGGElement | null)[]>([]);
  const brasses = useRef<(SVGGElement | null)[]>([]);
  const items = useRef(new Map<string, SVGGElement>());
  const loop = useRef({ frame: 0, last: 0, rest: 0, seen: true });

  const show = () => {
    beam.current?.setAttribute("transform", lean(world.tilt));
    pans.current[0]?.setAttribute("transform", hang(-1, world.tilt, world.sway[0]));
    pans.current[1]?.setAttribute("transform", hang(1, world.tilt, world.sway[1]));
    for (const b of world.bodies) {
      const el = items.current.get(b.id);
      if (!el) continue;
      if (b.gone >= 0) {
        // Taken away: up and out, quickly.
        const k = Math.min(1, b.gone / 0.38);
        el.setAttribute(
          "transform",
          `translate(${one(b.x)} ${one(b.y - 210 * k * k)}) rotate(${one(b.a)}) scale(${one((1 - k * 0.3) * 10) / 10})`,
        );
        el.setAttribute("opacity", String(1 - k ** 3));
      } else {
        el.setAttribute("transform", place(b));
        el.setAttribute("opacity", b.wait > 0 ? "0" : String(Math.min(1, (b.y + 402) / 30)));
      }
    }
    world.weights.forEach((w, i) => {
      const el = brasses.current[i];
      if (!el) return;
      el.setAttribute("transform", `translate(${one(w.x)} ${one(w.y + w.base)})`);
      el.setAttribute("opacity", String(Math.min(1, Math.max(0, (w.y + 420) / 60))));
    });
    setReading(world.right);
    setLevel(Math.abs(world.tilt) < 0.006 && world.right === world.target);
  };
  const live = useRef(show);
  live.current = show;

  const tick = useRef((now: number) => {
    const l = loop.current;
    l.frame = 0;
    l.rest += Math.min(0.05, l.last ? (now - l.last) / 1000 : 1 / 60);
    l.last = now;
    while (l.rest >= 1 / 120) {
      world.step(1 / 120);
      l.rest -= 1 / 120;
    }
    if (world.sweep()) setBodies(world.bodies.map(({ id, key }) => ({ id, key })));
    live.current();
    if (world.quiet < 0.25 && l.seen && !document.hidden)
      l.frame = requestAnimationFrame(tick.current);
    else l.last = 0;
  });
  const wake = useRef(() => {
    const l = loop.current;
    if (!l.frame && l.seen && !document.hidden) l.frame = requestAnimationFrame(tick.current);
  });

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    world.set(list, guests);
    if (calm) {
      world.settle();
      world.bodies = world.bodies.filter((b) => b.gone < 0);
    }
    setBodies(world.bodies.map(({ id, key }) => ({ id, key })));
    if (calm) requestAnimationFrame(() => live.current());
    else wake.current();
  }, [world, list, guests]);

  useEffect(() => {
    const el = svg.current;
    const l = loop.current;
    if (!el) return;
    const eye = new IntersectionObserver(([e]) => {
      l.seen = e.isIntersecting;
      if (l.seen && world.quiet < 0.25) wake.current();
    });
    eye.observe(el);
    const back = () => world.quiet < 0.25 && wake.current();
    document.addEventListener("visibilitychange", back);
    return () => {
      eye.disconnect();
      document.removeEventListener("visibilitychange", back);
      cancelAnimationFrame(l.frame);
      l.frame = 0;
    };
  }, [world]);

  // Leaning on a pan with a finger, because everybody does.
  const press = (i: number, on: boolean) => (e: PointerEvent) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (on) e.currentTarget.setPointerCapture(e.pointerId);
    world.push[i] = on ? 700 : 0;
    world.quiet = 0;
    wake.current();
  };

  const order = [...bodies].sort(
    (a, b) => Number(!!shapes[b.key].back) - Number(!!shapes[a.key].back),
  );

  return (
    <div className={s.scale}>
      <Defs />
      <svg ref={svg} viewBox="0 0 900 684" className={s.drawing} aria-hidden="true">
        {/* stand */}
        <path
          className={s.frame}
          d="M436 92h28c4 146 14 298 52 396 20 50 46 92 62 128H322c16-36 42-78 62-128 38-98 48-250 52-396z"
        />
        <path
          fill="url(#rs-cut-frame)"
          d="M450 92h14c4 146 14 298 52 396 20 50 46 92 62 128h-46c-14-38-34-80-48-128-26-98-33-250-34-396z"
        />
        <rect className={s.frame} x="296" y="614" width="308" height="42" rx="10" />
        <path className={s.window} d="M400 370a300 300 0 0 0 100 0l6 36a336 336 0 0 1-112 0z" />
        <g className={s.marks}>
          {rose.map((i) => (
            <path
              key={i}
              d={`M450 ${i % 6 ? 383 : 379}V${i ? 393 : 398}`}
              transform={`rotate(${i * 1.35} ${PIVOT.x} ${PIVOT.y})`}
            />
          ))}
        </g>
        <text x="450" y="552" className={s.reading}>
          {reading.toLocaleString("en-US")}
          <tspan className={s.unit}> g</tspan>
        </text>

        {([-1, 1] as const).map((side, i) => (
          <g
            key={side}
            ref={(el) => {
              pans.current[i] = el;
            }}
            transform={hang(side, 0, 0)}
            className={s.pan}
            onPointerDown={press(i, true)}
            onPointerUp={press(i, false)}
            onPointerCancel={press(i, false)}
          >
            <path className={s.cord} d={`M0 0-150 ${DROP}M0 0 150 ${DROP}M0 0V${DROP - 8}`} />
            <g transform={`translate(0 ${DROP})`}>
              <ellipse className={s.dish} rx="158" ry="12" />
              {side < 0
                ? order.map((b) => {
                    const at = world.bodies.find((w) => w.id === b.id);
                    return (
                      <g
                        key={b.id}
                        ref={(el) => {
                          if (el) items.current.set(b.id, el);
                          else items.current.delete(b.id);
                        }}
                        transform={at ? place(at) : undefined}
                        opacity={at && at.wait > 0 ? 0 : 1}
                      >
                        <Piece name={b.key} />
                      </g>
                    );
                  })
                : brass.map((g, k) => (
                    <g
                      // The set has two 200s, two 20s and two 2s, always in this order.
                      // biome-ignore lint/suspicious/noArrayIndexKey: fixed list
                      key={k}
                      ref={(el) => {
                        brasses.current[k] = el;
                      }}
                      transform={`translate(${one(world.weights[k].x)} ${one(world.weights[k].y + world.weights[k].base)})`}
                      opacity={world.weights[k].on ? 1 : 0}
                    >
                      <use href={`#rs-w${g}`} width={sizes[g][0]} height={sizes[g][1]} />
                    </g>
                  ))}
              <path
                className={s.bowl}
                d="M-158 0C-110 16 110 16 158 0 146 34 82 52 0 52S-146 34-158 0z"
              />
              <path
                fill="url(#rs-cut-gold)"
                d="M-150 14C-128 38-74 52 0 52S146 34 158 0c-20 26-84 38-160 38-66 0-120-8-148-24z"
              />
            </g>
          </g>
        ))}

        <g ref={beam} transform={lean(0)}>
          <path className={s.needle} d="M446 92h8l-2.6 304h-2.8z" />
          <path
            className={s.frame}
            d="M152 86c110-2 200-8 260-24 24-7 52-7 76 0 60 16 150 22 260 24v13c-110 2-200 12-262 28-20 5-52 5-72 0-62-16-152-26-262-28z"
          />
          <path
            fill="url(#rs-cut-frame)"
            d="M152 95c110 0 210 2 298 2s188-2 298-2v4c-110 2-200 12-262 28-20 5-52 5-72 0-62-16-152-26-262-28z"
          />
          <circle className={s.boss} cx="450" cy="92" r="20" />
          <circle className={s.eye} cx="450" cy="92" r="7" />
          <circle className={s.boss} cx="158" cy="92" r="9" />
          <circle className={s.boss} cx="742" cy="92" r="9" />
        </g>
      </svg>
      <p className={s.hidden} role="status">
        {level ? `${reading.toLocaleString("en-US")} grams on the scale` : ""}
      </p>
    </div>
  );
}
