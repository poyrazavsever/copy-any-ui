"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { BoxSign, DayTile } from "./drawings";
import s from "./game-chest.module.css";
import { makeSounds, type Sounds } from "./sound";
import { makeStage, type Stage } from "./stage";
import {
  around,
  days,
  gives,
  inside,
  line,
  type PanelId,
  panels,
  play,
  rewards,
  start,
} from "./state";

const pips = { Common: 1, Fine: 2, Rare: 3 };

export function Game() {
  const [chest, act] = useReducer(play, start);
  const [live, setLive] = useState(false);
  const [loud, setLoud] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLOListElement>(null);
  const list = useRef<HTMLDialogElement>(null);
  const stage = useRef<Stage | null>(null);
  const sounds = useRef<Sounds | null>(null);
  const now = useRef(chest);
  const main = useRef<HTMLButtonElement>(null);
  now.current = chest;

  const push = useCallback((id: PanelId) => {
    if (!gives(now.current, id)) stage.current?.knock(id);
    act({ type: "push", id });
  }, []);

  useEffect(() => {
    if (!root.current || !canvas.current || !still.current || !tags.current) return;
    const gone = new AbortController();
    const made = makeSounds();
    sounds.current = made;
    makeStage(
      root.current,
      canvas.current,
      still.current,
      [...tags.current.children] as HTMLElement[],
      made,
      { push, ready: () => setLive(true), lost: () => setLive(false) },
      gone.signal,
    ).then((it) => {
      if (gone.signal.aborted) it?.stop();
      else {
        stage.current = it;
        it?.show(now.current);
      }
    });
    return () => {
      gone.abort();
      stage.current?.stop();
      stage.current = null;
      made.stop();
    };
  }, [push]);

  useEffect(() => stage.current?.show(chest), [chest]);

  /* The button under the text changes with the box; the keyboard follows it. */
  const phase = useRef(chest.phase);
  useEffect(() => {
    if (phase.current === chest.phase) return;
    phase.current = chest.phase;
    main.current?.focus({ preventScroll: true });
  }, [chest.phase]);

  const hint = () => {
    act({ type: "hint" });
    stage.current?.face(panels[chest.moved].id);
  };

  return (
    <div ref={root} className={s.game} data-phase={chest.phase} data-live={live}>
      <div className={s.stage}>
        <div ref={still} className={s.still} aria-hidden="true">
          {/* biome-ignore lint/performance/noImgElement: a plain picture, so the block runs without Next.js */}
          <img src="/blocks/game-chest/shut.webp" alt="" width={1200} height={1200} />
          {/* biome-ignore lint/performance/noImgElement: a plain picture, so the block runs without Next.js */}
          <img
            src="/blocks/game-chest/open.webp"
            alt=""
            width={1200}
            height={1200}
            loading="lazy"
          />
        </div>
        <canvas ref={canvas} className={s.canvas} />
        <ol
          ref={tags}
          className={s.tags}
          aria-label="Inside the box"
          hidden={chest.phase !== "open"}
        >
          {rewards.map((r) => (
            <li key={r.name}>
              <b>{r.name}</b>
              <span>
                <i data-pips={pips[r.rarity]} aria-hidden="true" />
                {r.rarity}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.words}>
        <h1>Today’s box</h1>
        <p role="status">{line(chest)}</p>

        {chest.phase === "shut" && (
          <>
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a flex row in every browser */}
            <div className={s.panels} role="group" aria-label="Panels of the box">
              {around.map((id) => {
                const i = panels.findIndex((p) => p.id === id);
                return (
                  <button
                    key={id}
                    type="button"
                    data-moved={i < chest.moved}
                    aria-label={`Push the ${panels[i].name.toLowerCase()}${i < chest.moved ? ", moved" : ""}`}
                    title={panels[i].name}
                    onClick={() => push(id)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && stage.current?.face(id)}
                    onPointerLeave={() => stage.current?.face(null)}
                    onFocus={(e) =>
                      e.currentTarget.matches(":focus-visible") && stage.current?.face(id)
                    }
                    onBlur={() => stage.current?.face(null)}
                  >
                    <BoxSign part={id} />
                  </button>
                );
              })}
            </div>
            <div className={s.acts}>
              <button ref={main} type="button" className={s.main} onClick={hint}>
                Give me a hint
              </button>
              <button type="button" className={s.plain} onClick={() => act({ type: "skip" })}>
                Just open it
              </button>
            </div>
            <p className={s.note}>Opening it straight away costs nothing. The prize is the same.</p>
          </>
        )}
        {chest.phase === "open" && (
          <div className={s.acts}>
            <button
              ref={main}
              type="button"
              className={s.main}
              onClick={() => act({ type: "take" })}
            >
              Collect all three
            </button>
          </div>
        )}
        {chest.phase === "taken" && (
          <div className={s.acts}>
            <button
              ref={main}
              type="button"
              className={s.main}
              onClick={() => act({ type: "again" })}
            >
              Play it once more
            </button>
          </div>
        )}
      </div>

      <div className={s.week}>
        <ol aria-label="This week">
          {days.map((d, i) => {
            const taken = chest.taken.includes(i);
            return (
              <li key={d} data-taken={taken} aria-current={i === chest.today ? "date" : undefined}>
                <DayTile day={i} />
                <span>
                  {i === chest.today ? "Today" : d}
                  <em>{taken ? ", collected" : ""}</em>
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" className={s.plain} onClick={() => list.current?.showModal()}>
          What can be inside
        </button>
      </div>

      <button
        type="button"
        className={s.sound}
        aria-pressed={loud}
        aria-label="Sound"
        onClick={() => {
          if (loud) sounds.current?.off();
          else sounds.current?.on();
          setLoud(!loud);
        }}
      >
        {loud ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
      </button>

      <dialog ref={list} className={s.list} aria-labelledby="chest-inside">
        <h2 id="chest-inside">One of each, every day</h2>
        <p>
          Every box holds one common, one fine and one rare thing, drawn evenly from these nine.
          There is nothing to buy, and a day you miss waits for you.
        </p>
        <dl>
          {inside.map((g) => (
            <div key={g.rarity}>
              <dt>
                <i data-pips={pips[g.rarity]} aria-hidden="true" />
                {g.rarity}
              </dt>
              {g.things.map((t) => (
                <dd key={t}>{t}</dd>
              ))}
            </div>
          ))}
        </dl>
        <form method="dialog">
          <button type="submit" className={s.main}>
            Back to the box
          </button>
        </form>
      </dialog>
    </div>
  );
}
