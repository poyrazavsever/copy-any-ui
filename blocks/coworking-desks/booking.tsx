"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./coworking-desks.module.css";
import { Floor } from "./floor";
import { type Day, days, desks, price, type Room, rooms } from "./plan";

const clock = (h: number) => `${h}.00`;

function Stepper({
  label,
  text,
  less,
  more,
}: {
  label: string;
  text: string;
  less?: () => void;
  more?: () => void;
}) {
  return (
    <fieldset className={s.stepper}>
      <legend className={s.hiddenText}>{label}</legend>
      <button type="button" aria-label={`${label}: less`} disabled={!less} onClick={less}>
        <Minus size={18} />
      </button>
      <output>{text}</output>
      <button type="button" aria-label={`${label}: more`} disabled={!more} onClick={more}>
        <Plus size={18} />
      </button>
    </fieldset>
  );
}

export function Booking() {
  const [day, setDay] = useState<Day>(days[3] as Day);
  const [kind, setKind] = useState<"desk" | "room">("desk");
  const [desk, setDesk] = useState<number | null>(14);
  const [room, setRoom] = useState<Room["id"] | null>(null);
  const [from, setFrom] = useState(9);
  const [hours, setHours] = useState(4);
  const [booked, setBooked] = useState(false);
  const pan = useRef<HTMLDivElement>(null);

  const spotDesk = kind === "desk" ? desks.find((d) => d.id === desk) : undefined;
  const spotRoom = kind === "room" ? rooms.find((r) => r.id === room) : undefined;
  const centre = spotDesk
    ? { x: spotDesk.x + 40, y: spotDesk.y + 22 }
    : spotRoom
      ? { x: spotRoom.x + spotRoom.w / 2, y: spotRoom.y + spotRoom.h / 2 }
      : null;
  const cx = centre?.x;

  // On a phone the plan is wider than the screen: slide it to the chosen place.
  useEffect(() => {
    const el = pan.current;
    if (!el || cx === undefined || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({
      left: (cx / 1360) * el.scrollWidth - el.clientWidth / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [cx]);

  const change = (fn: () => void) => {
    fn();
    setBooked(false);
  };

  const pickDay = (next: Day) =>
    change(() => {
      const start = Math.min(Math.max(from, next.open), next.close - 1);
      setDay(next);
      setFrom(start);
      setHours(Math.min(hours, next.close - start));
      if (desk && next.taken.includes(desk)) setDesk(null);
      if (room && next.rooms.includes(room)) setRoom(null);
    });

  const pickKind = (next: "desk" | "room") =>
    change(() => {
      setKind(next);
      if (next === "room" && !room)
        setRoom(rooms.find((r) => !day.rooms.includes(r.id))?.id ?? null);
    });

  const free = kind === "desk" ? desks.length - day.taken.length : rooms.length - day.rooms.length;
  const chosen = spotDesk ?? spotRoom;
  const total = price(spotRoom ?? null, hours);
  const name = spotDesk
    ? `Desk ${spotDesk.id}`
    : spotRoom
      ? `${spotRoom.name}, for ${spotRoom.seats}`
      : "Nothing chosen yet";
  const reason = spotRoom
    ? `£${spotRoom.hour} an hour, ${hours} ${hours === 1 ? "hour" : "hours"}`
    : hours > 5
      ? "A whole day, however long you stay"
      : `£4 an hour, ${hours} ${hours === 1 ? "hour" : "hours"}`;

  return (
    <div className={s.booking} id="plan">
      <div className={s.controls}>
        <fieldset className={s.days}>
          <legend className={s.hiddenText}>Day in June</legend>
          {days.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={d.id === day.id}
              aria-label={`${d.name} ${d.date} June`}
              onClick={() => pickDay(d)}
            >
              <span>{d.short}</span>
              <b>{d.date}</b>
            </button>
          ))}
        </fieldset>
        <fieldset className={s.kinds}>
          <legend className={s.hiddenText}>What do you need?</legend>
          <button type="button" aria-pressed={kind === "desk"} onClick={() => pickKind("desk")}>
            Desk
          </button>
          <button type="button" aria-pressed={kind === "room"} onClick={() => pickKind("room")}>
            Meeting room
          </button>
        </fieldset>
        <div className={s.times}>
          <Stepper
            label="Start"
            text={`from ${clock(from)}`}
            less={from > day.open ? () => change(() => setFrom(from - 1)) : undefined}
            more={
              from < day.close - 1
                ? () =>
                    change(() => {
                      setFrom(from + 1);
                      setHours(Math.min(hours, day.close - from - 1));
                    })
                : undefined
            }
          />
          <Stepper
            label="Length"
            text={`${hours} ${hours === 1 ? "hour" : "hours"}`}
            less={hours > 1 ? () => change(() => setHours(hours - 1)) : undefined}
            more={from + hours < day.close ? () => change(() => setHours(hours + 1)) : undefined}
          />
        </div>
      </div>

      <div className={s.sheet}>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls sideways on small screens */}
        <section className={s.pan} ref={pan} tabIndex={0} aria-label="Floor plan">
          <div
            className={s.stage}
            data-kind={kind}
            data-near={centre ? true : undefined}
            style={
              centre
                ? ({
                    "--cx": centre.x / 1360,
                    "--cy": centre.y / 500,
                  } as CSSProperties)
                : undefined
            }
          >
            <Floor
              taken={day.taken}
              takenRooms={day.rooms}
              desk={kind === "desk" ? desk : null}
              room={kind === "room" ? room : null}
            />
            {kind === "desk"
              ? desks.map((d) => {
                  const taken = day.taken.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      className={s.spot}
                      disabled={taken}
                      aria-pressed={d.id === desk}
                      aria-label={`Desk ${d.id}, ${d.where}${taken ? ", taken" : ""}`}
                      onClick={() => change(() => setDesk(d.id))}
                      style={{
                        left: `${(d.x / 1360) * 100}%`,
                        top: `${((d.chair === "up" ? d.y - 26 : d.y) / 500) * 100}%`,
                        width: `${(80 / 1360) * 100}%`,
                        height: `${(70 / 500) * 100}%`,
                      }}
                    />
                  );
                })
              : rooms.map((r) => {
                  const taken = day.rooms.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={s.spot}
                      disabled={taken}
                      aria-pressed={r.id === room}
                      aria-label={`${r.name}, meeting room for ${r.seats}${taken ? ", taken" : ""}`}
                      onClick={() => change(() => setRoom(r.id))}
                      style={{
                        left: `${(r.x / 1360) * 100}%`,
                        top: `${(r.y / 500) * 100}%`,
                        width: `${(r.w / 1360) * 100}%`,
                        height: `${(r.h / 500) * 100}%`,
                      }}
                    />
                  );
                })}
          </div>
        </section>
      </div>

      <div className={s.ticket} aria-live="polite">
        <div>
          <b>{booked ? `${name} is yours` : name}</b>
          <span>
            {chosen
              ? spotDesk
                ? spotDesk.where
                : "door shut, screen on the wall"
              : `${free} ${kind === "desk" ? "desks" : "rooms"} free. Tap one on the plan.`}
          </span>
        </div>
        <div>
          <b>
            {day.name} {day.date} June
          </b>
          <span>
            {clock(from)} to {clock(from + hours)}, {free}{" "}
            {kind === "desk" ? "desks" : "of 2 rooms"} free
          </span>
        </div>
        <div className={s.total}>
          <b>{chosen ? `£${total}` : "£0"}</b>
          <span>{chosen ? reason : "Pay when you arrive"}</span>
        </div>
        <button
          type="button"
          className={s.book}
          disabled={!chosen}
          onClick={() => setBooked(!booked)}
        >
          {booked ? "Undo" : "Hold it for me"}
        </button>
      </div>
    </div>
  );
}
