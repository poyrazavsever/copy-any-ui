"use client";

import { CalendarPlus, Check, Share2 } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { calendar, EVENT, seatWords } from "./event";
import s from "./event-page.module.css";
import type { BookingState } from "./use-booking";

const toSeat = (number: number) => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seat = document.getElementById(`seat-${number}`);
  seat?.scrollIntoView({ block: "center", behavior: calm ? "instant" : "smooth" });
};

function Booked({ b }: { b: BookingState }) {
  const [told, setTold] = useState("");
  const [sure, setSure] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  const save = () => {
    const url = URL.createObjectURL(new Blob([calendar(b.seats)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "one-long-table.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setTold("The calendar file is in your downloads.");
  };
  const share = async () => {
    const data = {
      title: EVENT.title,
      text: `${EVENT.title}, ${EVENT.day}, ${EVENT.place}`,
      url: location.href.split("#")[0],
    };
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${data.text} ${data.url}`);
        setTold("Copied. Paste it wherever your friends are.");
      }
    } catch {
      setTold(`Send this on: ${data.url}`);
    }
  };
  const thing = b.stock.find((x) => x.id === b.bring);
  return (
    <div className={s.booked}>
      <h2 ref={heading} tabIndex={-1}>
        You have {seatWords(b.seats)}.
      </h2>
      <p>
        {EVENT.day}, from 18:30.{" "}
        {thing ? `You bring ${thing.name.toLowerCase()}.` : "You bring yourselves, which is fine."}{" "}
        {b.food.trim() ? `The kitchen knows: ${b.food.trim()}.` : ""}
      </p>
      <div className={s.does}>
        <button type="button" className={s.main} onClick={() => toSeat(b.seats[0])}>
          <Check aria-hidden="true" size={20} /> See it laid
        </button>
        <button type="button" onClick={save}>
          <CalendarPlus aria-hidden="true" size={20} /> Add to calendar
        </button>
        <button type="button" onClick={share}>
          <Share2 aria-hidden="true" size={20} /> Tell somebody
        </button>
        {sure ? (
          <>
            <button type="button" onClick={b.cancel}>
              Yes, give them back
            </button>
            <button type="button" onClick={() => setSure(false)}>
              No, we are coming
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setSure(true)}>
            Cancel
          </button>
        )}
      </div>
      <p role="status" className={s.told}>
        {told}
      </p>
    </div>
  );
}

export function BookingForm({ b }: { b: BookingState }) {
  if (b.booked) return <Booked b={b} />;
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (b.book()) toSeat(b.seats[0]);
  };
  const error = !b.tried
    ? ""
    : !b.enough
      ? `Choose ${b.party > 1 ? `${b.party} chairs next to each other` : "a chair"} at the table first.`
      : b.missing
        ? "Write a first name for every chair, so the plates can be named."
        : "";
  return (
    <form onSubmit={send} noValidate className={s.form}>
      <h2>{b.enough ? `Who sits on ${seatWords(b.seats)}?` : "Who is coming?"}</h2>
      <p role="status" className={s.news}>
        {b.message}
      </p>
      <div className={s.names}>
        {b.names.slice(0, b.party).map((n, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: one field for each chair
          <label key={i}>
            {b.seats[i] && b.enough ? `Seat ${b.seats[i]}` : `Guest ${i + 1}`}
            <input
              value={n}
              maxLength={14}
              placeholder="First name"
              autoComplete={i ? "off" : "given-name"}
              aria-invalid={b.tried && !n.trim()}
              onChange={(e) => b.rename(i, e.target.value)}
            />
          </label>
        ))}
      </div>
      <fieldset className={s.bring}>
        <legend>We can bring</legend>
        {b.stock.map((x) => (
          <label key={x.id} data-full={(x.has >= x.need && b.bring !== x.id) || undefined}>
            <input
              type="radio"
              name="bring"
              checked={b.bring === x.id}
              disabled={x.has >= x.need && b.bring !== x.id}
              onChange={() => b.setBring(x.id)}
            />
            <span>{x.name}</span>
            <small>{x.has >= x.need ? "we have all we need" : `${x.has} of ${x.need}`}</small>
            <i style={{ "--part": x.has / x.need } as CSSProperties} />
          </label>
        ))}
      </fieldset>
      <label className={s.food}>
        Anything you do not eat?
        <input
          value={b.food}
          maxLength={60}
          placeholder="Nuts, for example"
          onChange={(e) => b.setFood(e.target.value)}
        />
      </label>
      <div className={s.send}>
        <button type="submit" className={s.main}>
          {b.party > 1 ? `Take ${b.party} seats` : "Take the seat"}
        </button>
        <p role="alert">{error}</p>
      </div>
    </form>
  );
}
