"use client";

import { KeyRound, Pause, Play, Search, X } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import { OpenCall } from "./call";
import { Columns, type Span } from "./columns";
import s from "./dash-logs.module.css";
import {
  type Call,
  clock,
  failed,
  firstCalls,
  fits,
  fullClock,
  minuteOf,
  SLOW,
  thousands,
  WINDOW,
} from "./data";
import { Keys, type Rotation } from "./keys";
import { useStream } from "./stream";

const PAGE = 60;
const slowest = (list: Call[]) =>
  list.reduce<Call | null>((x, c) => (x && x.ms >= c.ms ? x : c), null);
const middle = (list: Call[]) => {
  const ms = list.map((c) => c.ms).sort((a, b) => a - b);
  return ms.length ? ms[Math.floor((ms.length - 1) / 2)] : 0;
};

export function Log() {
  const box = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [rotations, setRotations] = useState<Rotation[]>([]);
  const dead = rotations.find((r) => r.now)?.key ?? null;
  const { calls, running, setRunning } = useStream(box, dead);
  const [span, setSpan] = useState<Span | null>(null);
  const [words, setWords] = useState("");
  const [open, setOpen] = useState<Call | null>(() => slowest(firstCalls));
  /** On a phone the drawer stays shut until somebody asks for a call. */
  const [asked, setAsked] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const from = minuteOf(calls[calls.length - 1]) - WINDOW + 1;
  const inSight: Span | null = span && span[1] >= from ? [Math.max(from, span[0]), span[1]] : null;
  const list = calls.filter(
    (c) => (!inSight || (minuteOf(c) >= inSight[0] && minuteOf(c) <= inSight[1])) && fits(c, words),
  );
  const top = slowest(list);
  const bad = list.filter(failed).length;

  const show = (c: Call) => {
    setOpen(c);
    setAsked(true);
  };
  const walk = (e: KeyboardEvent<HTMLElement>) => {
    const row = (e.target as HTMLElement).closest("li");
    const next = { ArrowDown: row?.nextElementSibling, ArrowUp: row?.previousElementSibling }[
      e.key
    ];
    if (!next) return;
    e.preventDefault();
    next.querySelector("button")?.focus();
  };

  return (
    <div ref={box} className={s.log} data-open={open !== null} data-asked={asked}>
      <header className={s.top}>
        <h1>Requests</h1>
        <p>Windrow weather API</p>
        <div className={s.find}>
          <Search aria-hidden="true" />
          <input
            type="text"
            value={words}
            aria-label="Filter calls by path, code or a word"
            placeholder="Try rain, 500 or slow"
            onChange={(e) => {
              setWords(e.target.value);
              setShown(PAGE);
            }}
          />
          {words && (
            <button type="button" aria-label="Clear the filter" onClick={() => setWords("")}>
              <X aria-hidden="true" />
            </button>
          )}
        </div>
        <button type="button" className={s.tool} onClick={() => dialog.current?.showModal()}>
          <KeyRound aria-hidden="true" />
          Keys
        </button>
        <button
          type="button"
          className={s.hold}
          data-running={running}
          onClick={() => setRunning(!running)}
        >
          {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {running ? "Hold" : "Run"}
        </button>
      </header>

      <section className={s.now} aria-label="The last hour">
        <div className={s.figures}>
          <p>
            <strong>{thousands(list.length)}</strong> calls
          </p>
          <p data-bad={bad > 0}>
            <strong>{bad}</strong> failed
          </p>
          <p>
            {inSight
              ? `${clock(inSight[0] * 60)} to ${clock((inSight[1] + 1) * 60)}`
              : "In the last hour"}
            <br />
            Typical {thousands(middle(list))} ms
          </p>
        </div>
        <Columns
          calls={calls}
          words={words}
          from={from}
          span={inSight}
          open={open?.id ?? null}
          onSpan={(next) => {
            setSpan(next);
            setShown(PAGE);
          }}
        />
      </section>

      <section className={s.list} aria-label="Calls, newest first">
        <div className={s.ask}>
          <button
            type="button"
            disabled={!top}
            onClick={() => {
              if (top) show(top);
            }}
          >
            Open the slowest
          </button>
          {["failed", "slow"].map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={words.split(" ").includes(w)}
              onClick={() => {
                const all = words.split(" ").filter(Boolean);
                setWords((all.includes(w) ? all.filter((x) => x !== w) : [...all, w]).join(" "));
                setShown(PAGE);
              }}
            >
              {w === "failed" ? "Failed only" : "Slow only"}
            </button>
          ))}
          {inSight && (
            <button type="button" onClick={() => setSpan(null)}>
              Whole hour
            </button>
          )}
          <span>{running ? "Sample calls, faster than real time" : "On hold"}</span>
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys only add to the buttons inside */}
        <div className={s.rows} onKeyDown={walk}>
          {list.length === 0 && (
            <p className={s.none}>No call fits. Clear the filter or the span.</p>
          )}
          <ul>
            {list
              .slice(-shown)
              .reverse()
              .map((c) => (
                <li key={c.id}>
                  <button type="button" aria-pressed={open?.id === c.id} onClick={() => show(c)}>
                    <span>{fullClock(c.t)}</span>
                    <span>{c.method}</span>
                    <span>{c.path}</span>
                    <span data-bad={failed(c)}>{c.code}</span>
                    <i aria-hidden="true">
                      <i
                        data-slow={c.ms >= SLOW}
                        style={{ width: `${Math.max(1, Math.min(100, c.ms / 12))}%` }}
                      />
                    </i>
                    <span>{thousands(c.ms)} ms</span>
                  </button>
                </li>
              ))}
          </ul>
          {list.length > shown && (
            <button type="button" className={s.more} onClick={() => setShown(shown + PAGE)}>
              Show {Math.min(PAGE, list.length - shown)} older calls
            </button>
          )}
        </div>
      </section>

      {open && (
        <aside className={s.drawer} aria-label="Open call">
          <OpenCall
            call={open}
            onClose={() => {
              setOpen(null);
              setAsked(false);
            }}
          />
        </aside>
      )}

      <Keys
        dialog={dialog}
        calls={calls}
        rotations={rotations}
        onRotate={(r) => setRotations((all) => [...all.filter((x) => x.key !== r.key), r])}
        onSwitched={(key) =>
          setRotations((all) => all.map((r) => (r.key === key ? { ...r, now: false } : r)))
        }
      />
    </div>
  );
}
