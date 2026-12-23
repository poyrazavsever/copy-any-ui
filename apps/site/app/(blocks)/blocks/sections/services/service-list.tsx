"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import s from "./services.module.css";

export interface Service {
  name: string;
  text: string;
  parts: string[];
  photo: string;
  alt: string;
}

/** One row is always open. Every moving part shares one duration and curve, so the swap reads as one movement. */
export function ServiceList({ services }: { services: Service[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = services.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  };

  return (
    <ol className={s.list}>
      {services.map((v, i) => (
        <li key={v.name} className={s.row} data-open={i === open || undefined}>
          <span className={s.number} aria-hidden="true">
            0{i + 1}/
          </span>
          <div className={s.photo}>
            {/* biome-ignore lint/performance/noImgElement: remote photo in a frame that changes size */}
            <img src={v.photo} alt={v.alt} />
          </div>
          <h3 className={s.title}>
            <button
              type="button"
              ref={(el) => {
                buttons.current[i] = el;
              }}
              aria-expanded={i === open}
              aria-controls={`${id}-${i}`}
              onClick={() => setOpen(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span>{v.name}</span>
            </button>
          </h3>
          <div id={`${id}-${i}`} className={s.panel}>
            <p>{v.text}</p>
            <ul>
              {v.parts.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
