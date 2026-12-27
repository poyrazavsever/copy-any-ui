"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { Cloth, ClothId } from "./cloths";
import s from "./gift-cloth.module.css";
import type { ShapeId } from "./shapes";
import { makeStage, type Stage, stepAt } from "./stage";

const steps = [
  "Lay it on the cloth",
  "Front corner over",
  "Back corner over",
  "Sides up",
  "Tie the knot",
  "Wrapped and tied",
];

/* Own renders of the finished presents: the first thing on the page, and all there is without WebGL. */
const stills: Record<ShapeId, Record<ClothId, string>> = {
  box: {
    arches: "/blocks/gift-cloth/box-arches.webp",
    waves: "/blocks/gift-cloth/box-waves.webp",
    pebbles: "/blocks/gift-cloth/box-pebbles.webp",
    tiles: "/blocks/gift-cloth/box-tiles.webp",
  },
  bottle: {
    arches: "/blocks/gift-cloth/bottle-arches.webp",
    waves: "/blocks/gift-cloth/bottle-waves.webp",
    pebbles: "/blocks/gift-cloth/bottle-pebbles.webp",
    tiles: "/blocks/gift-cloth/bottle-tiles.webp",
  },
  bowl: {
    arches: "/blocks/gift-cloth/bowl-arches.webp",
    waves: "/blocks/gift-cloth/bowl-waves.webp",
    pebbles: "/blocks/gift-cloth/bowl-pebbles.webp",
    tiles: "/blocks/gift-cloth/bowl-tiles.webp",
  },
};

export function Table({ shape, cloth, alt }: { shape: ShapeId; cloth: Cloth; alt: string }) {
  const view = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const stage = useRef<Stage | null>(null);
  const first = useRef({ shape, cloth });
  const last = useRef({ shape, cloth });
  const drag = useRef<{ x: number; y: number; time: number } | null>(null);
  const [mode, setMode] = useState<"wait" | "live" | "still">("wait");
  const [step, setStep] = useState(5);

  useEffect(() => {
    const root = view.current?.closest("section");
    if (!view.current || !root) return;
    // A canvas of its own for every start: one that was closed cannot be opened again.
    const canvas = document.createElement("canvas");
    view.current.append(canvas);
    const lost = () => setMode("still");
    try {
      const made = makeStage(canvas, root, {
        at: (at) => {
          if (range.current) range.current.value = String(at);
          setStep(stepAt(at));
        },
        ready: () => setMode("live"),
        lost,
      });
      stage.current = made;
      made.start(first.current.shape, first.current.cloth);
      return () => {
        stage.current = null;
        made.stop();
        canvas.remove();
      };
    } catch {
      canvas.remove();
      lost();
    }
  }, []);

  useEffect(() => {
    if (last.current.shape === shape && last.current.cloth === cloth) return;
    last.current = { shape, cloth };
    stage.current?.wrap(shape, cloth);
  }, [shape, cloth]);

  const move = (event: PointerEvent) => {
    const was = drag.current;
    if (!was) return;
    const [dx, dy] = [event.clientX - was.x, event.clientY - was.y];
    const dt = Math.max(8, event.timeStamp - was.time);
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    const tilt = event.pointerType === "touch" ? 0 : dy * 0.005;
    stage.current?.turn(-dx * 0.008, tilt, Math.max(-5, Math.min(5, (-dx * 8) / dt)));
  };
  const up = () => {
    if (drag.current) stage.current?.letGo();
    drag.current = null;
  };

  return (
    <div className={s.table} data-mode={mode}>
      <div
        ref={view}
        className={s.view}
        role="img"
        aria-label={alt}
        onPointerDown={(event) => {
          if (mode !== "live") return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
          stage.current?.turn(0, 0, 0);
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {mode !== "live" && (
          // biome-ignore lint/performance/noImgElement: plain files, the block has no image service
          <img src={stills[shape][cloth.id]} alt="" width={1000} height={1000} />
        )}
      </div>
      {mode !== "still" && (
        <div className={s.fold}>
          <label htmlFor="gift-cloth-fold">{steps[step]}</label>
          <input
            ref={range}
            id="gift-cloth-fold"
            type="range"
            min={0}
            max={1}
            step={0.005}
            defaultValue={1}
            aria-valuetext={steps[step]}
            onChange={(event) => {
              const at = Number(event.target.value);
              stage.current?.seek(at);
              setStep(stepAt(at));
            }}
          />
          <div className={s.ends} aria-hidden="true">
            <span>Unwrapped</span>
            <span>Wrapped</span>
          </div>
        </div>
      )}
    </div>
  );
}
