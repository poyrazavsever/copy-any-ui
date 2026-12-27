"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { makeRoom, type Room } from "./room";
import { values } from "./values";
import s from "./values-himmeli.module.css";
import type { Drawing } from "./view";

export function Himmeli({ still, first }: { still: Drawing; first: number }) {
  const [value, setValue] = useState(first);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const room = useRef<Room | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (next: number) => {
    setValue(next);
    room.current?.choose(next);
  };
  useEffect(() => {
    if (!stage.current || !svg.current) return;
    const made = makeRoom(stage.current, svg.current, first, (next) => {
      setValue(next);
      made.choose(next);
    });
    room.current = made;
    return () => made.end();
  }, [first]);

  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? values.length - 1
          : step
            ? (value + step + values.length) % values.length
            : -1;
    if (next < 0) return;
    e.preventDefault();
    pick(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className={s.stage} ref={stage} aria-hidden="true">
        <svg
          ref={svg}
          className={s.still}
          viewBox="-500 0 1000 600"
          aria-hidden="true"
          focusable="false"
        >
          <path data-part="shadow" className={s.shadow} d={still.shadow} />
          <path data-part="far" className={s.far} d={still.far} />
          <path data-part="thread" className={s.thread} d={still.thread} />
          <path data-part="near" className={s.straw} d={still.near} />
          <path data-part="chosen" className={s.chosen} d={still.chosen} />
        </svg>
      </div>

      <header className={s.top}>
        <h1>Five things we keep in balance</h1>
        <p>Kivela Strand, architects</p>
      </header>

      <div className={s.words}>
        {values.map((v, i) => (
          <div
            key={v.id}
            id={`himmeli-${v.id}`}
            role="tabpanel"
            aria-labelledby={`himmeli-tab-${v.id}`}
            className={s.panel}
            data-on={i === value ? "" : undefined}
          >
            <p className={s.says}>{v.says}</p>
            <p className={s.costs}>
              <strong>What it costs us</strong> {v.costs}
            </p>
          </div>
        ))}
      </div>

      <div className={s.tabs} role="tablist" aria-label="Our values" onKeyDown={key}>
        {values.map((v, i) => (
          <button
            key={v.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`himmeli-tab-${v.id}`}
            aria-controls={`himmeli-${v.id}`}
            aria-selected={i === value}
            tabIndex={i === value ? 0 : -1}
            onClick={() => pick(i)}
          >
            {v.name}
          </button>
        ))}
      </div>
    </>
  );
}
