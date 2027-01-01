"use client";

import { Minus, Plus, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./dash-budget.module.css";
import {
  euros,
  type MonthId,
  months,
  type Pot,
  type Purchase,
  pastMonths,
  reached,
  sum,
  TODAY,
} from "./data";
import { Roll } from "./roll";

const cents = (text: string) => Math.round(Number(text.replace(",", ".")) * 100);

function Past({ pot }: { pot: Pot }) {
  const most = Math.max(...pot.before);
  const least = Math.min(...pot.before);
  const y = (v: number) => (most === least ? 24 : 42 - ((v - least) / (most - least)) * 34);
  const x = (i: number) => 25 + i * 50;
  return (
    <figure className={s.past}>
      <figcaption>{pot.saving ? "Put aside" : "Spent"} in the last six months</figcaption>
      <svg viewBox="0 0 300 86" aria-hidden="true">
        <polyline points={pot.before.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
        {pot.before.map((v, i) => (
          <g key={pastMonths[i]}>
            <circle cx={x(i)} cy={y(v)} r={i === 5 ? 4.5 : 3} />
            <text x={x(i)} y={64}>
              {v.toLocaleString("en-GB")}
            </text>
            <text x={x(i)} y={80}>
              {pastMonths[i]}
            </text>
          </g>
        ))}
      </svg>
      <p className={s.hidden}>
        {pot.before.map((v, i) => `${pastMonths[i]} ${v} euros`).join(", ")}
      </p>
    </figure>
  );
}

type Props = {
  pot: Pot;
  month: MonthId;
  plan: number;
  free: number;
  list: Purchase[];
  /** What was put aside before this month, in cents. */
  saved: number;
  onPlan: (by: number) => void;
  onBuy: (what: string, cents: number) => void;
  onBack: (id: string) => void;
  onSaving: (goal: number | null) => void;
};

export function OpenPot({
  pot,
  month,
  plan,
  free,
  list,
  saved,
  onPlan,
  onBuy,
  onBack,
  onSaving,
}: Props) {
  const [what, setWhat] = useState("");
  const [amount, setAmount] = useState("");
  const spent = sum(list);
  const left = plan - spent;
  const days = month === "oct" ? months.oct.days - TODAY + 1 : months.nov.days;
  const fine = cents(amount) > 0 && cents(amount) < 1000000 && what.trim() !== "";
  const when = pot.saving && reached(pot.saving.goal, saved, plan, months[month].index);

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!fine) return;
    onBuy(what.trim(), cents(amount));
    setWhat("");
    setAmount("");
  };

  return (
    <div className={s.pot}>
      <div className={s.head}>
        <h2>{pot.name}</h2>
        <div className={s.plan}>
          <button
            type="button"
            aria-label={`Take 10 euros out of ${pot.name}`}
            disabled={plan - 1000 < spent}
            onClick={() => onPlan(-1000)}
          >
            <Minus aria-hidden="true" />
          </button>
          <strong>
            <Roll>{euros(plan)}</Roll>
          </strong>
          <button
            type="button"
            aria-label={`Put 10 euros into ${pot.name}`}
            disabled={free < 1000}
            onClick={() => onPlan(1000)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
      </div>

      {pot.saving ? (
        <div className={s.goal}>
          <p>
            {when === "already" ? (
              <b>The goal is reached.</b>
            ) : when ? (
              <>
                Reached in <b>{when}</b>
              </>
            ) : (
              <b>Nothing goes in, so there is no month yet.</b>
            )}
          </p>
          <div className={s.meter} aria-hidden="true">
            <i style={{ transform: `scaleX(${Math.min(1, saved / pot.saving.goal)})` }} />
            <i
              style={{
                left: `${Math.min(1, saved / pot.saving.goal) * 100}%`,
                transform: `scaleX(${Math.max(0, Math.min(plan / pot.saving.goal, 1 - saved / pot.saving.goal))})`,
              }}
            />
          </div>
          <label>
            {euros(saved)} there, {euros(plan)} this month. Goal €
            <input
              key={pot.id}
              type="number"
              min={10}
              step={10}
              inputMode="numeric"
              defaultValue={pot.saving.goal / 100}
              onChange={(e) => {
                const goal = Math.round(Number(e.target.value)) * 100;
                if (goal > 0) onSaving(goal);
              }}
            />
          </label>
        </div>
      ) : (
        <p className={s.left} data-over={left < 0}>
          {left < 0 ? (
            <>
              <b>{euros(left)} over.</b> Pull an edge or press plus to cover it.
            </>
          ) : month === "nov" ? (
            <>
              <b>{euros(Math.floor(plan / days))} a day</b> for the 30 days of November
            </>
          ) : (
            <>
              <b>{euros(left)} left</b>, {euros(Math.floor(left / days))} a day until 31 October
            </>
          )}
        </p>
      )}

      <Past pot={pot} />

      <div className={s.bought}>
        {month === "oct" ? (
          <>
            <h3>
              {spent
                ? `Bought, ${euros(spent)}`
                : pot.saving
                  ? "Nothing taken out"
                  : "Nothing bought"}
            </h3>
            <ul>
              {list.map((p) => (
                <li key={p.id}>
                  <span>{p.day} Oct</span>
                  <span>{p.what}</span>
                  <span>
                    {(p.cents / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 })}
                  </span>
                  {p.id.startsWith("new") && (
                    <button
                      type="button"
                      aria-label={`Remove ${p.what}`}
                      onClick={() => onBack(p.id)}
                    >
                      <X aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <form onSubmit={add}>
              <input
                aria-label="What did you buy?"
                placeholder="What"
                maxLength={40}
                value={what}
                onChange={(e) => setWhat(e.target.value)}
              />
              <input
                aria-label="Price in euros"
                placeholder="€"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <button type="submit" disabled={!fine}>
                Add
              </button>
            </form>
          </>
        ) : (
          <p>Nothing is bought in November yet. Move the edges until it looks like your month.</p>
        )}
      </div>
      <button
        type="button"
        className={s.mark}
        onClick={() => onSaving(pot.saving ? null : Math.max(50000, plan * 4))}
      >
        {pot.saving ? "Make this an everyday pot" : "Make this a saving pot"}
      </button>
    </div>
  );
}
