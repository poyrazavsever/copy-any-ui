import { TriangleAlert } from "lucide-react";
import { crowdText } from "./ask";
import s from "./dash-leave.module.css";
import {
  crowded,
  firstName,
  kinds,
  LEAD,
  type Leave,
  ME,
  person,
  rangeText,
  workDays,
} from "./data";

export function Requests({
  leaves,
  said,
  onAnswer,
  onPick,
  onUndo,
}: {
  leaves: Leave[];
  said?: string;
  onAnswer: (leave: Leave, yes: boolean) => void;
  onPick: (leave: Leave) => void;
  onUndo: () => void;
}) {
  const open = leaves.filter((l) => l.state === "asked").sort((a, b) => a.from - b.from);
  return (
    <section className={s.requests} aria-label="Requests">
      <h2>{open.length ? "Waiting for an answer" : "Every request is answered"}</h2>
      <ul>
        {open.map((l) => {
          const crowd = crowded(l.who, l.from, l.to, leaves);
          const days = workDays(l.from, l.to);
          return (
            <li key={l.id} data-kind={l.kind}>
              <button type="button" className={s.ticket} onClick={() => onPick(l)}>
                <b>{l.who === ME ? "You" : person(l.who).name}</b>
                <span>
                  {rangeText(l.from, l.to)}, {days} {days === 1 ? "day" : "days"}{" "}
                  {kinds[l.kind].toLowerCase()}
                </span>
              </button>
              {crowd && l.who !== ME && (
                <p className={s.warn} data-open>
                  <TriangleAlert aria-hidden />
                  <span>{crowdText(crowd)}</span>
                </p>
              )}
              {l.who === ME ? (
                <p className={s.lead}>{LEAD} will answer this one.</p>
              ) : (
                <div className={s.actions}>
                  <button
                    type="button"
                    className={s.yes}
                    aria-label={`Approve ${firstName(l.who)}, ${rangeText(l.from, l.to)}`}
                    onClick={() => onAnswer(l, true)}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    aria-label={`Refuse ${firstName(l.who)}, ${rangeText(l.from, l.to)}`}
                    onClick={() => onAnswer(l, false)}
                  >
                    Refuse
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className={s.said} role="status">
        {said && (
          <>
            <span>{said}</span>
            <button type="button" onClick={onUndo}>
              Undo
            </button>
          </>
        )}
      </p>
    </section>
  );
}
