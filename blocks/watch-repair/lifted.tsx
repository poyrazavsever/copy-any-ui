"use client";

import { useEffect, useRef, useState } from "react";
import { createPainter, type Paint, type Pose } from "./painter";
import s from "./watch-repair.module.css";
import { at } from "./works";

const TIME = 10 * 3600 + 8 * 60 + 42;
const names = [
  "main plate",
  "barrel",
  "going train",
  "bridges",
  "escapement",
  "balance",
  "balance cock",
  "motion work",
  "dial",
  "hands",
];

/** The movement half open, with one layer lifted clear. It is only redrawn while it moves. */
export function Lifted({ layer }: { layer?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const aim = useRef(layer);
  const go = useRef(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sheet = canvas.current;
    const c = sheet?.getContext("2d");
    if (!sheet || !c) return;
    const css = getComputedStyle(sheet);
    const v = (name: string) => css.getPropertyValue(name).trim();
    const look: Paint = {
      plate: v("--page-plate-lit"),
      plateEdge: v("--page-plate-lit-edge"),
      ruby: v("--page-ruby"),
      face: v("--page-face"),
      ink: v("--page-fg"),
      hand: v("--page-face"),
      axis: v("--page-axis-lit"),
      font: v("--font-body"),
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let paint: ReturnType<typeof createPainter> | undefined;
    let size = { width: 0, height: 0, dpr: 1 };
    let [focus, spread] = [aim.current ?? 4.5, aim.current === undefined ? 0 : 1];
    let frame = 0;
    let before = 0;
    let near = false;

    const draw = (time: number) => {
      frame = 0;
      if (!size.width) return;
      paint ??= createPainter(() => document.createElement("canvas"));
      const dt = before ? Math.min(0.05, (time - before) / 1000) : 0.016;
      before = time;
      const [toFocus, toSpread] = [aim.current ?? focus, aim.current === undefined ? 0 : 1];
      const k = calm.matches ? 1 : 1 - Math.exp(-dt * 6.5);
      focus += (toFocus - focus) * k;
      spread += (toSpread - spread) * k;
      const moving = Math.abs(toFocus - focus) + Math.abs(toSpread - spread) > 0.002;
      if (!moving) [focus, spread] = [toFocus, toSpread];
      const unit = Math.min(size.width / 214, size.height / 330);
      const pose: Pose = {
        x: size.width / 2,
        y: size.height * (0.8 - focus * 0.067),
        scale: unit,
        tilt: 1.08,
        spin: -0.5 + (focus - 4.5) * 0.03,
        tx: 0,
        ty: at.centre[1],
        gap: 14,
        spread: spread * 24,
        focus,
        bare: 0,
      };
      paint(c, size, pose, TIME + 0.125, TIME, look);
      setReady(true);
      if (moving) frame = requestAnimationFrame(draw);
      else before = 0;
    };
    go.current = () => {
      if (near && !frame) frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        go.current();
      },
      { rootMargin: "400px" },
    );
    const resized = new ResizeObserver(() => {
      const r = sheet.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      size = { width: r.width, height: r.height, dpr };
      sheet.width = Math.round(r.width * dpr);
      sheet.height = Math.round(r.height * dpr);
      go.current();
    });
    seen.observe(sheet);
    resized.observe(sheet);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
    };
  }, []);

  useEffect(() => {
    aim.current = layer;
    go.current();
  }, [layer]);

  return (
    <div className={s.lifted} data-ready={ready || undefined}>
      {/* biome-ignore lint/performance/noImgElement: a still of the canvas below */}
      <img src="/blocks/watch-repair/lifted.webp" alt="" width={794} height={1158} loading="lazy" />
      <canvas
        ref={canvas}
        role="img"
        aria-label={
          layer === undefined
            ? "The layers of a watch movement"
            : `The layers of a watch movement, with the ${names[layer]} lifted out`
        }
      />
    </div>
  );
}
