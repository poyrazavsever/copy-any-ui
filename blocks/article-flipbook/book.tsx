"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./article-flipbook.module.css";
import { PAGES, REST } from "./dive";
import { useFlip } from "./flip-context";
import { makeBook } from "./paint";
import { BOX } from "./sheets";

export const flipKeys = (flip: ReturnType<typeof useFlip>) => (e: KeyboardEvent) => {
  const by: Record<string, number> = {
    ArrowRight: 1,
    ArrowUp: 1,
    ArrowLeft: -1,
    ArrowDown: -1,
    PageUp: 8,
    PageDown: -8,
  };
  if (by[e.key]) flip.step(by[e.key]);
  else if (e.key === "Home") flip.go(0);
  else if (e.key === "End") flip.go(PAGES - 1);
  else return;
  e.preventDefault();
};

export function Book({ children }: { children: ReactNode }) {
  const flip = useFlip();
  const canvas = useRef<HTMLCanvasElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const drag = useRef<{ x: number; from: number; far: boolean; track: [number, number][] } | null>(
    null,
  );

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const turn = new Float32Array(PAGES).map((_, i) => (i < flip.where() ? 1 : 0));
    let paint: ReturnType<typeof makeBook> = null;
    let seen = -1;

    const size = () => {
      const box = el.getBoundingClientRect();
      const wide = Math.round(el.offsetWidth * Math.min(2, devicePixelRatio));
      if (!wide || !box.width || wide === el.width) return;
      el.width = wide;
      el.height = Math.round((wide * BOX.h) / BOX.w);
      paint = makeBook(el);
      paint?.(turn);
      if (paint) setLive(true);
    };

    const stop = flip.listen(({ page, speed, dt }) => {
      const long = Math.max(0.11, Math.min(0.27, 3.4 / Math.max(speed, 1)));
      let moving = false;
      for (let i = 0; i < PAGES; i++) {
        const want = i < page ? 1 : 0;
        if (turn[i] === want) continue;
        moving = true;
        if (calm.matches) turn[i] = want;
        else if (want) turn[i] = Math.min(1, turn[i] + dt / long);
        else turn[i] = Math.max(0, turn[i] - dt / long);
      }
      if (moving) paint?.(turn);
      if (page !== seen) {
        seen = page;
        grip.current?.setAttribute("aria-valuenow", String(page + 1));
      }
      return moving;
    });

    const watch = new ResizeObserver(size);
    watch.observe(el);
    document.fonts?.ready.then(() => {
      el.width = 0;
      size();
    });

    /* Once, soon after the page opens, the book shows what it can do and comes back to rest. */
    let invited = false;
    let timer = 0;
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return clearTimeout(timer);
      if (invited || calm.matches) return;
      timer = window.setTimeout(() => {
        invited = true;
        if (flip.where() === REST) flip.run(15, () => flip.rewind(REST));
      }, 1100);
    });
    eye.observe(el);
    const hide = () => {
      if (document.hidden) flip.sleep();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      watch.disconnect();
      eye.disconnect();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", hide);
      flip.sleep();
    };
  }, [flip]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    flip.hold();
    drag.current = { x: e.clientX, from: flip.where(), far: false, track: [] };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const pages = ((d.x - e.clientX) / e.currentTarget.offsetWidth) * 40;
    if (Math.abs(d.x - e.clientX) > 4) d.far = true;
    if (!d.far) return;
    d.track = [...d.track.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, pages]];
    flip.move(d.from + pages);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.far) {
      if (e.type === "pointerup") flip.step(1);
      return;
    }
    const [a, b] = [d.track[0], d.track[d.track.length - 1]];
    const quick = a && b && b[0] > a[0] && e.timeStamp - b[0] < 70;
    flip.letGo(quick ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0);
  };

  return (
    <div className={s.book}>
      <div className={s.stage} data-live={live || undefined}>
        {children}
        <canvas ref={canvas} className={s.canvas} />
        <div
          ref={grip}
          className={s.grip}
          role="slider"
          tabIndex={0}
          aria-label="Page of the flip book, a diver in 48 drawings"
          aria-valuemin={1}
          aria-valuemax={PAGES}
          aria-valuenow={REST + 1}
          onKeyDown={flipKeys(flip)}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
      </div>
    </div>
  );
}

/** Three paces, and what they turn the drawings into. */
export function Paces() {
  const flip = useFlip();
  const [pace, setPace] = useState(0);
  const [say, setSay] = useState("");
  const before = useRef(0);
  useEffect(
    () =>
      flip.listen((beat) => {
        setPace(beat.pace);
        /* Slowing down at the end changes nothing in what was seen. */
        if (beat.speed > 1 && beat.speed >= before.current)
          setSay(beat.speed < 7.5 ? "You see drawings" : "You see a dive");
        before.current = beat.speed;
        return false;
      }),
    [flip],
  );
  return (
    <div className={s.controls}>
      <p>Drag across the book with your thumb, or let the pages run.</p>
      <fieldset className={s.paces}>
        <legend>Pages a second</legend>
        {[4, 12, 24].map((rate) => (
          <button
            key={rate}
            type="button"
            aria-pressed={pace === rate}
            onClick={() => flip.run(rate)}
          >
            {rate}
          </button>
        ))}
        <span className={s.say} aria-hidden="true">
          {say}
        </span>
      </fieldset>
    </div>
  );
}
