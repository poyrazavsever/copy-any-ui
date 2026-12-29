"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { goTo, useBooking } from "./booking";
import s from "./physio-pilates.module.css";
import { clock, DAYS, LEVEL_NOTES, MACHINES, PACKS, type PackId } from "./studio";

type Pay = PackId | "credit";
type Done = { name: string; text: string; note: string };

/** One reformer from above. The right-hand column is mirrored, so all foot ends face the aisle. */
function Machine({ no, flip, label }: { no: number; flip: boolean; label: string }) {
  return (
    <svg viewBox="0 0 240 72" aria-hidden="true">
      <g transform={flip ? "translate(240 0) scale(-1 1)" : undefined}>
        <rect className={s.mFrame} x="1.5" y="5" width="237" height="62" rx="3" />
        <path className={s.mLine} d="M206 36H232M206 25H232M206 47H232" />
        <path className={s.mBar} d="M229 12V60" />
        <g className={s.mCarriage}>
          <rect x="66" y="11" width="140" height="50" rx="5" />
          <path d="M94 17V29M94 43V55" />
          <rect x="70" y="27" width="16" height="18" rx="4" />
        </g>
      </g>
      <g className={flip ? s.mNoFlip : s.mNo}>
        <text x={flip ? 88 : 152} y="44.5" textAnchor="middle">
          {label || no}
        </text>
      </g>
    </svg>
  );
}

export function Room() {
  const { chosen, mine, line, credits, book, wait } = useBooking();
  const [seats, setSeats] = useState<number[]>([]);
  const [friend, setFriend] = useState(false);
  const [pay, setPay] = useState<Pay>("single");
  const [done, setDone] = useState<Done | null>(null);
  const [hint, setHint] = useState(false);
  const thanks = useRef<HTMLDivElement>(null);

  const basics = chosen.level === "Basics";
  const free = 8 - chosen.taken.length;
  const own = mine[chosen.id] ?? [];
  const day = DAYS[chosen.day];
  const when = `${day.name} ${day.date} January, ${clock(chosen.hour)}`;
  const withFriend = friend && basics && free > 1;
  const need = withFriend ? 2 : 1;
  const picked = seats.slice(-need);
  const way: Pay =
    pay === "credit" && !credits ? "single" : pay === "first" && !basics ? "single" : pay;
  const pack = PACKS.find((p) => p.id === way);
  const total = pack?.price ?? 0;
  const left = pack ? credits + pack.classes - 1 : credits - 1;

  // Another class: a clean room.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the class is the trigger
  useEffect(() => {
    setSeats([]);
    setDone(null);
    setHint(false);
  }, [chosen.id]);

  useEffect(() => {
    if (!done) return;
    thanks.current?.focus({ preventScroll: true });
    thanks.current?.scrollIntoView({ block: "nearest" });
  }, [done]);

  const toggle = (no: number) => {
    setHint(false);
    setDone(null);
    setSeats(picked.includes(no) ? picked.filter((x) => x !== no) : [...picked, no].slice(-need));
  };

  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (picked.length < need) {
      setHint(true);
      goTo("room");
      return;
    }
    const data = new FormData(event.currentTarget);
    const nos = [...picked].sort((a, b) => a - b);
    const kept = way === "first" || way === "single" ? credits : left;
    book(nos, kept);
    if (kept > 0) setPay("credit");
    else setPay("single");
    setSeats([]);
    setFriend(false);
    setDone({
      name: String(data.get("name")),
      text: `${nos.length > 1 ? `Reformers ${nos.join(" and ")} are` : `Reformer ${nos[0]} is`} yours. ${when}, with ${chosen.teacher}.`,
      note: `${total ? `We email a link to pay £${total}.` : "One credit used."}${kept ? ` You have ${kept} ${kept === 1 ? "credit" : "credits"} left.` : ""}`,
    });
  };

  const joinLine = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const place = chosen.waiting + 1;
    wait();
    setDone({
      name: String(new FormData(event.currentTarget).get("name")),
      text: `You are number ${place} in line for ${when}.`,
      note: "We text you when a place opens. You pay nothing until you say yes.",
    });
  };

  return (
    <section className={s.room} id="room" tabIndex={-1} aria-labelledby="room-title">
      <header className={s.roomHead}>
        <h2 id="room-title">
          {day.name} {day.date}, {clock(chosen.hour)}
        </h2>
        <p>
          {chosen.level} with {chosen.teacher}. {LEVEL_NOTES[chosen.level]}{" "}
          <a href="#week" className={s.link}>
            Another class
          </a>
        </p>
      </header>

      <div className={s.plan}>
        <p className={s.window}>Windows</p>
        <ul className={s.machines}>
          {MACHINES.map((where, i) => {
            const no = i + 1;
            const isMine = own.includes(no);
            const taken = chosen.taken.includes(no);
            const at = picked.indexOf(no);
            return (
              <li key={`r${no}`}>
                <button
                  type="button"
                  disabled={taken}
                  data-mine={isMine}
                  aria-pressed={at >= 0}
                  aria-label={`Reformer ${no}. ${where} ${isMine ? "Yours" : taken ? "Taken" : "Free"}`}
                  onClick={() => toggle(no)}
                >
                  <Machine
                    no={no}
                    flip={i > 3}
                    label={isMine ? "yours" : at === 1 ? "friend" : ""}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        <p className={s.teacherSpot}>
          <span>{chosen.teacher}</span>
        </p>
        <p className={s.door}>Door</p>
      </div>

      <p className={s.where} aria-live="polite" data-hint={hint}>
        {free === 0
          ? "All eight are taken."
          : done
            ? "Your place is marked in the plan."
            : picked.length === need
              ? picked.map((no) => `No. ${no}: ${MACHINES[no - 1]}`).join(" ")
              : picked.length
                ? "And one for your friend."
                : `${hint ? "First tap" : "Tap"} the reformer you would like. ${free} of 8 ${free === 1 ? "is" : "are"} free.`}
      </p>

      <div className={s.desk}>
        {done ? (
          <div className={s.thanks} ref={thanks} tabIndex={-1} role="status">
            <h3>See you there, {done.name}.</h3>
            <p>{done.text}</p>
            <p>{done.note}</p>
            <p>Cancel for free until 12 hours before.</p>
            <a className={s.button} href="#week">
              Back to the week
            </a>
          </div>
        ) : free === 0 ? (
          line[chosen.id] ? (
            <div className={s.thanks}>
              <h3>You are number {line[chosen.id]} in line.</h3>
              <p>We text you when a place opens.</p>
            </div>
          ) : (
            <form onSubmit={joinLine}>
              <h3>This hour is full</h3>
              <p>
                {chosen.waiting} {chosen.waiting === 1 ? "person is" : "people are"} waiting. You
                would be number {chosen.waiting + 1}. <a href="#waiting">How the line works</a>
              </p>
              <label className={s.field}>
                Name
                <input name="name" autoComplete="given-name" required />
              </label>
              <label className={s.field}>
                Mobile number
                <input name="phone" type="tel" autoComplete="tel" required />
              </label>
              <button type="submit" className={s.button}>
                Join the waiting list
              </button>
            </form>
          )
        ) : (
          <form onSubmit={confirm}>
            <label className={s.friend} data-off={!basics || free < 2}>
              <input
                type="checkbox"
                checked={withFriend}
                disabled={!basics || free < 2}
                onChange={(event) => setFriend(event.target.checked)}
              />
              <span>
                Bring a friend for free
                <small>
                  {!basics
                    ? "Friends start in a Basics hour, so pick one of those."
                    : free < 2
                      ? "Only one reformer is left in this hour."
                      : "If it is their first class with us. Then pick two reformers."}
                </small>
              </span>
            </label>

            <fieldset className={s.pay}>
              <legend>How would you like to pay?</legend>
              {credits > 0 && (
                <label>
                  <input
                    type="radio"
                    name="pay"
                    checked={way === "credit"}
                    onChange={() => setPay("credit")}
                  />
                  <span>Use a credit, {credits} left</span>
                  <b>£0</b>
                </label>
              )}
              {PACKS.filter((p) => p.id !== "first" || basics).map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="pay"
                    checked={way === p.id}
                    onChange={() => setPay(p.id)}
                  />
                  <span>{p.id === "first" ? "My first class here" : p.name}</span>
                  <b>£{p.price}</b>
                </label>
              ))}
            </fieldset>

            <div className={s.fields}>
              <label className={s.field}>
                Name
                <input name="name" autoComplete="given-name" required />
              </label>
              <label className={s.field}>
                Email
                <input name="email" type="email" autoComplete="email" required />
              </label>
            </div>
            <button type="submit" className={s.button}>
              {picked.length < need
                ? withFriend
                  ? "Choose two reformers"
                  : "Choose a reformer"
                : `Book no. ${[...picked].sort((a, b) => a - b).join(" and ")}, £${total}`}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
