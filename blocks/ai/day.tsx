"use client";

import { Check, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import s from "./ai.module.css";
import { type Note, notes, spare } from "./data";

const START = 7;
const SPAN = 13;

/** Loose notes that fall into a timed plan, and scatter again on request. */
export function Day() {
  const [list, setList] = useState<Note[]>(notes);
  const [sorted, setSorted] = useState(true);
  const [done, setDone] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [say, setSay] = useState("");
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return;
    // out of sight the plan turns back into a pile, and sorts itself once you arrive
    setSorted(false);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => setSorted(true), 700);
      },
      { threshold: 0.55 },
    );
    let timer = 0;
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const raw = text.trim();
    if (!raw) return;
    const slot = spare[list.length - notes.length];
    if (!slot) {
      setSay("Thursday is full now. I kept that one for Friday at 9:00.");
      setText("");
      return;
    }
    setSorted(false);
    setList([...list, { ...slot, id: slot.time, raw, title: raw[0].toUpperCase() + raw.slice(1) }]);
    setText("");
    setSay(`Found room for it at ${slot.time}.`);
    setTimeout(() => setSorted(true), 900);
  };

  // on a phone the plan is a column, in order of time
  const order = [...list].sort((a, b) => a.hour - b.hour);

  return (
    <div className={s.day}>
      <div
        className={s.stage}
        ref={stage}
        data-sorted={sorted}
        style={{ "--n": list.length } as CSSProperties}
      >
        <div className={s.hours} aria-hidden="true">
          {[8, 10, 12, 14, 16, 18].map((h) => (
            <span key={h} style={{ left: `${((h - START) / SPAN) * 100}%` }}>
              {h}:00
            </span>
          ))}
        </div>
        <ul>
          {list.map((n, i) => {
            const row = order.indexOf(n);
            return (
              <li
                key={n.id}
                style={
                  {
                    "--x": n.pile[0],
                    "--y": `${n.pile[1]}px`,
                    "--r": `${n.pile[2]}deg`,
                    "--sx": n.small[0],
                    "--sy": `${n.small[1]}px`,
                    "--sr": `${n.small[2]}deg`,
                    "--at": ((n.hour - START) / SPAN) * 100,
                    "--lane": n.lane,
                    "--row": row,
                    "--i": i,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  className={s.note}
                  aria-pressed={done.includes(n.id)}
                  aria-label={`${n.time}, ${n.title}`}
                  onClick={() => {
                    if (!sorted) return setSorted(true);
                    setDone((d) => (d.includes(n.id) ? d.filter((x) => x !== n.id) : [...d, n.id]));
                  }}
                >
                  <span className={s.raw} aria-hidden="true">
                    {n.raw}
                  </span>
                  <span className={s.clean} aria-hidden="true">
                    <b>
                      {n.time}
                      <i>
                        <Check />
                      </i>
                    </b>
                    {n.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={s.dayBar}>
        <button type="button" className={s.ghost} onClick={() => setSorted(!sorted)}>
          {sorted ? "Show me the mess" : "Sort my Thursday"}
        </button>
        <form onSubmit={add}>
          <label className={s.sr} htmlFor="oriel-note">
            Add a note of your own
          </label>
          <input
            id="oriel-note"
            value={text}
            maxLength={40}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a note of your own"
          />
          <button type="submit" aria-label="Add note">
            <Plus aria-hidden="true" />
          </button>
        </form>
        <p aria-live="polite">{say || "Tap an entry to tick it off."}</p>
      </div>
    </div>
  );
}
