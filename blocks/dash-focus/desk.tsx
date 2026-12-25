"use client";

import { Plus, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./dash-focus.module.css";
import {
  type Block,
  days,
  gap,
  long,
  SHORTEST,
  SNAP,
  sums,
  type Waiting,
  waiting,
  week,
} from "./plan";
import { Timer } from "./timer";
import { Vessel } from "./vessel";
import { calm } from "./water";
import { Week } from "./week";

export function Desk() {
  const [blocks, setBlocks] = useState(week);
  const [list, setList] = useState(waiting);
  const [open, setOpen] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const fly = useRef<{ id: string; from: DOMRect } | null>(null);

  const running = blocks.find((b) => b.id === open);
  const [thesis, radio, both] = [sums(blocks, "thesis"), sums(blocks, "radio"), sums(blocks)];
  const change = (id: string, part: Partial<Block>) =>
    setBlocks((all) => all.map((b) => (b.id === id ? { ...b, ...part } : b)));

  const close = useCallback((id: string, worked: number, done: boolean) => {
    setBlocks((all) =>
      all.map((b) => {
        if (b.id !== id) return b;
        if (!done) return { ...b, worked };
        // A block that was finished early gives the rest of its time back to the day.
        const len = Math.min(b.len, Math.max(SHORTEST, Math.ceil(worked / SNAP) * SNAP));
        return { ...b, worked: Math.round(worked), len, done: true };
      }),
    );
    setOpen(null);
    setSaid(done ? `Done, ${long(worked)} added to your week` : "Put back in the week");
  }, []);

  // When the timer closes, the keyboard goes back to the block it came from.
  const came = useRef<string | null>(null);
  useEffect(() => {
    if (!open && came.current)
      document.getElementById(`focus-${came.current}`)?.focus({ preventScroll: true });
    came.current = open;
  }, [open]);

  /** Drops a waiting job into the first gap that is long enough. */
  const plan = (job: Waiting, from: DOMRect) => {
    const spot = gap(blocks, job.len);
    if (!spot) return setSaid("No gap long enough this week");
    fly.current = { id: job.id, from };
    setBlocks([...blocks, { ...job, ...spot, worked: 0 }]);
    setList(list.filter((w) => w.id !== job.id));
    setSaid(`${job.name} is now on ${days[spot.day].long}`);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new block has just been drawn
  useEffect(() => {
    const el = fly.current && document.getElementById(`focus-${fly.current.id}`);
    if (!el || !fly.current) return;
    const { from } = fly.current;
    fly.current = null;
    el.focus({ preventScroll: true });
    const to = el.getBoundingClientRect();
    if (calm() || !to.width) return;
    el.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        { transform: "none" },
      ],
      { duration: 620, easing: "cubic-bezier(0.2, 0.9, 0.2, 1)" },
    );
  }, [blocks.length]);

  return (
    <div className={s.desk}>
      <aside className={s.side} aria-label="Your week">
        <div className={s.top}>
          <a className={s.brand} href="#ebb">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 3a13 13 0 0 1 13 13c-4.3 3.4-8.7 3.4-13 0s-8.7-3.4-13 0A13 13 0 0 1 16 3Z" />
              <path d="M4.5 21.700c3.800-1.900 7.600-1.400 11.500 1.700 3.800 3 7.600 3.500 11.500 1.500A13 13 0 0 1 4.500 21.700Z" />
            </svg>
            Ebb
          </a>
          {(blocks !== week || list !== waiting) && !open && (
            <button
              type="button"
              className={s.reset}
              aria-label="Put the week back as it was"
              onClick={() => {
                setBlocks(week);
                setList(waiting);
                setSaid("The week is back as it was");
              }}
            >
              <RotateCcw size={19} aria-hidden="true" />
            </button>
          )}
        </div>
        <h1>Week 19</h1>
        <div className={s.glass}>
          <p className={s.sum}>
            <b>{long(both.worked)}</b> of {long(both.planned)} done
          </p>
          <Vessel thesis={thesis.worked} radio={radio.worked} planned={both.planned} />
        </div>
        <section className={s.waiting} aria-labelledby="focus-waiting">
          <h2 id="focus-waiting">Not planned yet</h2>
          {list.length ? (
            <ul>
              {list.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    data-kind={w.kind}
                    disabled={open !== null}
                    onClick={(e) => plan(w, e.currentTarget.getBoundingClientRect())}
                  >
                    <span>{w.name}</span>
                    <small>{long(w.len)}</small>
                    <Plus size={18} aria-hidden="true" />
                    <span className={s.unseen}>, put it into the next gap</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>Everything has a place.</p>
          )}
        </section>
      </aside>
      <Week
        blocks={blocks}
        open={open}
        onChange={setBlocks}
        onStart={(id) => {
          setSaid("");
          setOpen(id);
        }}
      >
        {running && (
          <Timer
            key={running.id}
            block={running}
            onMinute={(worked) => change(running.id, { worked })}
            onClose={(worked, done) => close(running.id, worked, done)}
          />
        )}
      </Week>
      <span className={s.unseen} role="status">
        {said}
      </span>
    </div>
  );
}
