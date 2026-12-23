"use client";

import { useEffect, useRef, useState } from "react";
import s from "./cleaning.module.css";

const COLS = 24;
const ROWS = 11;

/**
 * A dusty copy of the photo on a canvas. A cloth sweeps it clean by itself, or follows the pointer
 * and wipes where you wipe. Without a script the room is simply clean.
 */
export function Wipe({ dust, cloth }: { dust: string; cloth: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rag = useRef<HTMLImageElement>(null);
  const [round, setRound] = useState(0);
  const [clean, setClean] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new round starts the dust again
  useEffect(() => {
    const el = canvas.current;
    const hand = rag.current;
    const stage = el?.parentElement;
    const ctx = el?.getContext("2d");
    if (!el || !hand || !stage || !ctx) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setClean(false);
      return;
    }
    setClean(false);
    el.style.opacity = "1";

    let w = 0;
    let h = 0;
    let size = 0;
    let frame = 0;
    let seen = true;
    let ready = false;
    let done = false;
    let last = 0;
    let along = 0;
    let idle = 0;
    let user = false;
    let wiped = new Set<number>();
    const at = { x: 0, y: 0, lean: 0 };
    const aim = { x: 0, y: 0 };
    const held = { x: -1, y: -1 };
    const film = new Image();

    // The brush: a soft pad with a few fibres that leave thin streaks behind.
    const brush = document.createElement("canvas");
    const makeBrush = () => {
      brush.width = size;
      brush.height = size;
      const b = brush.getContext("2d");
      if (!b) return;
      const r = size / 2;
      const soft = b.createRadialGradient(r, r, r * 0.45, r, r, r);
      soft.addColorStop(0, "rgba(0,0,0,.62)");
      soft.addColorStop(0.7, "rgba(0,0,0,.4)");
      soft.addColorStop(1, "rgba(0,0,0,0)");
      b.fillStyle = soft;
      b.fillRect(0, 0, size, size);
    };

    const cover = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      size = Math.round(Math.max(150, Math.min(w * 0.17, 250)));
      el.width = w;
      el.height = h;
      wiped = new Set();
      makeBrush();
      const scale = Math.max(w / film.naturalWidth, h / film.naturalHeight);
      const [iw, ih] = [film.naturalWidth * scale, film.naturalHeight * scale];
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(film, (w - iw) / 2, (h - ih) * 0.5, iw, ih);
      ctx.globalCompositeOperation = "destination-out";
    };

    const rub = (x0: number, y0: number, x1: number, y1: number) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (size * 0.09)));
      for (let i = 1; i <= steps; i++) {
        const x = x0 + ((x1 - x0) * i) / steps;
        const y = y0 + ((y1 - y0) * i) / steps;
        ctx.drawImage(brush, x - size / 2, y - size / 2);
        const reach = size * 0.36;
        for (let c = 0; c < COLS; c++) {
          const cx = ((c + 0.5) / COLS) * w;
          if (Math.abs(cx - x) > reach) continue;
          for (let r = 0; r < ROWS; r++) {
            const cy = ((r + 0.5) / ROWS) * h;
            if (Math.abs(cy - y) < reach) wiped.add(r * COLS + c);
          }
        }
      }
    };

    /** A slow S from the top left, the way you wipe a window. */
    const route = (t: number) => {
      const lanes = Math.max(3, Math.ceil(h / (size * 0.6)));
      const lane = Math.min(Math.floor(t * lanes), lanes - 1);
      const part = t * lanes - lane;
      const glide = part * part * (3 - 2 * part);
      const across = lane % 2 ? 1 - glide : glide;
      const y = ((lane + 0.5 + (part - 0.5) * 0.9) / lanes) * h;
      return { x: across * w, y: y + Math.sin(across * Math.PI) * -size * 0.14 };
    };

    const finish = () => {
      done = true;
      el.style.opacity = "0";
      hand.style.opacity = "0";
      setClean(true);
    };

    const tick = (time: number) => {
      const passed = Math.max(time - last, 0) / 1000;
      const step = Math.min(passed, 0.1);
      last = time;
      idle += Math.min(passed, 1);
      if (user && idle > 2.4) user = false;
      if (!user) {
        const lanes = Math.max(3, Math.ceil(h / (size * 0.6)));
        along = Math.min(along + step / (lanes * 0.95), 1);
        const next = route(along);
        aim.x = next.x;
        aim.y = next.y;
      }
      const [x, y] = [at.x, at.y];
      const k = 1 - Math.exp(-step * (user ? 22 : 12));
      at.x += (aim.x - x) * k;
      at.y += (aim.y - y) * k;
      const turn = Math.max(-16, Math.min(16, (at.x - x) * 0.9));
      at.lean += (turn - at.lean) * (1 - Math.exp(-step * 8));
      if (Math.hypot(at.x - x, at.y - y) > 0.3) rub(x, y, at.x, at.y);
      hand.style.transform = `translate3d(${at.x - size * 0.55}px, ${at.y - size * 0.5}px, 0) rotate(${at.lean}deg)`;
      if (wiped.size > COLS * ROWS * 0.94 || (along >= 1 && !user && idle > 1)) finish();
      frame = seen && !done ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (frame || done || !ready) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      if (done || !ready) return;
      // Browsers repeat the last position when something moves under a resting pointer.
      if (event.clientX === held.x && event.clientY === held.y) return;
      held.x = event.clientX;
      held.y = event.clientY;
      const box = stage.getBoundingClientRect();
      aim.x = event.clientX - box.left;
      aim.y = event.clientY - box.top;
      user = true;
      idle = 0;
    };
    const resize = new ResizeObserver(() => {
      if (ready && !done && (stage.clientWidth !== w || stage.clientHeight !== h)) cover();
    });
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    film.onload = () => {
      cover();
      ready = true;
      at.x = -size;
      at.y = size * 0.3;
      aim.x = at.x;
      aim.y = at.y;
      hand.style.width = `${size * 1.1}px`;
      hand.style.opacity = "1";
      start();
    };
    film.src = dust;
    stage.addEventListener("pointermove", move);
    resize.observe(stage);
    watch.observe(stage);
    return () => {
      cancelAnimationFrame(frame);
      film.onload = null;
      stage.removeEventListener("pointermove", move);
      resize.disconnect();
      watch.disconnect();
    };
  }, [dust, round]);

  return (
    <>
      <canvas ref={canvas} className={s.dust} />
      {/* biome-ignore lint/performance/noImgElement: a small cut-out moved by script */}
      <img ref={rag} className={s.cloth} src={cloth} alt="" width={360} height={320} />
      <button
        type="button"
        className={s.again}
        data-on={clean}
        tabIndex={clean ? 0 : -1}
        onClick={() => setRound(round + 1)}
      >
        Make it dusty again
      </button>
    </>
  );
}
