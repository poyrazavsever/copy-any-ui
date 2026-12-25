"use client";

import { FileUp, Pause, Play, RotateCcw, X } from "lucide-react";
import {
  type CSSProperties,
  type DragEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ink, light, type Make, type Material, rain, sand, thread, tiles } from "./materials";
import s from "./upload-fills.module.css";

type Wait = { key: string; name: string; file: string; value: number; make: Make };

const waits: Wait[] = [
  { key: "sand", name: "Sand", file: "dune-walk.mov", value: 66, make: sand },
  { key: "thread", name: "Thread", file: "quilt-pattern.pdf", value: 31, make: thread },
  { key: "rain", name: "Rain", file: "week-of-weather.csv", value: 79, make: rain },
  { key: "tiles", name: "Tiles", file: "bathroom-plan.dwg", value: 46, make: tiles },
  { key: "ink", name: "Ink", file: "chapter-nine.docx", value: 50, make: ink },
  { key: "light", name: "Light", file: "morning-roll.zip", value: 74, make: light },
];

type Row = {
  el: HTMLElement;
  slider: HTMLElement;
  ctx: CanvasRenderingContext2D;
  material: Material | null;
  w: number;
  h: number;
  ratio: number;
  goal: number;
  v: number;
  t: number;
  energy: number;
  done: number;
  running: boolean;
  held: boolean;
  seconds: number;
  seen: boolean;
  shown: number;
};
type Status = "still" | "running" | "done";
type Api = { start: (i: number, seconds?: number) => void; pause: (i: number) => void };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

export function Waits() {
  const [status, setStatus] = useState<Status[]>(() => waits.map(() => "still"));
  const [names, setNames] = useState<string[]>(() => waits.map((w) => w.file));
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(-1);
  const list = useRef<HTMLUListElement>(null);
  const api = useRef<Api | null>(null);
  const pending = useRef<File | null>(null);
  pending.current = file;

  /** Bigger files take a little longer, between five and nine seconds. Nothing leaves the page. */
  const begin = useCallback((i: number, picked: File) => {
    setNames((all) => all.map((n, k) => (k === i ? picked.name : n)));
    setFile(null);
    setOver(-1);
    api.current?.start(i, 5 + clamp(Math.log10(picked.size + 1) / 9) * 4);
  }, []);

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)");
    const mark = (i: number, next: Status) =>
      setStatus((all) => (all[i] === next ? all : all.map((x, k) => (k === i ? next : x))));
    let raf = 0;
    let last = 0;

    const rows: Row[] = [...ul.children].map((li, i) => {
      const el = li as HTMLElement;
      const canvas = el.querySelector("canvas") as HTMLCanvasElement;
      return {
        el,
        slider: el.querySelector("[role=slider]") as HTMLElement,
        ctx: canvas.getContext("2d") as CanvasRenderingContext2D,
        material: null,
        w: 0,
        h: 0,
        ratio: 1,
        goal: waits[i].value / 100,
        v: waits[i].value / 100,
        t: 4 + i,
        energy: 0,
        done: -1,
        running: false,
        held: false,
        seconds: 9,
        seen: true,
        shown: -1,
      };
    });

    const draw = (row: Row, speed: number, dt: number) => {
      const { ctx, w, h, ratio } = row;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      const edge = row.material?.(ctx, {
        v: row.v,
        speed,
        dt,
        t: row.t,
        energy: row.energy,
        done: row.done,
      });
      const percent = Math.round(row.v * 100);
      row.el.style.setProperty(
        "--x",
        edge === undefined ? `${(row.v * 100).toFixed(2)}%` : `${edge.toFixed(1)}px`,
      );
      row.el.style.setProperty("--n", row.v.toFixed(4));
      if (percent !== row.shown) {
        row.shown = percent;
        for (const n of row.el.querySelectorAll("[data-n]")) n.textContent = String(percent);
        row.slider.setAttribute("aria-valuenow", String(percent));
        row.slider.setAttribute("aria-valuetext", `${percent} percent`);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = clamp((now - last) / 1000, 0.004, 0.05);
      last = now;
      let awake = false;
      for (const [i, row] of rows.entries()) {
        const before = row.v;
        if (row.running) {
          // Uneven, the way real uploads are.
          const pace =
            0.55 +
            0.9 * (0.5 + 0.5 * Math.sin(row.t * 1.9 + i)) * (0.6 + 0.4 * Math.sin(row.t * 5.3));
          row.goal = Math.min(1, row.goal + (dt / row.seconds) * pace);
        }
        row.v += (row.goal - row.v) * (quiet.matches ? 1 : Math.min(1, dt * (row.held ? 16 : 9)));
        if (Math.abs(row.goal - row.v) < 0.0004) row.v = row.goal;
        if (row.v >= 1 && row.done < 0) {
          row.done = quiet.matches ? 9 : 0;
          row.running = false;
          mark(i, "done");
        } else if (row.v < 1 && row.done >= 0) {
          row.done = -1;
          mark(i, "still");
        }
        const busy = row.running || row.v !== before || (row.done >= 0 && row.done < 2.4);
        row.energy = quiet.matches ? 0 : clamp(row.energy + (busy ? dt * 6 : -dt * 0.9));
        if (row.done >= 0) row.done += dt;
        if (!busy && row.energy === 0) {
          if (row.v !== before || row.shown < 0) draw(row, 0, dt);
          continue;
        }
        awake = true;
        const slow = dt * row.energy;
        row.t += slow;
        if (row.seen) draw(row, ((row.v - before) / dt) * row.w, quiet.matches ? 1 : slow);
      }
      if (awake) raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const size = () => {
      for (const [i, row] of rows.entries()) {
        const box = row.el.getBoundingClientRect();
        const w = Math.round(box.width);
        const h = Math.round(box.height);
        if (!w || (w === row.w && h === row.h)) continue;
        row.w = w;
        row.h = h;
        row.ratio = Math.min(devicePixelRatio || 1, w > 1900 ? 1.25 : w > 900 ? 1.5 : 2);
        row.ctx.canvas.width = Math.round(w * row.ratio);
        row.ctx.canvas.height = Math.round(h * row.ratio);
        const css = getComputedStyle(row.el);
        const color = (name: string) => css.getPropertyValue(name).trim();
        row.material = waits[i].make(w, h, row.ratio, {
          ground: color("--ground"),
          fill: color("--fill"),
          deep: color("--deep"),
          glow: color("--glow"),
        });
        draw(row, 0, 1);
      }
    };
    size();
    ul.dataset.ready = "true";
    const sizes = new ResizeObserver(size);
    sizes.observe(ul);
    const sight = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const row = rows.find((r) => r.el === e.target);
        if (row) row.seen = e.isIntersecting;
      }
    });
    for (const row of rows) sight.observe(row.el);

    const pause = (i: number) => {
      rows[i].running = false;
      mark(i, rows[i].done >= 0 && rows[i].goal >= 1 ? "done" : "still");
    };
    const start = (i: number, seconds?: number) => {
      const row = rows[i];
      if (seconds || row.goal >= 1) {
        row.goal = 0;
        row.v = Math.min(row.v, 0.9999);
        row.done = -1;
      }
      row.seconds = seconds ?? 9;
      row.running = true;
      mark(i, "running");
      run();
    };
    api.current = { start, pause };

    // Dragging. A press moves the front to the finger, a plain tap with a file in hand starts it.
    const undo: (() => void)[] = [];
    for (const [i, row] of rows.entries()) {
      let from = 0;
      let moved = false;
      const set = (e: PointerEvent) => {
        const box = row.el.getBoundingClientRect();
        row.goal = clamp((e.clientX - box.left) / box.width);
        if (row.goal > 0.985) row.goal = 1;
        run();
      };
      const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        from = e.clientX;
        moved = false;
        row.held = true;
        row.slider.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!row.held) return;
        if (!moved && Math.abs(e.clientX - from) < 5) return;
        if (!moved) pause(i);
        moved = true;
        set(e);
      };
      const up = (e: PointerEvent) => {
        if (!row.held) return;
        row.held = false;
        if (e.type !== "pointerup" || moved) return;
        if (pending.current) begin(i, pending.current);
        else {
          pause(i);
          set(e);
        }
      };
      const key = (e: KeyboardEvent) => {
        const by = {
          ArrowRight: 1,
          ArrowUp: 1,
          ArrowLeft: -1,
          ArrowDown: -1,
          PageUp: 10,
          PageDown: -10,
        }[e.key];
        if (by) row.goal = clamp(Math.round(row.goal * 100 + by) / 100);
        else if (e.key === "Home") row.goal = 0;
        else if (e.key === "End") row.goal = 1;
        else if (e.key === "Enter" && pending.current) {
          begin(i, pending.current);
          return;
        } else return;
        e.preventDefault();
        pause(i);
        run();
      };
      row.slider.addEventListener("pointerdown", down);
      row.slider.addEventListener("pointermove", move);
      row.slider.addEventListener("pointerup", up);
      row.slider.addEventListener("pointercancel", up);
      row.slider.addEventListener("keydown", key);
      undo.push(() => {
        row.slider.removeEventListener("pointerdown", down);
        row.slider.removeEventListener("pointermove", move);
        row.slider.removeEventListener("pointerup", up);
        row.slider.removeEventListener("pointercancel", up);
        row.slider.removeEventListener("keydown", key);
      });
    }
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      sight.disconnect();
      for (const f of undo) f();
    };
  }, [begin]);

  const drag = (e: DragEvent, i: number) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    e.stopPropagation();
    if (over !== i) setOver(i);
  };
  const drop = (e: DragEvent, i: number) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(-1);
    const picked = e.dataTransfer.files[0];
    if (!picked) return;
    if (i < 0) setFile(picked);
    else begin(i, picked);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: dropping is an extra; the file button does the same.
    <div className={s.page} onDragOver={(e) => drag(e, -1)} onDrop={(e) => drop(e, -1)}>
      <header className={s.head}>
        <h1 className={s.title}>Six ways to wait</h1>
        <div className={s.pick}>
          <p className={s.hint} role="status">
            {file ? (
              <>
                <strong>{file.name}</strong> is ready. Tap a bar to send it.
              </>
            ) : (
              "Drop a file on the wait you like, or drag any bar."
            )}
          </p>
          {file ? (
            <button type="button" className={s.choose} onClick={() => setFile(null)}>
              <X aria-hidden="true" />
              Put it back
            </button>
          ) : (
            <label className={s.choose}>
              <FileUp aria-hidden="true" />
              Choose a file
              <input
                type="file"
                className={s.file}
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      </header>

      <ul ref={list} className={s.list} data-armed={file ? true : undefined}>
        {waits.map((w, i) => {
          const now = status[i];
          const line = file
            ? `Wait with ${w.name.toLowerCase()}`
            : now === "done"
              ? `${names[i]}, all there`
              : names[i];
          const face = (
            <>
              <span className={s.name}>{w.name}</span>
              <span className={s.line}>{line}</span>
              <span className={s.percent}>
                <span data-n>{w.value}</span>
                <span className={s.sign}>%</span>
              </span>
            </>
          );
          return (
            <li
              key={w.key}
              className={s.bar}
              data-material={w.key}
              data-over={over === i || undefined}
              style={{ "--x": `${w.value}%`, "--n": w.value / 100 } as CSSProperties}
              onDragOver={(e) => drag(e, i)}
              onDragLeave={() => setOver(-1)}
              onDrop={(e) => drop(e, i)}
            >
              <canvas className={s.canvas} />
              <div className={s.face}>{face}</div>
              <div className={`${s.face} ${s.onFill}`} aria-hidden="true">
                {face}
              </div>
              <div
                className={s.slider}
                role="slider"
                tabIndex={0}
                aria-label={`${w.name}, ${names[i]}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={w.value}
                aria-valuetext={`${w.value} percent`}
              />
              <button
                type="button"
                className={s.play}
                aria-label={`${now === "running" ? "Pause" : now === "done" ? "Start again" : "Start"} ${w.name.toLowerCase()}`}
                onClick={() => (now === "running" ? api.current?.pause(i) : api.current?.start(i))}
              >
                {now === "running" ? (
                  <Pause aria-hidden="true" />
                ) : now === "done" ? (
                  <RotateCcw aria-hidden="true" />
                ) : (
                  <Play aria-hidden="true" className={s.nudge} />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
