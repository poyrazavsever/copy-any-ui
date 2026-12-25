"use client";

import { ArrowRight, RotateCcw, Undo2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Bowl, type Move } from "./bowl";
import { Chart } from "./chart";
import s from "./game-colours.module.css";
import { calm } from "./gl";
import { Island, type Pour } from "./island";
import { blend, count, css, levels, likeness, type Mix, paints, read } from "./pigments";

const empty: Mix = [0, 0, 0, 0, 0];
/** No bowl holds more. */
const MOST = 12;
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const scales = [
  { id: "light", name: "Dark, light", from: 0, to: 100 },
  { id: "red", name: "Green, red", from: -50, to: 50 },
  { id: "yellow", name: "Blue, yellow", from: -50, to: 50 },
] as const;

const verdict = (points: number) =>
  points >= 96
    ? "You cannot see where the beach ends."
    : points >= 86
      ? "A gull would not notice."
      : points >= 70
        ? "Close. The tide line still shows."
        : "Lovely colour. Wrong island.";

const signed = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

export type Best = { points: number; paint: string };

export function Game() {
  const head = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  // The first bowl comes with a drop of yellow in it, so there is something to add to.
  const [drops, setDrops] = useState<number[]>([2]);
  const [move, setMove] = useState<Move>({ id: 1, kind: "drop", paint: 2 });
  const [numbers, setNumbers] = useState(false);
  const [pour, setPour] = useState<Pour | null>(null);
  const [done, setDone] = useState<{ points: number; used: number } | null>(null);
  const [best, setBest] = useState<Record<number, Best>>({});

  const level = levels[at];
  const par = count(level.recipe);
  const shore = useMemo(() => blend(level.recipe), [level]);
  const mix = useMemo(
    () => empty.map((_, i) => drops.filter((d) => d === i).length) as unknown as Mix,
    [drops],
  );
  const mine = drops.length ? blend(mix) : null;
  const goal = read(shore);
  const now = mine && read(mine);
  const total = Object.values(best).reduce((sum, b) => sum + b.points, 0);
  const busy = pour !== null;

  const act = (kind: Move["kind"], paint = 0) => setMove((m) => ({ id: m.id + 1, kind, paint }));
  const add = (i: number) => {
    if (busy || drops.length >= MOST) return;
    setDrops([...drops, i]);
    act("drop", i);
  };
  const back = () => {
    const rest = drops.slice(0, -1);
    setDrops(rest);
    act(rest.length ? "back" : "empty");
  };
  const fresh = (to: number) => {
    setAt(to);
    setPour(null);
    setDone(null);
    setDrops([]);
    act("empty");
  };
  const tip = () => {
    if (!mine || busy) return;
    setPour({ id: move.id, paint: mine });
    // On a phone the island is further up the page.
    head.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    act("empty");
  };
  const landed = () => {
    if (!mine) return;
    const points = Math.max(0, likeness(shore, mine) - Math.max(0, drops.length - par) * 2);
    setDone({ points, used: drops.length });
    setBest((b) =>
      points > (b[at]?.points ?? -1) ? { ...b, [at]: { points, paint: css(mine) } } : b,
    );
  };

  return (
    <div className={s.game}>
      <Island
        level={level}
        pour={pour}
        onPoured={landed}
        label={`${level.name}, a small mountain island with a coloured beach${done ? ", now painted" : ""}`}
      />

      <header ref={head} className={s.head}>
        <h1>Match the shore</h1>
        <div className={s.word} aria-live="polite">
          {done ? (
            <>
              <p className={s.points}>
                <b>{done.points}</b> of 100
              </p>
              <p>{verdict(done.points)}</p>
            </>
          ) : (
            <p>
              <strong>{level.name}</strong>
              <br />
              {words[par]} drops will do.
            </p>
          )}
        </div>
      </header>

      <Chart at={at} best={best} total={total} onPick={fresh} />

      <section className={s.card} aria-label="Mixing">
        <div className={s.pair}>
          <p style={{ background: css(shore) }}>
            <span>Shore</span>
          </p>
          <p
            style={mine ? { background: css(mine) } : undefined}
            data-empty={mine ? undefined : ""}
          >
            <span>Yours</span>
          </p>
        </div>

        {numbers && (
          <dl className={s.numbers}>
            {scales.map(({ id, name, from, to }) => {
              const place = (v: number) =>
                `${Math.max(1, Math.min(99, ((v - from) / (to - from)) * 100))}%`;
              return (
                <div key={id}>
                  <dt>{name}</dt>
                  <dd>
                    <i aria-hidden="true">
                      <b style={{ left: place(goal[id]) }} />
                      {now && <u style={{ left: place(now[id]) }} />}
                    </i>
                    <span>
                      <span className={s.hidden}>shore </span>
                      {signed(goal[id])}
                    </span>
                    <span>
                      <span className={s.hidden}>yours </span>
                      {now ? signed(now[id]) : "–"}
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        )}

        <Bowl
          mix={mix}
          move={move}
          label={
            busy
              ? "The bowl is empty, the paint is on the island"
              : drops.length
                ? `Bowl with ${drops.length} ${drops.length === 1 ? "drop" : "drops"}: ${paints
                    .map((p, i) => (mix[i] ? `${mix[i]} ${p.name.toLowerCase()}` : ""))
                    .filter(Boolean)
                    .join(", ")}`
                : "An empty bowl"
          }
        />

        <fieldset className={s.paints} disabled={busy || drops.length >= MOST}>
          <legend className={s.hidden}>Add a drop</legend>
          {paints.map((p, i) => (
            <button key={p.id} type="button" onClick={() => add(i)} data-paint={p.id}>
              <span className={s.dab} style={{ background: p.hex }}>
                {mix[i] > 0 && <b>{mix[i]}</b>}
              </span>
              {p.name}
            </button>
          ))}
        </fieldset>

        <div className={s.acts}>
          {done ? (
            <>
              <button
                type="button"
                className={s.main}
                onClick={() => fresh((at + 1) % levels.length)}
              >
                {at === levels.length - 1 ? "Back to the first" : "Next island"}
                <ArrowRight size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={s.round}
                aria-label="Mix this one again"
                onClick={() => fresh(at)}
              >
                <RotateCcw size={20} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={s.main}
                disabled={!mine}
                aria-disabled={busy}
                onClick={tip}
              >
                {busy ? "Pouring" : "Pour it"}
              </button>
              <button
                type="button"
                className={s.round}
                aria-label="Take the last drop back"
                disabled={!mine || busy}
                onClick={back}
              >
                <Undo2 size={20} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <label className={s.switch}>
          <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
          <span aria-hidden="true" />
          Compare in numbers
        </label>
      </section>
    </div>
  );
}
