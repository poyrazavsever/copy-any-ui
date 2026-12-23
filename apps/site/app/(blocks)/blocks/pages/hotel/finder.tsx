"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Calendar } from "./calendar";
import { label, ROOMS, type RoomId } from "./data";
import s from "./hotel.module.css";
import { useStay } from "./stay";

/** The date, room and guest bar under the name of the hotel. */
export function Finder() {
  const { from, to, guests, room, setGuests, setRoom } = useStay();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const short = (d: number) =>
    label(d)
      .split(" ")
      .slice(1)
      .join(" ")
      .replace(/(\w{3})\w*$/, "$1");

  return (
    <div className={s.finder}>
      <div ref={box} className={s.field}>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-label={`Dates: ${label(from)}${to === null ? "" : ` to ${label(to)}`}`}
          onClick={() => setOpen((v) => !v)}
        >
          {short(from)} to {to === null ? "..." : short(to)}
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden />
        </button>
        {open && (
          <div className={s.popover}>
            <Calendar onDone={() => setOpen(false)} />
          </div>
        )}
      </div>
      <div className={s.field}>
        <select aria-label="Room" value={room} onChange={(e) => setRoom(e.target.value as RoomId)}>
          {ROOMS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.lines[1][0] + r.lines[1].slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden />
      </div>
      <div className={s.field}>
        <select
          aria-label="Guests"
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
        >
          {[1, 2, 3].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden />
      </div>
      <a className={s.pill} href="#stay">
        See the price
        <ArrowRight size={18} strokeWidth={1.25} aria-hidden />
      </a>
    </div>
  );
}
