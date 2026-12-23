"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { categories, pieces } from "./data";
import s from "./product-carousel.module.css";

const N = pieces.length;
const wrap = (i: number) => ((i % N) + N) % N;
/** Signed distance from the focus point, the short way round. */
const gap = (i: number, x: number) => wrap(i - x + N / 2) - N / 2;

export function Carousel() {
  const [now, setNow] = useState(0);
  const [bag, setBag] = useState<string[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const lens = useRef({ x: 0, v: 0, to: 0, raf: 0 });
  const drag = useRef<{ x: number; from: number; t: number; last: number; v: number } | null>(null);
  const moved = useRef(false);

  /** One number, the focus point, sets place, size, blur and fade of every piece. */
  const paint = useCallback(() => {
    const w = stage.current?.clientWidth ?? 1200;
    const step = w < 760 ? w * 0.56 : Math.min(w * 0.3, 520);
    items.current.forEach((el, i) => {
      if (!el) return;
      const d = gap(i, lens.current.x);
      const a = Math.abs(d);
      const near = Math.min(a, 1);
      el.style.visibility = a > 2 ? "hidden" : "visible";
      el.style.zIndex = String(10 - Math.round(a * 4));
      const x = Math.sign(d) * step * (a < 1 ? a : 1 + (a - 1) * 0.72);
      const scale = 1 - 0.46 * near ** 0.9 - 0.1 * Math.max(0, a - 1);
      el.style.transform = `translate3d(${x}px, ${-near * 11}%, 0) scale(${scale})`;
      el.style.filter =
        a < 0.012 ? "none" : `blur(${(near ** 0.85 * 13 + Math.max(0, a - 1) * 8).toFixed(2)}px)`;
      el.style.opacity = String(Math.max(0, a < 1 ? 1 - 0.42 * a : 0.58 * (2 - a)).toFixed(3));
    });
    setNow(wrap(Math.round(lens.current.x)));
  }, []);

  const pull = useCallback(() => {
    const l = lens.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      l.x = l.to;
      l.v = 0;
      paint();
      return;
    }
    if (l.raf) return;
    let last = performance.now();
    const step = (t: number) => {
      const dt = Math.min((t - last) / 1000, 1 / 20) / 4;
      last = t;
      // Held by a finger the pieces follow tightly, let go they ease in and settle.
      const [k, c] = drag.current ? [420, 40] : [46, 11.6];
      for (let i = 0; i < 4; i++) {
        l.v += ((l.to - l.x) * k - l.v * c) * dt;
        l.x += l.v * dt;
      }
      const rest = !drag.current && Math.abs(l.to - l.x) < 0.0008 && Math.abs(l.v) < 0.004;
      if (rest) {
        l.x = l.to;
        l.v = 0;
      }
      paint();
      l.raf = rest ? 0 : requestAnimationFrame(step);
    };
    l.raf = requestAnimationFrame(step);
  }, [paint]);

  useLayoutEffect(() => {
    paint();
    const ro = new ResizeObserver(paint);
    if (stage.current) ro.observe(stage.current);
    // Decode the pieces waiting off stage now, not in the middle of a move.
    for (const img of stage.current?.querySelectorAll("img") ?? []) img.decode().catch(() => {});
    const l = lens.current;
    return () => {
      ro.disconnect();
      cancelAnimationFrame(l.raf);
      l.raf = 0;
    };
  }, [paint]);

  const go = useCallback(
    (to: number) => {
      lens.current.to = to;
      pull();
    },
    [pull],
  );
  const move = (d: number) => go(Math.round(lens.current.to) + d);
  const goTo = (i: number) => go(Math.round(lens.current.to + gap(i, lens.current.to)));

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    moved.current = false;
    drag.current = { x: e.clientX, from: lens.current.x, t: e.timeStamp, last: e.clientX, v: 0 };
    lens.current.to = lens.current.x;
  };
  const slide = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const w = stage.current?.clientWidth ?? 1200;
    const unit = w < 760 ? w * 0.56 : Math.min(w * 0.3, 520);
    if (!moved.current && Math.abs(e.clientX - d.x) > 5) {
      moved.current = true;
      stage.current?.setPointerCapture(e.pointerId);
    }
    if (!moved.current) return;
    const dt = Math.max(e.timeStamp - d.t, 1) / 1000;
    d.v = d.v * 0.6 + (-(e.clientX - d.last) / unit / dt) * 0.4;
    d.t = e.timeStamp;
    d.last = e.clientX;
    lens.current.to = d.from - (e.clientX - d.x) / unit;
    pull();
  };
  const drop = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const still = e.timeStamp - d.t > 90;
    go(Math.round(lens.current.to + (still ? 0 : Math.max(-1.2, Math.min(1.2, d.v * 0.22)))));
  };

  const piece = pieces[now];
  const kept = bag.includes(piece.id);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrow keys are a shortcut, the buttons do the same
    <div
      className={s.wrap}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        else if (e.key === "ArrowLeft") move(-1);
        else return;
        e.preventDefault();
      }}
    >
      <ul className={s.cats} aria-label="Categories">
        {categories.map((c) => (
          <li key={c}>
            <button
              type="button"
              aria-pressed={piece.category === c}
              onClick={() => goTo(pieces.findIndex((p) => p.category === c))}
            >
              {c}
            </button>
          </li>
        ))}
      </ul>

      <p className={s.bag} aria-live="polite">
        Bag {bag.length}
      </p>

      <div
        ref={stage}
        className={s.stage}
        onPointerDown={down}
        onPointerMove={slide}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        {pieces.map((p, i) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: a click on a blurred piece is a shortcut for the arrows
          // biome-ignore lint/a11y/useKeyWithClickEvents: arrow keys and buttons do the same
          <div
            key={p.id}
            ref={(el) => {
              items.current[i] = el;
            }}
            className={s.item}
            data-place={i === 0 ? "0" : i === 1 ? "1" : i === N - 1 ? "-1" : undefined}
            style={{ "--ratio": p.w / p.h, "--size": p.size } as CSSProperties}
            aria-hidden={i !== now}
            onClick={() => {
              if (!moved.current && i !== now) goTo(i);
            }}
          >
            <span className={s.shade} />
            {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
            <img
              src={`/sections/product-carousel/${p.id}.webp`}
              width={p.w}
              height={p.h}
              alt={`${p.name}, ${p.kind.toLowerCase()}`}
              draggable={false}
            />
          </div>
        ))}
      </div>

      <div className={s.words}>
        <h2>
          <Letters text={piece.name} />
        </h2>
        <p aria-live="polite">
          {piece.kind} <i aria-hidden="true" /> €{piece.price}
        </p>
        <div className={s.row}>
          <button
            type="button"
            className={s.arrow}
            aria-label="Previous piece"
            onClick={() => move(-1)}
          >
            <ChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            className={s.add}
            aria-pressed={kept}
            onClick={() =>
              setBag((b) => (kept ? b.filter((n) => n !== piece.id) : [...b, piece.id]))
            }
          >
            {kept ? "In your bag" : "Add to bag"}
          </button>
          <button type="button" className={s.arrow} aria-label="Next piece" onClick={() => move(1)}>
            <ChevronRight aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

/** The old word leaves upwards letter by letter while the new one comes up behind it. */
function Letters({ text }: { text: string }) {
  const [pair, setPair] = useState({ text, old: "" });
  if (pair.text !== text) setPair({ text, old: pair.text });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const row = (word: string, kind: string) => (
    <span key={`${kind}-${pair.old}-${word}`} className={kind} aria-hidden="true">
      {[...word].map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: letters have no other identity
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
  return (
    <span className={s.letters} data-ready={ready && pair.old ? "" : undefined}>
      <span className={s.srOnly}>{text}</span>
      {pair.old ? row(pair.old, s.out) : null}
      {row(text, s.in)}
    </span>
  );
}
