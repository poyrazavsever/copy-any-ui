"use client";

import { Check } from "lucide-react";
import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import s from "./carpenter-kitchen.module.css";
import { describe, FINISHED, FRONTS, type Front, type Keep, pounds, price } from "./kitchen";
import { Portrait, usePlan } from "./planner";

/* ---------- samples ---------- */

const MOST = 4;

export function Samples() {
  const [picked, setPicked] = useState<Front[]>(["birch", "pine"]);
  const [sent, setSent] = useState(false);
  const full = picked.length === MOST;

  const toggle = (id: Front) => {
    setSent(false);
    setPicked((now) =>
      now.includes(id) ? now.filter((x) => x !== id) : now.length < MOST ? [...now, id] : now,
    );
  };
  const names = FRONTS.filter((f) => picked.includes(f.id)).map((f) => f.name);

  return (
    <section className={s.samples} id="samples" aria-labelledby="samples-title">
      <div className={s.samplesHead}>
        <h2 id="samples-title">Hold the wood in your own light</h2>
        <p>
          Pick up to four. Each is a real offcut, 10 by 15 cm, finished like your doors. Free, and
          in the post the next working day.
        </p>
      </div>

      <div className={s.boards}>
        {FRONTS.map((f) => {
          const on = picked.includes(f.id);
          const wood = f.id === "oak" || f.id === "birch";
          return (
            <button
              key={f.id}
              type="button"
              className={s.board}
              data-dark={f.id === "pine" || f.id === "brick" || undefined}
              aria-pressed={on}
              disabled={full && !on}
              style={{ "--board": f.colour } as CSSProperties}
              onClick={() => toggle(f.id)}
            >
              {wood && (
                <svg aria-hidden="true">
                  <rect width="100%" height="100%" fill={`url(#plan-${f.id})`} />
                </svg>
              )}
              <span className={s.tick}>{on && <Check size={20} aria-hidden="true" />}</span>
              <span className={s.boardName}>
                {f.name}
                <small>{f.note}</small>
              </span>
            </button>
          );
        })}
      </div>

      {sent ? (
        <p className={s.done} role="status">
          <Check size={22} aria-hidden="true" />
          {names.join(", ")}: packed tomorrow, with you two or three days later.
        </p>
      ) : (
        <form
          className={s.post}
          onSubmit={(e) => {
            e.preventDefault();
            if (picked.length) setSent(true);
          }}
        >
          <p aria-live="polite">
            {picked.length ? names.join(", ") : "Nothing picked yet"}
            <small>
              {picked.length} of {MOST}
            </small>
          </p>
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Address and postcode
            <input name="address" autoComplete="street-address" required />
          </label>
          <button type="submit" className={s.main} disabled={!picked.length}>
            Post my samples
          </button>
        </form>
      )}
    </section>
  );
}

/* ---------- finished kitchens ---------- */

export function Finished() {
  const { set } = usePlan();
  return (
    <section className={s.finished} id="kitchens" aria-labelledby="finished-title">
      <h2 id="finished-title">Three walls we finished last year, drawn to one scale</h2>
      <div className={s.street}>
        {FINISHED.map((f, i) => (
          <article key={f.title} style={{ "--cm": f.kitchen.wall } as CSSProperties}>
            <Portrait kitchen={f.kitchen} id={`done${i}`} />
            <p className={s.span}>{f.kitchen.wall} cm</p>
            <div className={s.caption}>
              <h3>{f.title}</h3>
              <p className={s.paid}>{pounds(f.paid)}</p>
              <p>{f.text}</p>
              <button
                type="button"
                onClick={() => {
                  set({ ...f.kitchen });
                  document.getElementById("wall")?.focus({ preventScroll: true });
                  document.getElementById("top")?.scrollIntoView();
                }}
              >
                Start from this one
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------- what stays ---------- */

const KEEP: { id: Keep; name: string; text: string }[] = [
  {
    id: "bodies",
    name: "Cupboard bodies",
    text: "If they are square, dry and screwed to the wall. We make new fronts for them.",
  },
  {
    id: "worktop",
    name: "Worktop",
    text: "Solid wood can be sanded and cut again. Stone only if the new run is shorter.",
  },
  {
    id: "handles",
    name: "Handles",
    text: "Bring them along. We drill the new doors to match the old screws.",
  },
];

export function Stays() {
  const { kitchen, keep, setKeep } = usePlan();
  const { low, high, saving } = price(kitchen, keep);
  return (
    <section className={s.stays} aria-labelledby="stays-title">
      <div>
        <h2 id="stays-title">Keep what is still good</h2>
        <p>
          Half the kitchens we take out have something worth saving. Tick what you have, and the
          price at the top follows.
        </p>
      </div>
      <div>
        <ul className={s.keepList}>
          {KEEP.map((item) => {
            const none = saving[item.id] === 0;
            return (
              <li key={item.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={keep.includes(item.id)}
                    onChange={(e) =>
                      setKeep(
                        e.target.checked ? [...keep, item.id] : keep.filter((k) => k !== item.id),
                      )
                    }
                  />
                  <span className={s.box}>
                    <Check size={20} strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>
                    <b>{item.name}</b>
                    {item.text}
                  </span>
                  <span className={s.saving}>
                    {none ? "No change" : `${pounds(saving[item.id])} less`}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <p className={s.sum} aria-live="polite">
          <span>Your {kitchen.wall} cm</span>
          <b>
            {pounds(low)} to {pounds(high)}
          </b>
        </p>
        <p className={s.aside}>
          Your own oven, fridge, sink and tap can nearly always stay: we build around their sizes.
          Swollen chipboard goes to the tip, and we take it there.
        </p>
      </div>
    </section>
  );
}

/* ---------- visit ---------- */

const TIMES = ["9:00", "11:30", "14:00", "16:30"];
const DAYS = [
  { day: "Tuesday 12 January", short: "Tue 12 Jan", taken: ["9:00", "14:00"] },
  { day: "Thursday 14 January", short: "Thu 14 Jan", taken: ["11:30"] },
  { day: "Saturday 16 January", short: "Sat 16 Jan", taken: ["9:00", "11:30", "16:30"] },
  { day: "Tuesday 19 January", short: "Tue 19 Jan", taken: ["16:30"] },
  { day: "Thursday 21 January", short: "Thu 21 Jan", taken: [] },
];

export function Visit() {
  const { kitchen } = usePlan();
  const [slot, setSlot] = useState({ day: "Thursday 14 January", time: "9:00" });
  const [booked, setBooked] = useState("");
  const done = useRef<HTMLDivElement>(null);

  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBooked(String(new FormData(e.currentTarget).get("name")).trim().split(" ")[0]);
    requestAnimationFrame(() => done.current?.focus());
  };

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <div className={s.visitHead}>
        <h2 id="visit-title">Anselm comes with a laser and a pencil</h2>
        <p>
          He measures for an hour, asks how you cook, and leaves you a drawing. The visit costs £60
          within 30 miles of Aldersyke, and comes off the bill if we build.
        </p>
      </div>

      {booked ? (
        <div className={s.booked} ref={done} tabIndex={-1} role="status">
          <h3>See you soon, {booked}.</h3>
          <p>
            {slot.day}, {slot.time}. Anselm brings this drawing: {describe(kitchen)}.
          </p>
          <button type="button" className={s.quiet} onClick={() => setBooked("")}>
            Change the time
          </button>
        </div>
      ) : (
        <form className={s.booking} onSubmit={book}>
          <table>
            <caption className={s.hidden}>Free visits</caption>
            <tbody>
              {DAYS.map((d) => (
                <tr key={d.day}>
                  <th scope="row">{d.short}</th>
                  {TIMES.map((time) => {
                    const taken = d.taken.includes(time);
                    return (
                      <td key={time}>
                        <button
                          type="button"
                          disabled={taken}
                          aria-label={`${d.day}, ${time}${taken ? ", taken" : ""}`}
                          aria-pressed={slot.day === d.day && slot.time === time}
                          onClick={() => setSlot({ day: d.day, time })}
                        >
                          {time}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.fields}>
            <label>
              Name
              <input name="name" autoComplete="name" required pattern=".*\S.*" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
            <label>
              Postcode
              <input name="postcode" autoComplete="postal-code" required />
            </label>
            <p>Comes with your drawing: {describe(kitchen)}.</p>
            <button type="submit" className={s.main}>
              Book {slot.day.replace(/^(\w{3})\w*/, "$1").replace("January", "Jan")}, {slot.time}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
