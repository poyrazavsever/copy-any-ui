"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./ingredients.module.css";

/*
 * Cups: Doug Bagg on Unsplash (photo-1575159249868-df58bf5e09ec, photo-1575159240102-4331f59433ac), cut out; kiwi is a recolour.
 * Cherries: Bermix Studio (photo-1675584357946-005bfd9442cf, photo-1675584362304-1db534ecb5ce).
 * Mangoes: Mockup Graphics (photo-1587486936739-78df7470c7e0, photo-1587131808575-655697d61a4e).
 * Kiwis: Stacy (photo-1662303645991-185042acc773).
 */
const FLAVOURS = [
  {
    id: "cherry",
    name: "Cherry",
    copy: "Sour cherries, frozen banana, a squeeze of lime. Pitted by hand, most of the time.",
  },
  {
    id: "mango",
    name: "Mango",
    copy: "Two whole mangoes, coconut water, a pinch of salt. Tastes like the last day of a holiday.",
  },
  {
    id: "kiwi",
    name: "Kiwi",
    copy: "Green kiwi, cucumber, a lot of mint. The seeds stay in because we like the crunch.",
  },
] as const;

type Id = (typeof FLAVOURS)[number]["id"];

// x, y: distance from the cup's mouth in % of the section; size in vmax-ish units; depth drives blur order and parallax
const SPOTS = [
  { img: 1, x: -43, y: 27, size: 21, turn: -24, blur: 7, depth: 2.4, front: true },
  { img: 2, x: -23, y: -9, size: 11.5, turn: 12, blur: 0, depth: 1.1, front: true },
  { img: 1, x: -10.5, y: -41, size: 6, turn: 34, blur: 2, depth: 0.5, front: false },
  { img: 2, x: 15.5, y: -34, size: 8.5, turn: -18, blur: 0.6, depth: 0.8, front: false },
  { img: 1, x: 46.5, y: -35, size: 15, turn: 22, blur: 4, depth: 1.9, front: true },
] as const;

const vars = (v: Record<string, string | number>) => v as CSSProperties;

export function FlavourSwitch() {
  const [now, setNow] = useState(0);
  // every switch pours a new layer of colour over the last one, so quick changes simply stack
  const [layers, setLayers] = useState<{ key: number; id: Id }[]>([{ key: 0, id: "cherry" }]);
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const count = useRef(0);

  const pick = (i: number) => {
    const next = FLAVOURS[i];
    if (!next || i === now) return;
    setNow(i);
    count.current += 1;
    const key = count.current;
    setLayers((l) => [...l.slice(-3), { key, id: next.id }]);
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // fruit leans away from the pointer, nearer pieces more
  useEffect(() => {
    const el = stage.current;
    if (!el || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches)
      return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.004 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * -2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * -2;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const host = el.parentElement ?? el;
    host.addEventListener("pointermove", move);
    return () => {
      host.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const flavour = FLAVOURS[now] ?? FLAVOURS[0];

  return (
    <div className={s.page} data-flavour={flavour.id} data-ready={ready}>
      {layers.map((l, i) => (
        <div
          key={l.key}
          className={s.flood}
          data-flavour={l.id}
          data-first={l.key === 0}
          aria-hidden="true"
          onAnimationEnd={() =>
            setLayers((all) => (i > 0 ? all.filter((x) => x.key >= l.key) : all))
          }
        />
      ))}

      <div
        className={s.stage}
        ref={stage}
        aria-hidden="true"
        onPointerDown={(e) => {
          swipe.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const d = e.clientX - (swipe.current ?? e.clientX);
          swipe.current = null;
          if (Math.abs(d) > 40) pick(Math.min(2, Math.max(0, now + (d < 0 ? 1 : -1))));
        }}
      >
        {FLAVOURS.map((f, i) => (
          <div
            key={f.id}
            className={s.word}
            data-flavour={f.id}
            data-side={i === now ? "on" : i < now ? "left" : "right"}
          >
            {[...f.name].map((c, n) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed word
              <span key={n} style={vars({ "--n": i < now ? n : f.name.length - 1 - n })}>
                {c}
              </span>
            ))}
          </div>
        ))}

        {[false, true].map((front) => (
          <div key={String(front)} className={front ? s.near : s.far}>
            {FLAVOURS.map((f, i) =>
              SPOTS.map(
                (p, n) =>
                  p.front === front && (
                    <div
                      key={`${f.id}-${p.x}`}
                      className={s.fruit}
                      data-on={i === now}
                      style={vars({
                        "--x": p.x,
                        "--y": p.y,
                        "--size": p.size,
                        "--turn": `${p.turn}deg`,
                        "--blur": `${p.blur}px`,
                        "--depth": p.depth,
                        "--n": n,
                      })}
                    >
                      {/* biome-ignore lint/performance/noImgElement: small static cut-out */}
                      <img src={`/sections/ingredients/${f.id}-${p.img}.webp`} alt="" />
                    </div>
                  ),
              ),
            )}
          </div>
        ))}

        <div className={s.wheel}>
          {FLAVOURS.map((f, i) => (
            <div
              key={f.id}
              className={s.arm}
              data-on={i === now}
              style={vars({ "--step": i - now })}
            >
              {/* biome-ignore lint/performance/noImgElement: static cut-out turned by the wheel */}
              <img src={`/sections/ingredients/cup-${f.id}.webp`} alt="" draggable={false} />
            </div>
          ))}
        </div>
      </div>

      <div className={s.text}>
        <h2 id="ingredients-title">Fruit, ice, blender. Done.</h2>
        <p aria-live="polite">
          {FLAVOURS.map((f, i) => (
            <span key={f.id} data-on={i === now} aria-hidden={i !== now}>
              {f.copy}
            </span>
          ))}
        </p>
        <fieldset className={s.picks}>
          <legend>Flavour</legend>
          {FLAVOURS.map((f, i) => (
            <label key={f.id}>
              <input
                type="radio"
                name="flavour"
                value={f.id}
                checked={i === now}
                onChange={() => pick(i)}
              />
              {/* biome-ignore lint/performance/noImgElement: small static cut-out */}
              <img src={`/sections/ingredients/cup-${f.id}.webp`} alt="" />
              <span>{f.name}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
