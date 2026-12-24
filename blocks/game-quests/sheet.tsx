"use client";

import { type FormEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import s from "./game-quests.module.css";
import { Inked, Stamp, Star, Tally, Wax } from "./ink";
import { type Pile, pose, spot } from "./pile";
import type { Quest } from "./quests";

/** Lets a sheet be dragged out sideways by its top edge. A plain click does the same. */
function useGrip(
  pile: RefObject<Pile | null>,
  id: string,
  depth: number,
  step: number,
  go: () => void,
) {
  const from = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const skip = useRef(false);
  const end = () => {
    const f = from.current;
    from.current = null;
    return f;
  };
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button) return;
      skip.current = false;
      from.current = { x: e.clientX, y: e.clientY, moved: false };
    },
    onPointerMove: (e: PointerEvent) => {
      const f = from.current;
      if (!f) return;
      const dx = e.clientX - f.x;
      if (!f.moved && Math.abs(dx) < 6) return;
      if (!f.moved) e.currentTarget.setPointerCapture(e.pointerId);
      f.moved = true;
      pile.current?.hold(id, dx, e.clientY - f.y);
    },
    onPointerUp: (e: PointerEvent) => {
      const f = end();
      if (!f?.moved) return;
      skip.current = true;
      if (Math.abs(e.clientX - f.x) > 70) go();
      else pile.current?.release(id, spot(depth, step));
    },
    onPointerCancel: () => {
      if (end()?.moved) pile.current?.release(id, spot(depth, step));
    },
    onClick: () => {
      if (!skip.current && depth) go();
      skip.current = false;
    },
  };
}

type Place = {
  pile: RefObject<Pile | null>;
  depth: number;
  count: number;
  step: number;
  /** Bring it to the front, or if it is there, put it at the back. */
  move: () => void;
};

export function Sheet({
  quest,
  ticks,
  sealed,
  pressing,
  tick,
  seal,
  pile,
  depth,
  count,
  step,
  move,
}: Place & {
  quest: Quest;
  ticks: number[];
  sealed: boolean;
  pressing: boolean;
  tick: (i: number) => void;
  seal: () => void;
}) {
  const [start] = useState(() => pose(spot(depth, step)));
  const grip = useGrip(pile, quest.id, depth, step, move);
  const front = depth === 0;
  const ready = quest.steps.every((t, i) => ticks[i] >= t.of);
  const [need, more] = quest.gives;

  return (
    <article
      className={s.sheet}
      data-sheet={quest.id}
      data-front={front || undefined}
      style={{ transform: start, zIndex: count - depth }}
      aria-label={quest.title}
    >
      <div className={s.paper} aria-hidden="true" />
      <header className={s.top} {...grip}>
        <h2 tabIndex={-1}>
          {front ? (
            quest.title
          ) : (
            <button type="button" aria-label={`Pull out ${quest.title}`}>
              {quest.title}
            </button>
          )}
        </h2>
        {sealed && !front && (
          <span className={s.small}>
            <Wax />
            <span className={s.srOnly}>Finished</span>
          </span>
        )}
      </header>
      <div className={s.inner} inert={!front}>
        <p className={s.note}>{quest.note}</p>
        <ul className={s.steps}>
          {quest.steps.map((t, i) => {
            const n = ticks[i];
            const done = n >= t.of;
            return (
              <li key={t.text}>
                <button
                  type="button"
                  aria-pressed={done}
                  disabled={sealed || pressing}
                  onClick={() => tick(i)}
                >
                  <Star on={done} />
                  <Inked text={t.text} done={done} />
                  {t.of > 1 && (
                    <>
                      <Tally n={n} of={t.of} />
                      <span className={s.srOnly}>
                        , {n} of {t.of}
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <footer className={s.foot}>
          <p>
            <b>{quest.xp}</b> experience
            <br />
            {need} <b>+{more}</b>
          </p>
          <div className={s.place4}>
            {sealed ? (
              <span className={s.srOnly}>Sealed</span>
            ) : (
              <button
                type="button"
                aria-disabled={!ready}
                onClick={() => ready && !pressing && seal()}
              >
                {ready ? "Press the seal" : "Not yet"}
              </button>
            )}
            {(sealed || pressing) && (
              <span className={s.pressed} data-fresh={pressing || undefined}>
                <Wax />
              </span>
            )}
            {pressing && <Stamp />}
          </div>
        </footer>
      </div>
      <div className={s.sheen} aria-hidden="true" />
    </article>
  );
}

export function Blank({
  id,
  save,
  cancel,
  pile,
  depth,
  count,
  step,
  move,
}: Place & { id: string; save: (title: string, steps: string[]) => void; cancel: () => void }) {
  const [start] = useState(() => pose(spot(depth, step)));
  const [miss, setMiss] = useState(false);
  const grip = useGrip(pile, id, depth, step, move);
  const front = depth === 0;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title")).trim();
    const steps = data
      .getAll("step")
      .map((v) => String(v).trim())
      .filter(Boolean);
    if (!title || !steps.length) {
      setMiss(true);
      const empty = title ? "step" : "title";
      e.currentTarget.querySelector<HTMLInputElement>(`input[name="${empty}"]`)?.focus();
      return;
    }
    save(title, steps);
  };

  return (
    <article
      className={s.sheet}
      data-sheet={id}
      data-front={front || undefined}
      style={{ transform: start, zIndex: count - depth }}
      aria-label="A new page"
    >
      <div className={s.paper} aria-hidden="true" />
      <header className={s.top} {...grip}>
        <h2 tabIndex={-1}>{front ? "A new page" : <button type="button">A new page</button>}</h2>
      </header>
      <form className={s.inner} inert={!front} onSubmit={submit} noValidate>
        <label className={s.field}>
          <span>What needs doing?</span>
          <input name="title" maxLength={26} autoComplete="off" data-first="" />
        </label>
        <fieldset className={s.field}>
          <legend>In which steps?</legend>
          {["First step", "Second step", "Third step"].map((l) => (
            <span key={l}>
              <Star on={false} />
              <input name="step" aria-label={l} maxLength={60} autoComplete="off" />
            </span>
          ))}
        </fieldset>
        <p className={s.miss} role="status">
          {miss ? "A name and one step, at least." : ""}
        </p>
        <footer className={s.write}>
          <button type="submit">Put it on the pile</button>
          <button type="button" onClick={cancel}>
            Never mind
          </button>
        </footer>
      </form>
      <div className={s.sheen} aria-hidden="true" />
    </article>
  );
}
