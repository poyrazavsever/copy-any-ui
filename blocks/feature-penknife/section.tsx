"use client";

import { ArrowRight } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import s from "./feature-penknife.module.css";
import { FEATURES } from "./features";
import { PocketKnife } from "./knife";

export function Penknife() {
  const [open, setOpen] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const last = FEATURES.length - 1;
    let next = open;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = open === last ? 0 : open + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = open === 0 ? last : open - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setOpen(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <h2 id="knife-title" className={s.title}>
        The whole house in one pocket
      </h2>
      <div className={s.stage}>
        <PocketKnife open={open} onOpen={setOpen} />
      </div>
      <div className={s.words}>
        <div className={s.tabs} role="tablist" aria-labelledby="knife-title" onKeyDown={onKey}>
          {FEATURES.map((f, i) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              id={`knife-tab-${f.id}`}
              aria-controls={`knife-panel-${f.id}`}
              aria-selected={i === open}
              tabIndex={i === open ? 0 : -1}
              ref={(node) => {
                tabs.current[i] = node;
              }}
              onClick={() => setOpen(i)}
            >
              {f.tab}
            </button>
          ))}
        </div>
        <div className={s.panels}>
          {FEATURES.map((f, i) => (
            <div
              key={f.id}
              role="tabpanel"
              id={`knife-panel-${f.id}`}
              aria-labelledby={`knife-tab-${f.id}`}
              className={s.panel}
              data-open={i === open || undefined}
              inert={i !== open}
            >
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
          <a className={s.cta} href="#try">
            Try Sill with one flat
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}
