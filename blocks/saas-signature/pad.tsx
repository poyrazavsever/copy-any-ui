"use client";

import { type PointerEvent, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { type Dab, DRY_AFTER, ink, type Point, retime, wetness } from "./ink";
import s from "./saas-signature.module.css";

/** Where the signing line runs, as a share of the pad's height. The CSS uses the same number. */
const LINE = 0.76;

type Props = {
  mode: "draw" | "type";
  strokes: Dab[][];
  name: string;
  signed: boolean;
  /** Counts up to play the signature once more. */
  take: number;
  inputRef: RefObject<HTMLInputElement | null>;
  onStroke: (dabs: Dab[]) => void;
  onName: (name: string) => void;
  onEnter: () => void;
  onWritten: () => void;
};

type Rgb = [number, number, number];

/** Reads any CSS colour as numbers, by painting one pixel with it. */
function rgb(color: string): Rgb {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [20, 30, 110];
  g.fillStyle = color;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return [r, gr, b];
}

const blend = (dry: Rgb, wet: Rgb, f: number) =>
  `rgb(${dry.map((v, i) => Math.round(v + (wet[i] - v) * f)).join(" ")})`;

export function Pad(props: Props) {
  const { mode, strokes, name, signed, take, inputRef, onStroke, onName, onEnter, onWritten } =
    props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<Point[]>([]);
  const wake = useRef(() => {});
  const written = useRef(onWritten);
  const [type, setType] = useState({ size: 80, top: 0 });

  useEffect(() => {
    written.current = onWritten;
  });

  /** The same size and baseline for the typed name in the field and on the canvas. */
  const fit = useCallback((g: CanvasRenderingContext2D, w: number, h: number, text: string) => {
    const family = getComputedStyle(g.canvas).getPropertyValue("--font-script");
    const full = Math.min(h * 0.54, 140);
    g.font = `${full}px ${family}`;
    const wide = g.measureText(text || "Your name").width;
    const size = Math.max(26, Math.min(full, (full * w * 0.84) / Math.max(1, wide)));
    g.font = `${size}px ${family}`;
    const m = g.measureText(text);
    return { size, wide: m.width, lift: (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: take restarts the replay
  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const css = getComputedStyle(el);
    const dry = rgb(css.getPropertyValue("--sec-ink"));
    const wet = rgb(css.getPropertyValue("--sec-ink-wet"));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const plan = retime(strokes);
    const wipe = 700 + Math.min(1100, name.length * 75);
    const end = mode === "draw" ? plan.end : wipe;
    let start = -1;
    let told = false;
    let frame = 0;

    const line = (dabs: Dab[], now: number, w: number) => {
      const k = w / 1000;
      for (let i = 0; i < dabs.length; i++) {
        const d = dabs[i];
        if (d.t > now) break;
        const damp = still ? 0 : wetness(now - d.t);
        const from = dabs[i - 1] ?? d;
        g.strokeStyle = blend(dry, wet, damp);
        // Wet ink stands a little proud of the paper and sinks in as it dries.
        g.lineWidth = d.w * k * (1 + damp * 0.28);
        g.beginPath();
        g.moveTo(from.x * k, from.y * k);
        g.lineTo(d.x * k + 0.01, d.y * k);
        g.stroke();
      }
    };

    const typed = (now: number, w: number, h: number) => {
      const { wide, size } = fit(g, w, h, name);
      const x = w * 0.05;
      const reach = wide + size * 0.6;
      const f = Math.min(1, Math.max(0, now / wipe));
      const front = f < 1 ? 0.35 * f + 0.65 * f * f * (3 - 2 * f) : 1;
      const paint = g.createLinearGradient(x, 0, x + reach, 0);
      for (let i = 0; i <= 10; i++)
        paint.addColorStop(i / 10, blend(dry, wet, still ? 0 : wetness(now - (i / 10) * wipe)));
      g.save();
      g.beginPath();
      g.rect(0, 0, still ? w : x + front * reach, h);
      g.clip();
      g.fillStyle = paint;
      g.textBaseline = "alphabetic";
      g.fillText(name, x, h * LINE - size * 0.06);
      g.restore();
    };

    const draw = (time: number) => {
      frame = 0;
      const ratio = Math.min(2, devicePixelRatio || 1);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
        el.width = Math.round(w * ratio);
        el.height = Math.round(h * ratio);
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      g.lineJoin = "round";
      if (signed) {
        if (start < 0) start = time;
        const now = still ? Infinity : time - start;
        if (mode === "draw") for (const stroke of plan.strokes) line(stroke, now, w);
        else typed(now, w, h);
        if (now >= end && !told) {
          told = true;
          written.current();
        }
        if (now < end + DRY_AFTER) wake.current();
        return;
      }
      if (mode === "type") return;
      let newest = 0;
      const now = performance.now();
      const pen = penFor(w);
      for (const dabs of live.current.length ? [...strokes, ink(live.current, pen)] : strokes) {
        line(dabs, now, w);
        newest = Math.max(newest, dabs[dabs.length - 1]?.t ?? 0);
      }
      if (!still && now - newest < DRY_AFTER) wake.current();
    };

    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const { size, lift } = fit(g, w, h, name);
      setType((old) => {
        const top = h * LINE - size * 0.06 - lift;
        return old.size === size && old.top === top ? old : { size, top };
      });
      wake.current();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    let gone = false;
    if (mode === "type")
      document.fonts.load(`80px ${css.getPropertyValue("--font-script")}`).then(() => {
        if (!gone) measure();
      });
    return () => {
      gone = true;
      watch.disconnect();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, [mode, strokes, name, signed, take, fit]);

  const canDraw = mode === "draw" && !signed;

  const add = (e: PointerEvent<HTMLDivElement>) => {
    const area = e.currentTarget.getBoundingClientRect();
    const many = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const p of many.length ? many : [e.nativeEvent])
      live.current.push({
        x: ((p.clientX - area.left) * 1000) / area.width,
        y: ((p.clientY - area.top) * 1000) / area.width,
        t: p.timeStamp,
      });
    wake.current();
  };

  const lift = (e: PointerEvent<HTMLDivElement>) => {
    if (!live.current.length) return;
    const dabs = ink(live.current, penFor(e.currentTarget.clientWidth));
    live.current = [];
    onStroke(dabs);
  };

  return (
    <div
      className={s.pad}
      data-draw={canDraw || undefined}
      onPointerDown={(e) => {
        if (!canDraw || !e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        live.current = [];
        add(e);
      }}
      onPointerMove={(e) => {
        if (live.current.length && e.isPrimary) add(e);
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
    >
      {canDraw && !strokes.length && (
        <span className={s.here} aria-hidden="true">
          Sign here
        </span>
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label={
          signed
            ? mode === "type"
              ? `Your signature: ${name}`
              : "Your signature"
            : "Your signature line. Draw on it, or choose Type to use the keyboard."
        }
      />
      {mode === "type" && !signed && (
        <input
          ref={inputRef}
          className={s.typed}
          style={{ fontSize: type.size, top: type.top }}
          value={name}
          maxLength={32}
          aria-label="Type your name to sign"
          placeholder="Your name"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            // Focus moves to a button next, which must not feel the same key press.
            e.preventDefault();
            onEnter();
          }}
        />
      )}
    </div>
  );
}

/** A nib between 2.6 and 4.6 px wide on screen, in thousandths of the pad. */
function penFor(width: number) {
  return (Math.min(4.6, Math.max(2.8, width * 0.0062)) * 1000) / Math.max(1, width);
}
