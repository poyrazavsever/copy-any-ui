"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type Kind, kindName, talk } from "./data";
import s from "./meeting-notes.module.css";

type Filter = "all" | Kind;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "summary", label: "Summary" },
  { id: "task", label: "Tasks" },
  { id: "decision", label: "Decisions" },
];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The talk on the left, its notes pinned beside the lines they come from. */
export function Talk() {
  const [active, setActive] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const first = useRef(true);
  const touched = useRef(false);

  const connect = useCallback(() => {
    const root = box.current;
    const mark = root?.querySelector(`[data-mark="${active}"]`);
    const note = root?.querySelector(`[data-note="${active}"]`);
    if (!root || !mark || !note || !path.current) return;
    const o = root.getBoundingClientRect();
    const n = note.getBoundingClientRect();
    const rects = [...mark.getClientRects()];
    const top = rects[0];
    const last = rects[rects.length - 1];
    if (!top || !last) return;
    let d: string;
    if (n.left > last.right) {
      // start after the last word of that row, so the wire never crosses text
      const range = document.createRange();
      range.selectNodeContents(mark.parentElement ?? mark);
      const row = [...range.getClientRects()].filter((r) => Math.abs(r.top - top.top) < 8);
      const x1 = Math.max(top.right, ...row.map((r) => r.right)) - o.left + 5;
      const y1 = top.top + top.height / 2 - o.top;
      const x2 = n.left - o.left;
      const y2 = n.top - o.top + 27;
      const start = Math.max(x1, x2 - 90);
      const half = (x2 - start) / 2;
      d = `M${x1} ${y1}H${start}C${start + half} ${y1} ${x2 - half} ${y2} ${x2} ${y2}`;
    } else {
      const x = last.left - o.left + 9;
      const y1 = last.bottom - o.top + 1;
      const y2 = n.top - o.top + 27;
      d = `M${x} ${y1}V${y2 - 9}Q${x} ${y2} ${x + 9} ${y2}H${n.left - o.left}`;
    }
    path.current.setAttribute("d", d);
  }, [active]);

  useEffect(() => {
    connect();
    const watch = new ResizeObserver(connect);
    if (box.current) watch.observe(box.current);
    document.fonts.ready.then(connect);
    return () => watch.disconnect();
  }, [connect]);

  // The stroke along the words, then the line, then the note.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (still()) return;
    const mark = box.current?.querySelector(`[data-mark="${active}"]`);
    const note = box.current?.querySelector(`[data-note="${active}"]`);
    const ease = "cubic-bezier(0.3, 0, 0.15, 1)";
    const runs = [
      mark?.animate([{ backgroundSize: "0% 86%" }, { backgroundSize: "100% 86%" }], {
        duration: 620,
        easing: ease,
      }),
      path.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 320,
        delay: 480,
        easing: ease,
        fill: "backwards",
      }),
      note?.animate(
        [
          { transform: "translateY(18px)", opacity: 0.25 },
          { transform: "translateY(-3px)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 520, delay: 640, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards" },
      ),
    ];
    return () => {
      for (const run of runs) run?.cancel();
    };
  }, [active]);

  // One quiet hint after the page has settled: the marker moves on by itself, once.
  useEffect(() => {
    if (still()) return;
    const id = setTimeout(() => !touched.current && setActive(2), 1500);
    return () => clearTimeout(id);
  }, []);

  const pick = (i: number) => {
    touched.current = true;
    const kind = talk[i]?.note?.kind;
    if (filter !== "all" && kind && kind !== filter) setFilter(kind);
    setActive(i);
  };

  const show = (next: Filter) => {
    touched.current = true;
    setFilter(next);
    if (next !== "all" && talk[active]?.note?.kind !== next)
      setActive(talk.findIndex((l) => l.note?.kind === next));
  };

  return (
    <section className={s.talk} aria-labelledby="talk-title">
      <div className={s.talkHead}>
        <h2 id="talk-title">New shop, Tuesday 14 May</h2>
        <fieldset className={s.filters}>
          <legend className={s.hiddenText}>Show notes</legend>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => show(f.id)}
            >
              {f.label}
            </button>
          ))}
        </fieldset>
      </div>

      <div className={s.lines} ref={box}>
        <svg className={s.wire} aria-hidden="true">
          <path ref={path} pathLength={1} />
        </svg>
        {talk.map((line, i) => {
          const note = line.note;
          const on = i === active;
          const open = !!note && (filter === "all" || filter === note.kind);
          const words = (
            <>
              <span className={s.who}>
                {line.who} <time>{line.at}</time>
              </span>
              <span className={s.words}>
                {line.before}
                {line.mark ? (
                  <span className={s.mark} data-mark={i}>
                    {line.mark}
                  </span>
                ) : null}
                {line.after}
              </span>
            </>
          );
          return (
            <div
              className={s.line}
              key={`${line.at} ${line.who}`}
              data-on={on || undefined}
              data-open={open || undefined}
            >
              {note ? (
                <button type="button" className={s.said} aria-pressed={on} onClick={() => pick(i)}>
                  {words}
                </button>
              ) : (
                <p className={s.said}>{words}</p>
              )}
              {note && open ? (
                <button
                  type="button"
                  className={s.note}
                  data-note={i}
                  data-kind={note.kind}
                  aria-pressed={on}
                  onClick={() => pick(i)}
                >
                  <span>
                    {kindName[note.kind]}
                    {note.meta ? `: ${note.meta}` : ""}
                  </span>
                  <b>{note.text}</b>
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
