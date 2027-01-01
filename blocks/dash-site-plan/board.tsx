"use client";

import { CloudRain, RotateCcw, Undo2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Chart } from "./chart";
import s from "./dash-site-plan.module.css";
import { fridayBefore, JOBS, mondayOf, moveIn, PLANNED_WEEKS, TRADES, type Trade } from "./data";
import { House } from "./house";
import { JobPanel } from "./job-panel";
import {
  change,
  criticalOf,
  finishOf,
  fits,
  freeFrom,
  lengthOf,
  type Plan,
  partDone,
  reopen,
  START,
  schedule,
} from "./plan";
import { useWave } from "./use-wave";

const MAX_LENGTH = 12;

export function Board() {
  const [history, setHistory] = useState<Plan[]>([START]);
  const [week, setWeek] = useState(16);
  const [selected, setSelected] = useState("upper");
  const [pushed, setPushed] = useState<string | null>(null);
  const [chain, setChain] = useState(false);
  const [note, setNote] = useState("");

  const plan = history[history.length - 1];
  const spans = useMemo(() => schedule(plan), [plan]);
  const critical = useMemo(() => (chain ? criticalOf(plan) : null), [chain, plan]);
  const { drawn, hold, release } = useWave(spans, pushed);

  /** One drag is one step for undo, however many weeks it crosses. */
  const drag = useRef<"no" | "begun" | "stored">("no");

  const finish = finishOf(spans);
  const late = finish - PLANNED_WEEKS;
  const busy = JOBS.filter((j) => spans[j.id].start < week && spans[j.id].end >= week);
  const ready = JOBS.filter((j) => partDone(spans[j.id], week) === 1).length;
  const raining = plan.rain.includes(week - 1);

  const commit = (next: Plan, from: string | null) => {
    if (!fits(next)) {
      setNote("That would run past the last week of this plan.");
      return;
    }
    setNote("");
    setPushed(from);
    const again = drag.current === "stored";
    if (drag.current === "begun") drag.current = "stored";
    setHistory((h) => [...h.slice(again ? 0 : -60, again ? -1 : undefined), next]);
  };
  const move = (id: string, start: number) => {
    const to = Math.max(freeFrom(spans, id), start);
    if (to !== spans[id].start) commit(change(plan, id, { notBefore: to }), id);
  };
  const stretch = (id: string, end: number) => {
    const length = Math.min(MAX_LENGTH, Math.max(1, lengthOf(plan, id) + end - spans[id].end));
    if (length !== lengthOf(plan, id)) commit(change(plan, id, { length }), id);
  };
  const toggleDone = (id: string) =>
    commit(
      plan.done[id] ? reopen(plan, id) : { ...plan, done: { ...plan.done, [id]: spans[id] } },
      id,
    );
  const toggleRain = () =>
    commit(
      {
        ...plan,
        rain: raining ? plan.rain.filter((r) => r !== week - 1) : [...plan.rain, week - 1],
      },
      JOBS.find((j) => j.outdoor && spans[j.id].end >= week)?.id ?? null,
    );

  return (
    <div className={s.board}>
      <header className={s.head}>
        <div>
          <h1>
            Move in on <span aria-live="polite">{moveIn(finish)}</span>
          </h1>
          <p className={s.project}>Timber house, 9 Larkfield Rise</p>
        </div>
        <p className={s.late} data-late={late > 0 || undefined}>
          {late === 0
            ? "As planned"
            : `${Math.abs(late)} ${Math.abs(late) === 1 ? "week" : "weeks"} ${late > 0 ? "late" : "early"}`}
        </p>
        <div className={s.tools}>
          <button
            aria-label="Undo"
            disabled={history.length < 2}
            onClick={() => {
              setPushed(null);
              setNote("");
              setHistory((h) => h.slice(0, -1));
            }}
            type="button"
          >
            <Undo2 aria-hidden="true" size={19} />
          </button>
          <button
            aria-label="Back to the first plan"
            disabled={plan === START}
            onClick={() => commit(START, null)}
            type="button"
          >
            <RotateCcw aria-hidden="true" size={18} />
          </button>
        </div>
      </header>

      <div className={s.stage}>
        <div className={s.now}>
          <strong>{week ? `Week ${week}` : "Before the start"}</strong>
          {week > 0 && (
            <span>
              {mondayOf(week - 1)} to {fridayBefore(week)}
            </span>
          )}
        </div>
        <House
          label={`The house cut open at the end of week ${week}: ${ready} of ${JOBS.length} jobs finished.`}
          spans={spans}
          week={week}
        />
        <p className={s.busy}>
          {raining
            ? "Rain. Outdoor work stands still."
            : busy.length
              ? busy.map((j) => j.name).join(", ")
              : ready === JOBS.length
                ? "Finished. The keys are yours."
                : "Nobody on site."}
        </p>
      </div>

      <JobPanel
        id={selected}
        onDone={toggleDone}
        onMove={move}
        onStretch={stretch}
        plan={plan}
        spans={spans}
      />

      <div className={s.plan}>
        <div className={s.bar2}>
          <ul className={s.trades}>
            {(Object.keys(TRADES) as Trade[]).map((t) => (
              <li data-trade={t} key={t}>
                {TRADES[t]}
              </li>
            ))}
          </ul>
          <button
            aria-pressed={chain}
            className={s.toggle}
            onClick={() => setChain(!chain)}
            type="button"
          >
            Jobs with no room
          </button>
          <button
            aria-pressed={raining}
            className={s.toggle}
            disabled={!week}
            onClick={toggleRain}
            type="button"
          >
            <CloudRain aria-hidden="true" size={18} />
            {raining ? `Dry in week ${week}` : `Rain in week ${week || 1}`}
          </button>
        </div>
        <Chart
          critical={critical}
          drawn={drawn}
          earliest={(id) => freeFrom(spans, id)}
          hold={(id, span) => {
            if (drag.current === "no") drag.current = "begun";
            hold(id, span);
          }}
          onMove={move}
          onSelect={setSelected}
          onStretch={stretch}
          onWeek={setWeek}
          plan={plan}
          release={() => {
            drag.current = "no";
            release();
          }}
          selected={selected}
          spans={spans}
          week={week}
        />
        <p className={s.help} id="site-plan-help" role="status">
          {note ||
            "Drag a bar to move it, or its right end to make it longer. Arrow keys do the same, with Shift for the length."}
        </p>
      </div>
    </div>
  );
}
