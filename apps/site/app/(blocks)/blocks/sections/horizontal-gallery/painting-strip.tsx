"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./horizontal-gallery.module.css";

export interface Painting {
  file: string;
  title: string;
  artist: string;
  life: [number, number];
  year: number;
  painted: string;
}

const RATIO = 0.78;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Heights in px for the current stage: the painting in the centre, then the tall and short rest. */
function sizes(w: number, h: number) {
  if (w < 720) {
    const peak = Math.min(h * 0.4, w * 0.84);
    return { peak, tall: peak * 0.72, short: peak * 0.48, gap: 14 };
  }
  // The second term keeps the loop longer than the screen on very wide windows.
  const u = Math.max(Math.min(w / 1440, h / 900), w / 2400);
  return { peak: 452 * u, tall: 318 * u, short: 206 * u, gap: 22 * u };
}

function Year({ value }: { value: number }) {
  return (
    <span className={s.year}>
      {String(value)
        .split("")
        .map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the four digit places never move
          <span key={i} className={s.digit}>
            <span className={s.reel} style={{ "--d": d, "--i": i } as CSSProperties}>
              {"0123456789".split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
    </span>
  );
}

export function PaintingStrip({ paintings, start }: { paintings: Painting[]; start: number }) {
  const n = paintings.length;
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const [at, setAt] = useState(start);
  const [ready, setReady] = useState(false);
  /** p: which painting is centred, as a running number. to: where the spring pulls it. */
  const m = useRef({
    p: start,
    v: 0,
    to: start,
    raf: 0,
    last: 0,
    pitch: 260,
    held: false,
    seen: true,
    at: start,
  });

  const paint = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const st = m.current;
    const w = el.clientWidth;
    const z = sizes(w, el.closest("section")?.clientHeight ?? 900);
    const height = (k: number) => {
      const d = Math.abs(k - st.p);
      const base = mod(k, 2) ? z.short : z.tall;
      const g = d < 1 ? Math.cos((d * Math.PI) / 2) ** 2 : 0;
      return base + (z.peak - base) * g;
    };
    const a = Math.floor(st.p);
    const half = n / 2;
    const x: Record<number, number> = { [a]: 0 };
    const step = (k: number) => ((height(k) + height(k + 1)) * RATIO) / 2 + z.gap;
    for (let k = a; k < a + half; k++) x[k + 1] = x[k] + step(k);
    for (let k = a; k > a - half + 1; k--) x[k - 1] = x[k] - step(k - 1);
    const origin = x[a + 1] * (st.p - a);
    st.pitch = x[a + 1];
    for (let k = a - half + 1; k <= a + half; k++) {
      const node = items.current[mod(k, n)];
      if (!node) continue;
      node.style.transform = `translate(-50%, -50%) translate3d(${w / 2 + x[k] - origin}px, 0, 0) scale(${height(k) / z.peak})`;
      node.dataset.k = String(k);
    }
    el.style.setProperty("--peak", `${z.peak}px`);
    const near = Math.round(st.p);
    if (near !== st.at) {
      st.at = near;
      setAt(near);
    }
  }, [n]);

  const run = useCallback(() => {
    const st = m.current;
    if (st.raf || !st.seen) return;
    if (calm()) {
      st.p = st.to;
      st.v = 0;
      paint();
      return;
    }
    st.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - st.last) / 1000, 1 / 30);
      st.last = now;
      if (st.held) {
        st.raf = 0;
        return;
      }
      const w = 6.2;
      for (let i = 0; i < 4; i++) {
        st.v += (w * w * (st.to - st.p) - 1.86 * w * st.v) * (dt / 4);
        st.p += st.v * (dt / 4);
      }
      const done = Math.abs(st.to - st.p) < 0.0006 && Math.abs(st.v) < 0.004;
      if (done) {
        st.p = st.to;
        st.v = 0;
      }
      paint();
      st.raf = done ? 0 : requestAnimationFrame(frame);
    };
    st.raf = requestAnimationFrame(frame);
  }, [paint]);

  useLayoutEffect(() => {
    const st = m.current;
    if (!calm()) st.p = start - 1.6;
    paint();
    setReady(true);
    run();
    return () => {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [paint, run, start]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const st = m.current;
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      st.seen = e.isIntersecting;
      if (st.seen) run();
      else {
        cancelAnimationFrame(st.raf);
        st.raf = 0;
      }
    });
    io.observe(el);

    // The wheel turns the strip while the pointer is over it. After one full round in a single
    // visit it lets go, so the page can never get stuck here.
    let spent = 0;
    let idle = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const move = (raw * (e.deltaMode === 1 ? 32 : 1)) / 280;
      if (Math.abs(spent + move) > n) return;
      e.preventDefault();
      spent += move;
      st.to += move;
      run();
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        st.to = move > 0 ? Math.ceil(st.to - 0.15) : Math.floor(st.to + 0.15);
        run();
      }, 130);
    };
    const leave = () => {
      spent = 0;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      io.disconnect();
      clearTimeout(idle);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerleave", leave);
    };
  }, [n, paint, run]);

  const drag = useRef({ x: 0, t: 0, moved: 0 });
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    m.current.held = true;
    m.current.v = 0;
    drag.current = { x: e.clientX, t: e.timeStamp, moved: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const st = m.current;
    if (!st.held) return;
    const d = drag.current;
    const dx = e.clientX - d.x;
    const dt = Math.max(e.timeStamp - d.t, 1) / 1000;
    const dp = -dx / st.pitch;
    st.p += dp;
    st.v = st.v * 0.6 + (dp / dt) * 0.4;
    d.moved += Math.abs(dx);
    d.x = e.clientX;
    d.t = e.timeStamp;
    paint();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const st = m.current;
    if (!st.held) return;
    st.held = false;
    if (drag.current.moved < 6) {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-k]")
        ?.dataset.k;
      st.to = hit ? Number(hit) : Math.round(st.p);
    } else {
      if (e.timeStamp - drag.current.t > 90) st.v = 0;
      st.v = Math.max(-16, Math.min(16, st.v));
      st.to = Math.round(st.p + st.v * 0.32);
    }
    run();
  };

  const key = (e: KeyboardEvent) => {
    const st = m.current;
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    const here = Math.round(st.to);
    if (by) st.to = here + by;
    else if (e.key === "Home") st.to = here - mod(here, n);
    else if (e.key === "End") st.to = here - mod(here, n) + n - 1;
    else return;
    e.preventDefault();
    run();
  };

  const now = paintings[mod(at, n)];
  const [born, died] = now.life;

  return (
    <>
      <div
        ref={stage}
        className={s.stage}
        data-ready={ready}
        role="slider"
        tabIndex={0}
        aria-label="Paintings, oldest to newest"
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={mod(at, n) + 1}
        aria-valuetext={`${now.title} by ${now.artist}, ${now.painted}`}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {paintings.map((p, i) => (
          <div
            key={p.file}
            ref={(el) => {
              items.current[i] = el;
            }}
            className={s.item}
          >
            {/* biome-ignore lint/performance/noImgElement: a plain img keeps the block portable */}
            <img
              src={`/sections/horizontal-gallery/${p.file}.webp`}
              alt={`${p.title}, ${p.artist}`}
              width={702}
              height={900}
              draggable={false}
            />
          </div>
        ))}
      </div>

      <div className={s.foot}>
        <div className={s.years}>
          <span className={s.hidden}>
            {now.artist}, {born} to {died}
          </span>
          <span aria-hidden="true">
            <Year value={born} />
          </span>
          <span
            className={s.life}
            aria-hidden="true"
            style={{ "--f": (now.year - born) / (died - born) } as CSSProperties}
          />
          <span aria-hidden="true">
            <Year value={died} />
          </span>
        </div>
        <p key={now.file} className={s.credit}>
          <strong>{now.title}</strong>
          <span>
            {now.artist}, {now.painted}
          </span>
        </p>
      </div>
    </>
  );
}
