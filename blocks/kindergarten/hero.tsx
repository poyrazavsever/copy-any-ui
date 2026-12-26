"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { Build } from "./blocks";
import s from "./kindergarten.module.css";
import type { Toy } from "./toy";

const stills = {
  house: "/blocks/kindergarten/house.webp",
  train: "/blocks/kindergarten/train.webp",
  gate: "/blocks/kindergarten/gate.webp",
  heap: "/blocks/kindergarten/heap.webp",
};
const choices: [Build, string][] = [
  ["house", "House"],
  ["train", "Train"],
  ["gate", "Gate"],
];
const about: Record<keyof typeof stills, string> = {
  house: "Twenty wooden blocks built into a house with two trees.",
  train: "The same twenty blocks as a train at its station.",
  gate: "The same twenty blocks as a town gate.",
  heap: "The blocks have been knocked over.",
};

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const toy = useRef<Toy | null>(null);
  const names = useRef<(id: number) => string>(() => "");
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState<keyof typeof stills>("house");
  const [holding, setHolding] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => {
    let gone = false;
    const [view, stand, stage] = [canvas.current, still.current, root.current];
    if (!view || !stand || !stage) return;
    import("./toy").then(({ Toy, nameOf }) => {
      if (gone) return;
      try {
        toy.current = new Toy(
          view,
          stand,
          matchMedia("(prefers-reduced-motion: reduce)").matches,
          (x, y, r) => {
            if (!ring.current) return;
            const size = Math.max(44, r * 2 + 14);
            ring.current.style.width = ring.current.style.height = `${size}px`;
            ring.current.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
          },
          "house",
        );
        names.current = nameOf;
        setLive(true);
      } catch {
        // No WebGL: the pictures of the finished buildings stay.
      }
    });
    const lost = () => setLive(false);
    view.addEventListener("webglcontextlost", lost);
    // A finger on a block plays, a finger anywhere else scrolls the page.
    const touch = (e: TouchEvent) => {
      const t = e.touches[0];
      const on = e.target as Element;
      if (!toy.current || e.touches.length > 1 || on.closest("button, a")) return;
      if (toy.current.world.at(...toy.current.point(t.clientX, t.clientY), 0.35))
        e.preventDefault();
    };
    stage.addEventListener("touchstart", touch, { passive: false });
    return () => {
      gone = true;
      view.removeEventListener("webglcontextlost", lost);
      stage.removeEventListener("touchstart", touch);
      toy.current?.close();
      toy.current = null;
    };
  }, []);

  const choose = (id: number) => {
    const t = toy.current;
    if (!t) return;
    t.chosen = id;
    t.paint();
  };

  const hand = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      const t = toy.current;
      if (!live || !t || e.button || (e.target as Element).closest("button, a")) return;
      const at = t.point(e.clientX, e.clientY);
      const hit = t.world.at(...at, e.pointerType === "touch" ? 0.35 : 0.1);
      if (!hit) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      t.grab(hit.id, ...at);
      e.currentTarget.style.cursor = "grabbing";
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const t = toy.current;
      if (!live || !t) return;
      const at = t.point(e.clientX, e.clientY);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) t.move(...at);
      else if (e.pointerType === "mouse")
        e.currentTarget.style.cursor = t.world.at(...at, 0.1) ? "grab" : "";
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      e.currentTarget.style.cursor = "grab";
      toy.current?.drop();
    },
    onPointerCancel() {
      toy.current?.drop();
    },
  };

  const keys = (e: KeyboardEvent) => {
    const t = toy.current;
    if (!t) return;
    const by = (
      { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as const
    )[e.key as "ArrowUp"];
    const { bodies, hand: held } = t.world;
    if (by) {
      e.preventDefault();
      if (held) {
        t.move(held.x + by[0] * 0.4, held.y + by[1] * 0.4);
        return;
      }
      const row = [...bodies].sort((a, b) => a.x - b.x || a.y - b.y);
      const now = row.findIndex((b) => b.id === t.chosen);
      const next = row[(now + (by[0] || by[1]) + row.length) % row.length];
      choose(next.id);
      setSaid(names.current(next.id));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const b = bodies[t.chosen];
      if (held) {
        t.drop();
        setHolding(false);
        setSaid(`${names.current(t.chosen)} let go`);
      } else if (b) {
        t.grab(b.id, b.x, b.y);
        t.move(b.x, b.y + 0.3);
        setHolding(true);
        setSaid(`${names.current(b.id)} in your hand`);
      }
    } else if (e.key.toLowerCase() === "r" && held) t.turn();
    else if (e.key === "Escape" && held) {
      t.drop();
      setHolding(false);
    }
  };

  return (
    <section ref={root} className={s.hero} aria-labelledby="plank-title" {...hand}>
      <div className={s.stills}>
        {(Object.keys(stills) as (keyof typeof stills)[]).map((name) => (
          // biome-ignore lint/performance/noImgElement: plain local webp under the canvas
          <img
            key={name}
            ref={name === "house" ? still : undefined}
            src={stills[name]}
            alt={name === shown ? about[name] : ""}
            width={1440}
            height={775}
            loading={name === "house" ? "eager" : "lazy"}
            data-shown={name === shown}
            data-live={live || undefined}
          />
        ))}
      </div>
      <canvas ref={canvas} className={s.canvas} data-live={live || undefined} />

      {live && (
        // biome-ignore lint/a11y/useSemanticElements: a play area, not a set of form fields
        <div
          role="group"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys play with the blocks here
          tabIndex={0}
          className={s.keys}
          data-holding={holding || undefined}
          aria-label="Twenty wooden blocks. Arrow keys choose one, Enter picks it up. Then the arrows move it, R turns it and Enter lets go."
          onKeyDown={keys}
          onFocus={() => choose(toy.current?.chosen === -1 ? 14 : (toy.current?.chosen ?? 14))}
          onBlur={() => {
            if (holding) toy.current?.drop();
            setHolding(false);
          }}
        >
          <span ref={ring} className={s.ring} />
          <span className={s.srOnly} aria-live="polite">
            {said}
          </span>
        </div>
      )}

      <div className={s.heroText}>
        <h1 id="plank-title">
          <span>Built every</span> <span>morning, gone</span> <span>by five</span>
        </h1>
        <p>
          Little Plank is a kindergarten for thirty-two children and rather more blocks. These
          twenty are for you: pull one out.
        </p>
        <div className={s.play}>
          {/* biome-ignore lint/a11y/useSemanticElements: three buttons that belong together */}
          <div role="group" aria-label="Build it for me" className={s.builds}>
            {choices.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-label={`Build a ${id}`}
                onClick={() => {
                  setShown(id);
                  toy.current?.build(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={s.roll}
            onClick={() => {
              setShown("heap");
              toy.current?.ball();
            }}
          >
            <span aria-hidden="true" />
            Throw the ball
          </button>
        </div>
      </div>
    </section>
  );
}
