"use client";

import { ArrowRight, Check, RotateCw } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import s from "./game-results.module.css";
import { LapTable } from "./laps";
import type { Motor } from "./motor";
import { Podium } from "./podium";
import { best, clock, fastest, LAPS, order, place, race, seconds, total, you } from "./race";
import { Replay } from "./replay";

const places = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth"];
const tabs = ["Replay", "Lap times"] as const;

function Reward({ kind }: { kind: "cog" | "key" | "paint" }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      {kind === "cog" && (
        <>
          {[0, 45, 90, 135].map((a) => (
            <rect
              key={a}
              x="19"
              y="3"
              width="10"
              height="42"
              rx="2.5"
              transform={`rotate(${a} 24 24)`}
              fill="url(#gr-brass)"
            />
          ))}
          <circle cx="24" cy="24" r="15" fill="url(#gr-brass)" stroke="#9c6410" />
          <circle cx="24" cy="24" r="5.5" fill="var(--sec-bg)" stroke="#9c6410" />
        </>
      )}
      {kind === "key" && (
        <g transform="translate(24 17) scale(0.6)">
          <path d="M-5 0H5V44H-5Z" fill="url(#gr-tin)" stroke="#4d5a65" />
          <path
            fillRule="evenodd"
            d="M-5-6C-12-20-34-20-36-2C-37 14-14 18-5 6H5C14 18 37 14 36-2C34-20 12-20 5-6ZM-28-2C-27-10-16-10-12-2C-15 6-27 7-28-2ZM28-2C27-10 16-10 12-2C15 6 27 7 28-2Z"
            fill="url(#gr-brass)"
            stroke="#7a4d0b"
            strokeWidth="1.5"
          />
        </g>
      )}
      {kind === "paint" && (
        <>
          <path d="M8 14H40V42H8Z" fill="url(#gr-tin)" stroke="#4d5a65" />
          <path d="M8 21H40V35H8Z" fill="#dc2333" />
          <ellipse cx="24" cy="14" rx="16" ry="6" fill="#e6eef2" stroke="#4d5a65" />
          <ellipse cx="24" cy="14" rx="12.5" ry="4.2" fill="#f8ead0" />
        </>
      )}
    </svg>
  );
}

/** Give `onAgain` and `onNext` to go on with your own game. */
export function Results({ onAgain, onNext }: { onAgain?: () => void; onNext?: () => void }) {
  const motor = useRef<Motor | null>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Replay");
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  const other = order[place === 0 ? 1 : 0];
  const gap = seconds(Math.abs(total(you) - total(other)));

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = tab === "Replay" ? "Lap times" : "Replay";
    setTab(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
  };

  return (
    <div className={s.screen}>
      <div className={s.stage}>
        <header className={s.head}>
          <h1>
            {places[place]},
            <br />
            {place ? `${gap} behind` : `by ${gap}`}
          </h1>
          <p>
            {race.name}, {LAPS} laps in {clock(total(you))}.{" "}
            {best(you) === fastest
              ? `Your ${seconds(best(you), 3)} was the fastest lap of the race.`
              : `Your best lap was ${seconds(best(you), 3)}.`}
          </p>
          <ul className={s.rewards} aria-label="You won">
            {race.rewards.map((r) => (
              <li key={r.name}>
                <Reward kind={r.kind} />
                {r.name}
              </li>
            ))}
          </ul>
        </header>

        <Podium motor={motor} onUp={() => setRun((n) => n + 1)} />

        <div className={s.go}>
          <button
            type="button"
            onClick={() => {
              motor.current?.again();
              onAgain?.();
            }}
          >
            <RotateCw aria-hidden="true" />
            Race again
          </button>
          <button
            type="button"
            aria-pressed={ready}
            onClick={() => {
              setReady(!ready);
              if (!ready) onNext?.();
            }}
          >
            Next: {race.next}
            {ready ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className={s.panel}>
        <div className={s.tabs} role="tablist" aria-label="Details" onKeyDown={onKey}>
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              id={`gr-tab-${t[0]}`}
              data-tab={t}
              aria-selected={t === tab}
              aria-controls="gr-panel"
              tabIndex={t === tab ? 0 : -1}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div id="gr-panel" role="tabpanel" aria-labelledby={`gr-tab-${tab[0]}`}>
          {tab === "Replay" ? <Replay lapRun={run} /> : <LapTable />}
        </div>
      </div>
    </div>
  );
}
