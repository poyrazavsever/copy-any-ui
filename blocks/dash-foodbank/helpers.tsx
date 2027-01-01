"use client";

import { type PointerEvent, useState } from "react";
import s from "./dash-foodbank.module.css";
import {
  days,
  firstName,
  hours,
  initials,
  jobOf,
  type Person,
  people,
  reason,
  type Seat,
  shiftsOf,
  verbs,
} from "./data";

type Props = {
  seat: Seat;
  seats: Seat[];
  onPlace: (who: string) => void;
  onAsk: (who: string[]) => void;
  onCancel: () => void;
  onGrab: (e: PointerEvent, who: string) => void;
};

export function Helpers({ seat, seats, onPlace, onAsk, onCancel, onGrab }: Props) {
  const job = jobOf(seat.job);
  const [picked, setPicked] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const who = people.find((p) => p.id === seat.who);
  const list = people
    .map((p) => ({ p, no: reason(p, seat, seats), shifts: shiftsOf(p, seats) }))
    .sort((a, b) => Number(a.no !== null) - Number(b.no !== null) || a.shifts - b.shifts);
  const fits = list.filter((x) => x.no === null);
  const head = (
    <h2>
      {job.name}, {days[seat.day]} <span>{hours(job)}</span>
    </h2>
  );

  if (who)
    return (
      <div className={s.taken}>
        {head}
        <p>
          <i>{initials(who.name)}</i>
          <b>{who.name}</b>
        </p>
        <p>
          Helps {shiftsOf(who, seats)} {shiftsOf(who, seats) === 1 ? "time" : "times"} this week.
        </p>
        <button type="button" onClick={onCancel}>
          {firstName(who)} cannot come
        </button>
      </div>
    );

  const names = picked.map((id) => firstName(people.find((p) => p.id === id) as Person));
  const row = ({ p, no, shifts }: (typeof list)[number]) => (
    <li key={p.id} data-fits={no === null}>
      <label onPointerDown={(e) => onGrab(e, p.id)}>
        <input
          type="checkbox"
          checked={picked.includes(p.id)}
          disabled={no !== null || (picked.length === 3 && !picked.includes(p.id))}
          onChange={() =>
            setPicked((all) =>
              all.includes(p.id) ? all.filter((x) => x !== p.id) : [...all, p.id],
            )
          }
        />
        <i>{initials(p.name)}</i>
        <span>
          <b>{p.name}</b>
          <em>
            {no ??
              `${p.can.map((c) => verbs[c]).join(", ")}; ${shifts} ${shifts === 1 ? "shift" : "shifts"}`}
          </em>
        </span>
      </label>
      {no === null && (
        <button type="button" onClick={() => onPlace(p.id)} aria-label={`Place ${p.name} here`}>
          Place
        </button>
      )}
    </li>
  );

  return (
    <div className={s.helpers}>
      {head}
      {seat.asked.length > 0 ? (
        <p role="status">
          {seat.asked.map((id) => id.split(" ")[0]).join(", ")}{" "}
          {seat.asked.length > 1 ? "have" : "has"} your message. Waiting for an answer.
        </p>
      ) : message !== null ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAsk(picked);
          }}
        >
          <label>
            To {names.join(", ")}
            <textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <p>[name] turns into the first name of each person. The first yes gets the place.</p>
          <div>
            <button type="submit" disabled={!message.trim()}>
              Send to {picked.length}
            </button>
            <button type="button" onClick={() => setMessage(null)}>
              Back
            </button>
          </div>
        </form>
      ) : (
        <>
          <p>
            {fits.length
              ? `${fits.length} could help. Choose up to three to ask, or place somebody who has said yes.`
              : "Nobody on the list has time then. Another day may be easier to move."}
          </p>
          <ul>{list.map(row)}</ul>
          {fits.length > 0 && (
            <div className={s.ask}>
              <button
                type="button"
                disabled={!picked.length}
                onClick={() =>
                  setMessage(
                    `Hello [name], could you ${job.ask} on ${days[seat.day]} from ${hours(job)}? One place is open. Yes and no are both fine.`,
                  )
                }
              >
                {picked.length ? `Ask ${names.join(", ")}` : "Ask somebody"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
