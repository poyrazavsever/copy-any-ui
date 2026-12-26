import { ChevronLeft, ChevronRight, Lock, Play, X } from "lucide-react";
import { type KeyboardEvent, useRef } from "react";
import { Icon } from "./drawings";
import s from "./game-map.module.css";
import {
  type Action,
  buried,
  COUNT,
  findsOf,
  LANDS,
  near,
  par,
  SQUARES,
  type State,
  sizeOf,
  status,
  total,
} from "./state";

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

export function Stars({ got, name }: { got: number; name?: string }) {
  const row = [1, 2, 3].map((i) => (
    <Icon key={i} id="star" className={i <= got ? s.starOn : s.starOff} />
  ));
  if (!name) return <span className={s.stars}>{row}</span>;
  return (
    <span className={s.stars} role="img" aria-label={name}>
      {row}
    </span>
  );
}

/** What stands in the way of a square, in plain words. */
function wayIn(state: State, n: number) {
  const q = SQUARES[n - 1];
  const st = status(state, n);
  if (st === "clouds")
    return `The clouds over ${LANDS[q.land].name.toLowerCase()} part when you beat square ${LANDS[q.land - 1].to}.`;
  if (st === "ahead" && q.kind === "secret")
    return `Land right on it with a throw, or bring ${q.need} stars. You have ${total(state)}.`;
  if (st === "ahead")
    return `${n - state.at} ${n - state.at === 1 ? "square" : "squares"} ahead. Throw the dice to get here.`;
  if (st === "shut")
    return `A secret. It opens with ${q.need} stars, and you have ${total(state)}.`;
  return "";
}

export function Card({ state, act }: { state: State; act: (a: Action) => void }) {
  const q = SQUARES[state.look - 1];
  const land = LANDS[q.land];
  const st = status(state, q.n);
  const shut = wayIn(state, q.n);
  const got = state.stars[q.n - 1];
  const best = state.best[q.n - 1];
  const secret = q.kind === "secret" && shut !== "";
  const moving = state.route.length > 0;
  return (
    <section className={s.card} data-land={q.land} data-kind={q.kind} aria-label="Level card">
      <header className={s.cardHead}>
        <button
          type="button"
          className={s.step}
          aria-label="Square before"
          disabled={q.n === 1 || moving}
          onClick={() => act({ type: "look", n: q.n - 1 })}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <span className={s.big}>{secret ? "?" : q.n}</span>
        <button
          type="button"
          className={s.step}
          aria-label="Next square"
          disabled={q.n === COUNT || moving}
          onClick={() => act({ type: "look", n: q.n + 1 })}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </header>
      <h2 className={s.name}>{secret ? "A secret square" : q.name}</h2>
      {state.dig ? (
        <Digging key={state.dig.n} state={state} act={act} />
      ) : (
        <>
          {!secret && (
            <p className={s.goal}>
              Dig up {findsOf(q.n)} {land.finds}. {par(q.n)[0]} digs or fewer give three stars.
            </p>
          )}
          {shut ? (
            <p className={s.shut}>
              <Lock aria-hidden="true" />
              {shut}
            </p>
          ) : (
            <>
              <div className={s.score}>
                <Stars got={got} name={`${got} of 3 stars`} />
                <span>{best ? `Best time ${clock(best)}` : "Not played yet"}</span>
              </div>
              <button
                type="button"
                className={s.play}
                disabled={moving}
                onClick={() => act({ type: "start" })}
              >
                <Play aria-hidden="true" />
                {st === "done" ? "Play again" : "Play"}
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

function Digging({ state, act }: { state: State; act: (a: Action) => void }) {
  const begun = useRef(0);
  const grid = useRef<HTMLFieldSetElement>(null);
  const d = state.dig;
  if (!d) return null;
  const k = sizeOf(d.n);
  const land = SQUARES[d.n - 1].land;
  const things = buried(d.n);
  const left = things.filter((t) => !d.dug.includes(t)).length;
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -k, ArrowDown: k }[e.key];
    const all = [...(grid.current?.querySelectorAll("button") ?? [])];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (!by || i < 0) return;
    e.preventDefault();
    if (Math.abs(by) === 1 && Math.floor((i + by) / k) !== Math.floor(i / k)) return;
    all[i + by]?.focus();
  };
  return (
    <div className={s.digging}>
      <p className={s.count}>
        <span>
          {d.won
            ? "All found"
            : `${left} ${left === 1 ? LANDS[land].find : LANDS[land].finds} left`}
        </span>
        <span>
          {d.dug.length} {d.dug.length === 1 ? "dig" : "digs"}
        </span>
      </p>
      <fieldset
        ref={grid}
        className={s.grid}
        style={{ gridTemplateColumns: `repeat(${k}, 1fr)` }}
        onKeyDown={keys}
        aria-label="Hills to dig, arrow keys move"
      >
        {Array.from({ length: k * k }, (_, i) => {
          const open = d.dug.includes(i);
          const hit = open && things.includes(i);
          const next = open && !hit ? near(d.n, i) : 0;
          const where = `Row ${Math.floor(i / k) + 1}, column ${(i % k) + 1}`;
          return (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: a hill is its place
              key={i}
              type="button"
              className={s.hill}
              data-open={open || undefined}
              data-hit={hit || undefined}
              tabIndex={i === (d.dug.at(-1) ?? 0) ? 0 : -1}
              aria-label={`${where}: ${hit ? LANDS[land].find : open ? `empty, ${next} close by` : "a hill"}`}
              onClick={(e) => {
                if (!begun.current) begun.current = e.timeStamp;
                act({ type: "dig", spot: i, ms: e.timeStamp - begun.current });
              }}
            >
              {hit ? (
                <svg viewBox="0 0 32 32" aria-hidden="true">
                  <use href={`#map-find-${land}`} />
                </svg>
              ) : (
                next || null
              )}
            </button>
          );
        })}
      </fieldset>
      {d.won ? (
        <div className={s.won}>
          <Stars got={d.won} name={`${d.won} of 3 stars`} />
          <span>in {clock(Math.max(1, Math.round(d.ms / 1000)))}</span>
          <button
            type="button"
            className={s.done}
            data-done=""
            onClick={() => act({ type: "leave" })}
          >
            Done
          </button>
        </div>
      ) : (
        <p className={s.rule}>
          <span>A number counts what lies right next to it.</span>
          <button
            type="button"
            className={s.leave}
            aria-label="Stop digging"
            onClick={() => act({ type: "leave" })}
          >
            <X aria-hidden="true" />
          </button>
        </p>
      )}
    </div>
  );
}
