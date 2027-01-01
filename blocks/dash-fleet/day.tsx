import { Check, LocateFixed, X } from "lucide-react";
import { type CSSProperties, useEffect, useRef } from "react";
import s from "./dash-fleet.module.css";
import {
  clock,
  dayOf,
  give,
  LATE,
  late,
  lateness,
  nextOf,
  type Offer,
  type Stop,
  say,
  type Van,
  without,
} from "./data";

/** The day of the chosen van as one line of stops, and the help for a late one. */
export function Day({
  van,
  vans,
  now,
  stop,
  said,
  follow,
  onStop,
  onFollow,
  onHand,
}: {
  van: Van | undefined;
  vans: Van[];
  now: number;
  stop: string | null;
  said: string;
  follow: boolean;
  onStop: (id: string) => void;
  onFollow: () => void;
  onHand: (stop: Stop, offer: Offer) => void;
}) {
  if (!van) {
    const left = vans.reduce((a, v) => a + dayOf(v).filter((x) => x.arrives > now).length, 0);
    return (
      <section className={s.day} data-empty="true" aria-label="The day of a van">
        <p>
          <strong>{left} stops to go.</strong> Choose a van to see its way through town.
        </p>
      </section>
    );
  }
  const day = dayOf(van);
  const next = nextOf(day, now);
  const minutes = lateness(day, now);
  const before = next > 0 ? day[next - 1].goes : van.leaves;
  const part =
    next < 0 ? 0 : Math.min(1, Math.max(0, (now - before) / (day[next].arrives - before)));
  const open = day.findIndex((v, i) => v.id === stop && next >= 0 && i > next);

  return (
    <section className={s.day} aria-label={`The day of ${van.driver}`}>
      <div className={s.who}>
        <h2>{van.driver}</h2>
        <p data-late={minutes >= LATE}>{next < 0 ? "Round finished" : say(minutes)}</p>
        <button type="button" aria-pressed={follow} onClick={onFollow}>
          <LocateFixed aria-hidden />
          Follow
        </button>
      </div>

      <ol className={s.stops}>
        {day.map((v, i) => {
          const done = v.arrives <= now;
          const free = next >= 0 && i > next;
          const gap = late(v);
          const body = (
            <>
              <i>{done ? <Check aria-hidden /> : i + 1}</i>
              <b>{v.where}</b>
              <span>
                {clock(Math.round(v.arrives))}
                {gap > 0 && <em data-late={gap >= LATE}> +{gap}</em>}
              </span>
            </>
          );
          return (
            <li
              key={v.id}
              data-state={done ? "done" : i === next ? "next" : "later"}
              style={{ "--part": done ? 1 : i === next ? part : 0 } as CSSProperties}
            >
              {free ? (
                <button type="button" aria-expanded={i === open} onClick={() => onStop(v.id)}>
                  {body}
                </button>
              ) : (
                <div>{body}</div>
              )}
            </li>
          );
        })}
      </ol>

      <p className={s.said} role="status">
        {said}
      </p>
      {open > 0 && (
        <Hand
          van={van}
          vans={vans}
          stop={van.stops[open]}
          now={now}
          onStop={onStop}
          onHand={onHand}
        />
      )}
    </section>
  );
}

function Hand({
  van,
  vans,
  stop,
  now,
  onStop,
  onHand,
}: {
  van: Van;
  vans: Van[];
  stop: Stop;
  now: number;
  onStop: (id: string) => void;
  onHand: (stop: Stop, offer: Offer) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  // On a small screen the answer opens below the stops.
  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);
  const mine = lateness(dayOf(without(van, stop)), now);
  const offers = vans
    .filter((v) => v.id !== van.id && nextOf(dayOf(v), now) >= 0)
    .map((v) => give(v, stop, now))
    .sort((a, b) => a.after - b.after)
    .slice(0, 3);
  return (
    <div className={s.hand} ref={box}>
      <h3>Who takes {stop.where}?</h3>
      <button type="button" className={s.close} onClick={() => onStop(stop.id)}>
        <X aria-hidden />
        <span className={s.hidden}>Close</span>
      </button>
      <p>
        {stop.boxes} {stop.boxes === 1 ? "box" : "boxes"}, promised for {clock(stop.promised)}.
        Without it {van.driver} is {say(mine).toLowerCase()}.
      </p>
      <ul>
        {offers.map((o) => (
          <li key={o.van.id}>
            <button type="button" onClick={() => onHand(stop, o)}>
              <b>{o.van.driver}</b>
              <span>{say(o.before)}</span>
              <span aria-hidden="true">→</span>
              <span className={s.hidden}>then</span>
              <em data-late={o.after >= LATE}>{say(o.after)}</em>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
