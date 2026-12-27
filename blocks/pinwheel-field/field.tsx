"use client";

import { Wind as WindIcon } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { HAZE, Paper } from "./paper";
import s from "./pinwheel-field.module.css";
import { papers, wheels } from "./wheels";
import { Wind } from "./wind";

/** Seconds without a sweep before the breeze dies down and the page goes to sleep. */
const CALM_AFTER = 25;

type Engine = {
  sweep: (x: number, y: number, at: number) => void;
  lift: () => void;
  gust: () => void;
};

export function Field({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLElement>(null);
  const engine = useRef<Engine | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const [box, sheet, drawing] = [root.current, canvas.current, still.current];
    if (!box || !sheet || !drawing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wind = new Wind(wheels);
    let paper: Paper | null = null;
    let [frame, before, shown, idle, spare, unit] = [0, 0, 0, 0, 0, 1];
    let [closed, seen, ready] = [false, true, false];
    let last: { x: number; y: number; at: number } | null = null;

    // Without WebGL the drawn wheels turn themselves.
    const marks = [...drawing.children].map((el) => ({
      stand: el as HTMLElement,
      wheel: el.querySelector("use") as SVGUseElement,
    }));
    const draw = () => {
      if (paper) return paper.draw(wind.spins, unit);
      wind.spins.forEach((p, i) => {
        const lean = (p.lean / (box.clientHeight - p.y + 30)) * 57;
        marks[i].stand.style.rotate = `${lean.toFixed(2)}deg`;
        marks[i].wheel.style.transform = `rotate(${(p.angle * 57.2958).toFixed(1)}deg)`;
      });
    };
    const measure = () => {
      const style = getComputedStyle(drawing);
      unit = Number.parseFloat(style.fontSize) / 10;
      wind.size(box.clientWidth, box.clientHeight, unit, style.zIndex === "1");
      if (ready) draw();
    };
    const tick = (now: number) => {
      frame = 0;
      if (closed || !seen || document.hidden) return;
      const dt = Math.min(0.05, before ? (now - before) / 1000 : 0.016);
      before = now;
      idle += dt;
      wind.breeze = Math.max(0, Math.min(1, (CALM_AFTER - idle) / 5));
      spare += dt;
      let busy = true;
      for (; spare > 0; spare -= 1 / 120) busy = wind.step(1 / 120);
      draw();
      if (meter.current && (now - shown > 140 || !busy)) {
        shown = now;
        meter.current.textContent = String(Math.round(wind.watts * 1000));
      }
      if (busy) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || closed || !ready || !seen || document.hidden) return;
      before = 0;
      frame = requestAnimationFrame(tick);
    };

    engine.current = {
      sweep(x, y, at) {
        const from = last;
        last = { x, y, at };
        idle = 0;
        wake();
        if (!from || at - from.at > 120 || at === from.at) return;
        const seconds = Math.max(0.006, (at - from.at) / 1000);
        const [dx, dy] = [x - from.x, y - from.y];
        // A quick sweep jumps far between two events: blow along the whole way.
        const steps = Math.min(8, Math.ceil(Math.hypot(dx, dy) / (60 * unit)));
        for (let i = 1; i <= steps; i++)
          wind.push(
            from.x + (dx * i) / steps,
            from.y + (dy * i) / steps,
            (dx / seconds) * 0.8,
            (dy / seconds) * 0.8,
            150 * unit,
          );
      },
      lift() {
        last = null;
      },
      gust() {
        idle = 0;
        wind.gust(1300 * Math.max(0.55, box.clientWidth / 1440));
        wake();
      },
    };

    const watch = new ResizeObserver(measure);
    watch.observe(box);
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      wake();
    });
    sight.observe(box);
    document.addEventListener("visibilitychange", wake);
    const lost = (e: Event) => {
      e.preventDefault();
      paper = null;
      setLive(false);
    };
    sheet.addEventListener("webglcontextlost", lost);

    const begin = () => {
      if (closed) return;
      ready = true;
      measure();
      engine.current?.gust();
    };
    try {
      const made = new Paper(sheet, wheels.length);
      made.ready().then((ok) => {
        if (closed) return;
        if (ok) {
          paper = made;
          setLive(true);
        }
        begin();
      });
    } catch {
      begin();
    }
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", wake);
      sheet.removeEventListener("webglcontextlost", lost);
      engine.current = null;
    };
  }, []);

  const move = (e: PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    if (box) engine.current?.sweep(e.clientX - box.left, e.clientY - box.top, e.timeStamp);
  };

  return (
    <section
      ref={root}
      className={s.hero}
      data-live={live}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={() => engine.current?.lift()}
      onPointerUp={(e) => e.pointerType !== "mouse" && engine.current?.lift()}
      onPointerCancel={() => engine.current?.lift()}
    >
      <svg width="0" height="0" className={s.pattern} aria-hidden="true">
        <symbol id="pinwheel-sheet" viewBox="-100 -100 200 200">
          {[0, 90, 180, 270].map((turn) => (
            <g key={turn} transform={`rotate(${turn})`}>
              <path d="M0 0H40L46-6V-47L0-100Z" fill="var(--front)" />
              <path d="M0 0 34-49 46-51V0Z" fill="var(--hero-fg)" opacity=".16" />
              <path d="M0 0H39Q46-1 46-8V-47Z" fill="var(--back)" />
            </g>
          ))}
          <circle r="6.5" fill="var(--hero-fg)" />
        </symbol>
      </svg>
      <div ref={still} className={s.still} aria-hidden="true">
        {wheels.map((w) => (
          <i
            key={w.id}
            style={
              {
                "--x": w.wide.x,
                "--y": w.wide.y,
                "--r": w.wide.r,
                "--tx": w.tall.x,
                "--ty": w.tall.y,
                "--tr": w.tall.r,
                "--front": `var(${papers[w.paper][0]})`,
                "--back": `var(${papers[w.paper][1]})`,
                "--thin": Math.cos(w.yaw).toFixed(3),
                opacity: 1 - HAZE[w.depth],
              } as CSSProperties
            }
          >
            <svg viewBox="-100 -100 200 200" aria-hidden="true">
              <use
                href="#pinwheel-sheet"
                x="-100"
                y="-100"
                width="200"
                height="200"
                style={{ transform: `rotate(${Math.round(w.turn * 57.2958)}deg)` }}
              />
            </svg>
          </i>
        ))}
      </div>
      <canvas ref={canvas} />
      {children}
      <div className={s.reading}>
        <button type="button" className={s.gust} onClick={() => engine.current?.gust()}>
          <WindIcon aria-hidden="true" />
          Send a gust
        </button>
        <p>
          <b ref={meter}>0</b> milliwatts <span>from {wheels.length} paper wheels</span>
        </p>
      </div>
    </section>
  );
}
