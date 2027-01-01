import { type RefObject, useLayoutEffect, useRef } from "react";
import s from "./dash-hiring.module.css";
import { initials, type Person, STAGES, type Stage } from "./data";

type Props = {
  people: Person[];
  open: string;
  other: string | null;
  moved: string | null;
  onOpen: (id: string) => void;
  box: RefObject<HTMLElement | null>;
};

/** Every name remembers where it stood. After a change it starts from there and glides to its new place. */
function useTravel(people: Person[], moved: string | null) {
  const spots = useRef(new Map<string, { x: number; y: number }>());
  const rows = useRef(new Map<string, HTMLLIElement>());
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when somebody changes lists
  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const [id, row] of rows.current) {
      const now = { x: row.offsetLeft, y: row.offsetTop };
      const was = spots.current.get(id);
      spots.current.set(id, now);
      if (calm || !was || (was.x === now.x && was.y === now.y)) continue;
      const x = was.x - now.x;
      const y = was.y - now.y;
      const far = id === moved;
      row.animate(
        far
          ? [
              { transform: `translate(${x}px, ${y}px)`, zIndex: 3 },
              { transform: `translate(${x * 0.45}px, ${y * 0.45 - 16}px) scale(1.06)`, zIndex: 3 },
              { transform: "none", zIndex: 3 },
            ]
          : [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
        { duration: far ? 720 : 420, easing: "cubic-bezier(0.4, 0, 0.15, 1)" },
      );
    }
  }, [people]);
  useLayoutEffect(() => {
    const learn = () => {
      for (const [id, row] of rows.current)
        spots.current.set(id, { x: row.offsetLeft, y: row.offsetTop });
    };
    addEventListener("resize", learn);
    return () => removeEventListener("resize", learn);
  }, []);
  return rows;
}

export function Lists({ people, open, other, moved, onOpen, box }: Props) {
  const rows = useTravel(people, moved);
  return (
    <section className={s.lists} aria-label="Applicants by stage" ref={box}>
      {STAGES.map((stage) => {
        const here = people.filter((p) => p.stage === stage.id);
        return (
          <section key={stage.id} data-stage={stage.id} aria-label={stage.label}>
            <h2>
              <Count n={here.length} />
              {stage.label}
            </h2>
            <ul>
              {here.map((p) => (
                <li
                  key={p.id}
                  ref={(el) => {
                    if (el) rows.current.set(p.id, el);
                    else rows.current.delete(p.id);
                  }}
                >
                  <button
                    type="button"
                    aria-pressed={p.id === open || p.id === other}
                    data-other={p.id === other}
                    onClick={() => onOpen(p.id)}
                  >
                    <i aria-hidden="true">{initials(p.name)}</i>
                    <span>{p.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

const TO = Array.from({ length: 12 }, (_, n) => n);

/** The count is a strip of numbers that rolls to the right one. */
function Count({ n }: { n: number }) {
  return (
    <>
      <span className={s.hidden}>{n} </span>
      <span className={s.count} aria-hidden="true">
        <span style={{ transform: `translateY(${(-n / TO.length) * 100}%)` }}>
          {TO.map((t) => (
            <b key={t}>{t}</b>
          ))}
        </span>
      </span>
    </>
  );
}

export const labelOf = (id: Stage) => STAGES.find((st) => st.id === id)?.label ?? "";
