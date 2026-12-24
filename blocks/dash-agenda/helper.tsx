"use client";

import { Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import s from "./dash-agenda.module.css";
import { type Drop, Liquid, useSize } from "./liquid";
import { clock, type Gap, span } from "./month";

type Props = {
  free: Gap[];
  text: string;
  talking: boolean;
  canUndo: boolean;
  onHold: () => void;
  onGather: () => void;
  onUndo: () => void;
};

/** The free time of the day as black shapes. When Tove speaks, they run together into a face. */
export function Helper({ free, text, talking, canUndo, onHold, onGather, onUndo }: Props) {
  const [field, { width, height }] = useSize<HTMLButtonElement>(292, 420);
  const [asked, setAsked] = useState(false);
  const face = talking || asked || free.length === 0;

  const shapes = useMemo(() => {
    // At most five, the longest ones, still in the order of the day.
    const kept = [...free]
      .sort((a, b) => b.to - b.from - (a.to - a.from))
      .slice(0, 5)
      .sort((a, b) => a.from - b.from);
    const pitch = Math.min(108, width / Math.max(1, kept.length));
    const wide = Math.min(72, pitch - 14);
    const floor = height * 0.5 + Math.min(110, height * 0.24);
    const scale = Math.min(1.25, (height * 0.62) / 540 + 0.45);
    return kept.map((g, i) => {
      const h = Math.min(floor - 16, Math.max(18, (g.to - g.from) * scale));
      return {
        gap: g,
        floor,
        x: width / 2 + (i - (kept.length - 1) / 2) * pitch,
        y: floor - h / 2,
        w: Math.min(wide, h),
        h,
      };
    });
  }, [free, width, height]);

  const drops = useMemo<Drop[]>(() => {
    if (!face) return shapes.map(({ x, y, w, h }) => ({ x, y, w, h }));
    const x = width / 2;
    const y = height / 2;
    return [
      { x: x - 56, y: y - 22, w: 60, h: 92, eye: true },
      { x: x + 56, y: y - 22, w: 60, h: 92, eye: true },
      { x, y: y + 72, w: 70, h: 18 },
    ];
  }, [face, shapes, width, height]);

  return (
    <aside className={s.helper} aria-labelledby="agenda-helper">
      <h2 id="agenda-helper" className={s.sideTitle}>
        Tove <span>minds the gaps</span>
      </h2>
      <button
        ref={field}
        type="button"
        className={s.field}
        aria-pressed={asked}
        aria-label="Show Tove's face"
        onClick={() => setAsked(!asked)}
      >
        <Liquid drops={drops} soft={34} round={36} />
        {shapes.map(({ gap, x, floor }) => (
          <span
            key={gap.from}
            className={s.gapLabel}
            data-off={face || undefined}
            style={{ left: x, top: floor + 14 }}
          >
            <b>{span(gap.to - gap.from)}</b>
            {clock(gap.from)}
          </span>
        ))}
      </button>
      <p className={s.says} aria-live="polite">
        {text}
      </p>
      <div className={s.asks}>
        <button type="button" onClick={onHold}>
          Hold an hour for me
        </button>
        <button type="button" onClick={onGather}>
          Gather my free time
        </button>
        <button
          type="button"
          className={s.undo}
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
        >
          <Undo2 aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
