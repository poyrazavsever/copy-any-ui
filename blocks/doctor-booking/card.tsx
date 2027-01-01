import type { ReactNode } from "react";
import { DAYS, MODES, REASONS } from "./data";
import s from "./doctor-booking.module.css";
import { clock, slotsFor } from "./schedule";
import type { BookingState } from "./use-booking";

/** Shown before anything is chosen. */
const SOONEST = slotsFor(REASONS[0], "me", "here", "any")[0];

/** One line of the card. A new value slides in from the side of the question. */
function Line({
  label,
  value,
  text,
  big,
  empty = <i aria-label="not chosen yet" role="img" />,
}: {
  label: string;
  value: ReactNode;
  /** Changes when the line has to slide again. */
  text?: string;
  big?: boolean;
  empty?: ReactNode;
}) {
  return (
    <div className={s.line} data-big={big || undefined} data-full={text ? true : undefined}>
      <dt>{label}</dt>
      <dd>{text ? <span key={text}>{value}</span> : empty}</dd>
    </div>
  );
}

export function Card({ b }: { b: BookingState }) {
  const shown = b.step === 4 ? b.booked : b.slot;
  const day = shown && DAYS[shown.day];
  const soonest = b.slots[0] ?? SOONEST;
  const who =
    b.doctorId && b.step > 0 ? (b.doctor ? b.doctor.name : "First doctor who is free") : "";
  const name = b.details.name.trim();
  const short = [
    day && shown && `${day.short} ${clock(shown.start)}`,
    b.doctor?.name,
    b.reason?.card,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <aside className={s.side} aria-label="Your appointment">
      <p className={s.strip} aria-hidden="true">
        <span key={short}>{short || "Your appointment"}</span>
      </p>
      <div className={s.card} data-off={b.cancelled || undefined}>
        <dl>
          <Line
            big
            label="When"
            empty={
              <div>
                <b>{clock(soonest.start)}</b>
                <small>{DAYS[soonest.day].name} is the soonest hour still free</small>
              </div>
            }
            text={day && shown ? `${day.short}${shown.start}` : ""}
            value={
              day && shown ? (
                <>
                  <b>{clock(shown.start)}</b>
                  <small>
                    {day.name}, {day.date}
                  </small>
                </>
              ) : null
            }
          />
          <Line
            label="About"
            text={b.reason?.card}
            value={
              <>
                {b.reason?.card} <em>{b.reason?.minutes} minutes</em>
              </>
            }
          />
          <Line
            label="With"
            text={who}
            value={
              <>
                {b.doctor ? (
                  <b className={s.face} aria-hidden="true">
                    {b.doctor.initials}
                  </b>
                ) : null}
                {who}
              </>
            }
          />
          <Line
            label="Where"
            text={b.step > 0 && b.doctorId ? MODES[b.mode].line : ""}
            value={MODES[b.mode].line}
          />
          <Line
            label="For"
            text={b.step > 2 && name ? "named" : ""}
            value={
              <>
                {name}
                {b.person === "child" ? <em>your child</em> : null}
              </>
            }
          />
        </dl>
        <p className={s.state} role="status">
          {b.cancelled
            ? "Cancelled. Nothing else to do."
            : b.booked && b.step === 4
              ? "Booked. We will remind you the day before."
              : "Not booked yet"}
        </p>
      </div>
    </aside>
  );
}
