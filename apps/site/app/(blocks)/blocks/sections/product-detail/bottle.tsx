"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Scent, ViewId } from "./data";
import s from "./product-detail.module.css";

const TEX_W = 1100;
const TEX_H = 1500;

/** The printed label, laid flat: half the way round the bottle, front or back. */
function print(scent: Scent, side: "front" | "back", font: string, body: string, ink: string) {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = ink;
  g.textAlign = "center";
  if (side === "front") {
    g.save();
    g.translate(TEX_W / 2 + 62, 690);
    g.rotate(-Math.PI / 2);
    g.font = `250px ${font}`;
    g.letterSpacing = "34px";
    g.fillText("ORREL", 17, 0);
    g.restore();
    g.font = `54px ${font}`;
    g.letterSpacing = "3px";
    g.fillText(scent.name, TEX_W / 2, 1300);
    g.font = `30px ${body}`;
    g.letterSpacing = "1px";
    g.globalAlpha = 0.8;
    g.fillText("Hand wash", TEX_W / 2, 1362);
  } else {
    g.font = `66px ${font}`;
    g.letterSpacing = "3px";
    g.fillText(scent.name, TEX_W / 2, 420);
    g.font = `34px ${body}`;
    g.letterSpacing = "0.5px";
    const words = `${scent.ingredients} Refill it, do not replace it.`.split(" ");
    let line = "";
    let y = 510;
    for (const w of words) {
      if (g.measureText(`${line} ${w}`).width > 470) {
        g.fillText(line, TEX_W / 2, y);
        line = w;
        y += 50;
      } else line = line ? `${line} ${w}` : w;
    }
    g.fillText(line, TEX_W / 2, y);
  }
  return c;
}

/** The label at the size it is shown, so the thin strokes stay smooth. */
function fit(src: HTMLCanvasElement, w: number, h: number) {
  let from = src;
  while (true) {
    const last = from.height / 2 <= h;
    const c = document.createElement("canvas");
    c.width = Math.round(last ? w : from.width / 2);
    c.height = Math.round(last ? h : from.height / 2);
    const g = c.getContext("2d");
    if (!g) return src;
    g.imageSmoothingQuality = "high";
    g.drawImage(from, 0, 0, c.width, c.height);
    if (last) return c;
    from = c;
  }
}

type Turn = { angle: number; draw: Set<() => void> };

export function useTurn(): RefObject<Turn> {
  return useRef<Turn>({ angle: 0, draw: new Set() });
}

/**
 * Bottle photo with a separate pump head and a label drawn on a canvas. Turning the bottle wraps
 * the label round a cylinder column by column, and swings the pump's nozzle to the other side.
 */
export function Bottle({
  scent,
  view,
  turn,
  fixed,
  sharp = 1,
}: {
  scent: Scent;
  view: ViewId;
  /** Shared angle in degrees; every bottle listening to it redraws together. */
  turn?: RefObject<Turn>;
  fixed?: number;
  sharp?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pump = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    let art: HTMLCanvasElement[] = [];
    let front: HTMLCanvasElement | null = null;
    let back: HTMLCanvasElement | null = null;
    let alive = true;

    const draw = () => {
      const deg = turn ? turn.current.angle : (fixed ?? 0);
      const rot = (deg * Math.PI) / 180;
      const cos = Math.cos(rot);
      if (pump.current) {
        const x = Math.sign(cos || 1) * Math.max(Math.abs(cos), 0.32);
        pump.current.style.transform = `scaleX(${x.toFixed(3)})`;
      }
      if (!front || !back) return;
      const w = el.width;
      const h = el.height;
      const r = w / 2;
      const step = w > 500 ? 2 : 1;
      const texW = front.width;
      g.clearRect(0, 0, w, h);
      for (let x = 0; x < w; x += step) {
        const t0 = Math.asin(Math.max(-1, Math.min(1, (x - r) / r)));
        const t1 = Math.asin(Math.max(-1, Math.min(1, (x + step - r) / r)));
        let a = (t0 + rot) % (Math.PI * 2);
        if (a > Math.PI) a -= Math.PI * 2;
        if (a < -Math.PI) a += Math.PI * 2;
        const isFront = Math.abs(a) < Math.PI / 2;
        const local = isFront ? a : a > 0 ? a - Math.PI : a + Math.PI;
        const sx = (local / Math.PI + 0.5) * texW;
        const sw = Math.max(((t1 - t0) / Math.PI) * texW, 0.5);
        if (sx < 0 || sx + sw > texW) continue;
        g.globalAlpha = 0.25 + 0.75 * Math.cos((t0 + t1) / 2);
        g.drawImage(isFront ? front : back, sx, 0, sw, front.height, x, 0, step, h);
      }
    };

    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 2) * sharp;
      el.width = Math.max(2, Math.round(el.offsetWidth * k));
      el.height = Math.max(2, Math.round(el.offsetHeight * k));
      // Half the circumference is wider than the bottle looks, by pi over two.
      const w = Math.round((el.width * Math.PI) / 2);
      if (art.length) [front, back] = art.map((a) => fit(a, w, el.height));
      draw();
    };

    const css = getComputedStyle(el);
    const font = css.getPropertyValue("--font-display");
    const body = css.getPropertyValue("--font-body");
    Promise.all([document.fonts.load(`60px ${font}`), document.fonts.load(`30px ${body}`)]).then(
      () => {
        if (!alive) return;
        art = [
          print(scent, "front", font, body, css.color),
          print(scent, "back", font, body, css.color),
        ];
        size();
      },
    );
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const listeners = turn?.current.draw;
    listeners?.add(draw);
    return () => {
      alive = false;
      ro.disconnect();
      listeners?.delete(draw);
    };
  }, [scent, turn, fixed, sharp]);

  return (
    <div className={s.bottle} data-view={view} aria-hidden="true">
      <span className={s.cast} />
      {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
      <img src={`/sections/product-detail/${scent.id}.webp`} alt="" draggable={false} />
      {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
      <img
        ref={pump}
        className={s.pump}
        src="/sections/product-detail/pump.webp"
        alt=""
        draggable={false}
      />
      <canvas ref={canvas} className={s.label} />
    </div>
  );
}
