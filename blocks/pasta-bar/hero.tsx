"use client";

import { ArrowDown } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Hole } from "./holes";
import { useKitchen } from "./kitchen";
import { shapeNames } from "./menu";
import s from "./pasta-bar.module.css";
import { bowlOf, Press } from "./press";
import { type ShapeId, shapeIds, shapes } from "./shapes";

const stills: Record<ShapeId, string> = {
  rigatoni: "/blocks/pasta-bar/press-rigatoni.webp",
  fusilli: "/blocks/pasta-bar/press-fusilli.webp",
  radiatori: "/blocks/pasta-bar/press-radiatori.webp",
  bucatini: "/blocks/pasta-bar/press-bucatini.webp",
  orecchiette: "/blocks/pasta-bar/press-orecchiette.webp",
};

/** A press shorter than this is a tap: one whole round comes out. */
const TAP = 220;

export function Hero() {
  const { change } = useKitchen();
  const canvas = useRef<HTMLCanvasElement>(null);
  const press = useRef<Press | null>(null);
  const since = useRef(0);
  const [shape, setShape] = useState<ShapeId>("rigatoni");
  const [state, setState] = useState<"still" | "live" | "off">("still");
  const [count, setCount] = useState(14);
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    try {
      press.current = new Press({
        canvas: canvas.current,
        shape: "rigatoni",
        calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
        onCount: setCount,
        onReady: () => setState("live"),
        onLost: () => {
          press.current = null;
          setState("off");
        },
      });
    } catch {
      setState("off");
    }
    return () => press.current?.close();
  }, []);

  const start = () => {
    since.current = performance.now();
    setDown(true);
    press.current?.press();
  };
  const once = () => {
    if (press.current) press.current.once();
    else setCount((n) => (n >= bowlOf[shape] ? 0 : n) + shapes[shape].holes.length);
  };
  const stop = () => {
    if (!down) return;
    setDown(false);
    if (performance.now() - since.current < TAP) once();
    else if (press.current) press.current.letGo();
    else once();
  };
  const choose = (id: ShapeId) => {
    setShape(id);
    change({ shape: id });
    if (press.current) press.current.choose(id);
    else setCount(shapes[id].holes.length * 2);
  };
  const key = (e: KeyboardEvent, on: boolean) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (on && !e.repeat) start();
    if (!on) stop();
  };

  const bowl = bowlOf[shape];
  return (
    <section className={s.hero} id="top">
      <div className={s.heroText}>
        <h1>
          Dough in,
          <br />
          dinner out.
        </h1>
        <p>
          Fresh pasta, pushed through bronze and in the pot two minutes later. Change the hole and
          you change dinner.
        </p>
      </div>

      <div className={s.scene} data-state={state}>
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img
          src={stills[state === "off" ? shape : "rigatoni"]}
          alt="A red pasta press with a bronze die. Rigatoni come out of seven holes and lie in a heap on the counter."
          width={1200}
          height={1368}
          fetchPriority="high"
        />
        <canvas
          ref={canvas}
          onPointerDown={(e) => {
            if (e.button || state !== "live") return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>

      <div className={s.controls}>
        <fieldset className={s.dies}>
          <legend>{shapeNames[shape]}</legend>
          {shapeIds.map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="die"
                value={id}
                checked={shape === id}
                onChange={() => choose(id)}
              />
              <Hole id={id} />
              <span className={s.hidden}>{shapeNames[id]}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.pushing}>
          <button
            type="button"
            className={s.push}
            data-down={down}
            onPointerDown={(e) => {
              if (e.button) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              start();
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            onKeyDown={(e) => key(e, true)}
            onKeyUp={(e) => key(e, false)}
            onBlur={stop}
            onClick={(e) => {
              // A click without a pointer or a key comes from a screen reader or a voice.
              if (e.detail === 0 && performance.now() - since.current > 600) once();
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            Press and hold
          </button>
          {count >= bowl ? (
            <a href="#bowl" className={s.count}>
              That is a bowl. Sauce it
              <ArrowDown aria-hidden="true" />
            </a>
          ) : (
            <p className={s.count}>
              <b>{count}</b> of {bowl} for a bowl
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
