"use client";

import { type CSSProperties, type KeyboardEvent, useRef, useState } from "react";
import { type Day, days } from "./days";
import s from "./schedule.module.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

type RowsProps = { day: Day; open: number | null; onToggle: (row: number) => void };

function Rows({ day, open, onToggle }: RowsProps) {
  return (
    <ol className={s.rows}>
      {day.sessions.map((session, i) => {
        const id = `${day.id}-${i}`;
        const isOpen = open === i;
        return (
          <li key={session.title} className={s.row} data-open={isOpen} style={order(i)}>
            {day.now === i && (
              <p className={s.now}>
                <span>Now, 10:20</span>
              </p>
            )}
            <div className={s.slide}>
              <h3>
                <button
                  type="button"
                  id={`${id}-button`}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-panel`}
                  onClick={() => onToggle(i)}
                >
                  <span className={s.time}>{session.time}</span>
                  <span className={s.name}>
                    <span className={s.title}>{session.title}</span>
                    <span className={s.by}>{session.by}</span>
                  </span>
                  <span className={s.plus} aria-hidden="true" />
                </button>
              </h3>
              {/* biome-ignore lint/a11y/useSemanticElements: an accordion panel is a labelled region, not a page section */}
              <div
                role="region"
                id={`${id}-panel`}
                aria-labelledby={`${id}-button`}
                className={s.panel}
                inert={!isOpen}
              >
                <div className={s.clip}>
                  <div className={s.detail}>
                    <span>{session.room}</span>
                    <p>{session.about}</p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Program() {
  const [{ day, from }, setState] = useState({ day: 0, from: -1 });
  const [open, setOpen] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (next: number) => {
    if (next === day) return;
    setState({ day: next, from: day });
    setOpen(null);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowRight: (day + 1) % days.length,
      ArrowLeft: (day + days.length - 1) % days.length,
      Home: 0,
      End: days.length - 1,
    };
    const next = step[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Days"
        className={s.tabs}
        style={{ "--day": day, "--count": days.length } as CSSProperties}
      >
        <span className={s.block} aria-hidden="true" />
        {days.map((d, i) => (
          <button
            key={d.id}
            ref={(node) => {
              tabs.current[i] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${d.id}`}
            aria-selected={i === day}
            aria-controls={`panel-${d.id}`}
            tabIndex={i === day ? 0 : -1}
            onClick={() => go(i)}
            onKeyDown={onKeyDown}
          >
            <span>{d.name}</span>
            <small>{d.date}</small>
          </button>
        ))}
      </div>

      {/* Every day stays mounted in the same grid cell. A day waits off screen on its own side, so
          moving to a later day always travels left and going back always travels right. */}
      <div className={s.days}>
        {days.map((d, i) => (
          <div
            key={d.id}
            role="tabpanel"
            id={`panel-${d.id}`}
            aria-labelledby={`tab-${d.id}`}
            className={s.day}
            data-side={i === day ? "here" : i < day ? "before" : "after"}
            data-leaving={i === from}
            inert={i !== day}
          >
            <Rows
              day={d}
              open={i === day ? open : null}
              onToggle={(row) => setOpen(row === open ? null : row)}
            />
          </div>
        ))}
      </div>
    </>
  );
}
