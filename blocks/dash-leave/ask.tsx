import { TriangleAlert } from "lucide-react";
import { type FormEvent, useState } from "react";
import s from "./dash-leave.module.css";
import {
  at,
  balanceOf,
  bankHolidays,
  crowded,
  type Kind,
  kinds,
  LEAD,
  type Leave,
  longDay,
  ME,
  person,
  range,
  rangeText,
  split,
  TODAY,
  weekday,
  workDays,
  YEAR,
} from "./data";
import type { Span } from "./planner";

const numbers = ["none", "one", "two", "three", "four", "five", "six"];
const two = (n: number) => String(n).padStart(2, "0");
const toField = (d: number) => `2027-${two(split(d).month + 1)}-${two(split(d).day)}`;
const fromField = (text: string) => {
  const [year, month, day] = text.split("-").map(Number);
  return year === 2027 && month && day ? at(day, month) : null;
};
const asking: Kind[] = ["holiday", "training", "parental"];

export const crowdText = (c: NonNullable<ReturnType<typeof crowded>>) =>
  `On ${longDay(c.day)}, ${numbers[c.away]} of ${c.team} would be away.`;

export function Ask({
  draft,
  leaves,
  onDraft,
  onSend,
  onClose,
}: {
  draft: Span;
  leaves: Leave[];
  onDraft: (span: Span) => void;
  onSend: (kind: Kind) => void;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<Kind>("holiday");
  const { from, to } = draft;
  const days = workDays(from, to);
  const { used, asked } = balanceOf(ME, leaves);
  const left = person(ME).allowance - used - asked;
  const clash = leaves.find((l) => l.who === ME && l.from <= to && l.to >= from);
  const crowd = crowded(ME, from, to, leaves);

  const free = range(from, to).filter((d) => weekday(d) > 4).length;
  const banks = range(from, to).filter((d) => bankHolidays.has(d)).length;
  const skipped = [
    free && `${free} weekend ${free === 1 ? "day" : "days"}`,
    banks && `${banks} bank ${banks === 1 ? "holiday" : "holidays"}`,
  ].filter(Boolean);

  const stop = clash
    ? `You already have ${rangeText(clash.from, clash.to)}.`
    : days === 0
      ? "There is no working day in this time."
      : kind === "holiday" && days > left
        ? `You have ${left} days left to ask for.`
        : "";
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!stop) onSend(kind);
  };
  const date = (side: "from" | "to", text: string) => {
    const d = fromField(text);
    if (d === null || d < TODAY || d >= YEAR) return;
    onDraft(
      side === "from" ? { from: d, to: Math.max(d, to) } : { from: Math.min(d, from), to: d },
    );
  };

  return (
    <form className={s.ask} onSubmit={send} aria-label="Ask for leave">
      <h2>{rangeText(from, to)}</h2>
      <p className={s.left} aria-live="polite">
        <b>{days}</b>
        <span>
          {days === 1 ? "working day" : "working days"}
          {skipped.length > 0 && <em>{skipped.join(" and ")} not counted</em>}
        </span>
      </p>
      <fieldset className={s.kinds}>
        <legend className={s.hidden}>Kind of leave</legend>
        {asking.map((k) => (
          <label key={k} data-kind={k}>
            <input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} />
            <span>{kinds[k]}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.dates}>
        <label>
          First day
          <input
            type="date"
            min={toField(TODAY)}
            max="2027-12-31"
            value={toField(from)}
            onChange={(e) => date("from", e.target.value)}
          />
        </label>
        <label>
          Last day
          <input
            type="date"
            min={toField(TODAY)}
            max="2027-12-31"
            value={toField(to)}
            onChange={(e) => date("to", e.target.value)}
          />
        </label>
      </div>
      <p className={s.warn} role="status" data-stop={!!stop} data-open={!!stop || !!crowd}>
        {(stop || crowd) && <TriangleAlert aria-hidden />}
        <span>{stop || (crowd && crowdText(crowd))}</span>
      </p>
      <div className={s.actions}>
        <button type="submit" className={s.yes} disabled={!!stop}>
          Send to {LEAD}
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}
