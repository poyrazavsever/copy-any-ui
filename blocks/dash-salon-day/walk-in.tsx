"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dash-salon-day.module.css";
import {
  clock,
  pounds,
  type ServiceId,
  services,
  span,
  stylists,
  type Visit,
  walkInServices,
} from "./data";
import { type Gap, gaps } from "./plan";

const same = (a: Gap | undefined, b: Gap) => a?.stylist === b.stylist && a.start === b.start;

export function WalkIn({
  visits,
  wish,
  onOffer,
  onBook,
}: {
  visits: Visit[];
  /** The gap the receptionist tapped, if any. */
  wish?: Gap;
  onOffer: (gap: Gap | null) => void;
  onBook: (service: ServiceId, gap: Gap, name: string) => void;
}) {
  const [service, setService] = useState<ServiceId>(wish && wish.length >= 60 ? "cut" : "dry");
  const [choice, setChoice] = useState<Gap | undefined>(wish);
  const [name, setName] = useState("");
  const title = useRef<HTMLHeadingElement>(null);

  const { length, price } = services[service];
  const fitting = gaps(visits).filter((g) => g.length >= length);
  const chosen = fitting.find((g) => same(choice, g)) ?? fitting[0];
  const { stylist, start } = chosen ?? {};

  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    onOffer(stylist === undefined || start === undefined ? null : { stylist, start, length });
    return () => onOffer(null);
  }, [stylist, start, length, onOffer]);

  return (
    <form
      className={s.walkIn}
      onSubmit={(e) => {
        e.preventDefault();
        if (chosen) onBook(service, chosen, name);
      }}
    >
      <h2 ref={title} tabIndex={-1}>
        Someone just walked in
      </h2>
      <fieldset className={s.pickList}>
        <legend>What would they like?</legend>
        {walkInServices.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="service"
              checked={service === id}
              onChange={() => setService(id)}
            />
            <span>{services[id].name}</span>
            <small>{span(services[id].length)}</small>
            <b>{pounds(services[id].price)}</b>
          </label>
        ))}
      </fieldset>
      <p className={s.hint}>Colour needs a patch test two days before, so book that ahead.</p>

      {chosen ? (
        <>
          <fieldset className={s.slots}>
            <legend>First gap that fits</legend>
            {fitting.slice(0, 4).map((g) => (
              <label key={`${g.stylist}-${g.start}`}>
                <input
                  type="radio"
                  name="slot"
                  checked={g === chosen}
                  onChange={() => setChoice(g)}
                />
                <b>{clock(g.start)}</b>
                <span>{stylists[g.stylist].name}</span>
              </label>
            ))}
            {!fitting.slice(0, 4).includes(chosen) && (
              <label>
                <input type="radio" name="slot" checked readOnly />
                <b>{clock(chosen.start)}</b>
                <span>{stylists[chosen.stylist].name}</span>
              </label>
            )}
          </fieldset>
          <label className={s.field}>
            Name
            <input
              value={name}
              maxLength={24}
              autoComplete="off"
              placeholder="Walk-in"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button type="submit" className={s.primary}>
            <span>
              Book {clock(chosen.start)} with {stylists[chosen.stylist].name}
            </span>
            <b>{pounds(price)}</b>
          </button>
        </>
      ) : (
        <p className={s.none} role="status">
          No gap of {span(length)} is left today. Try something shorter, or move a visit to make
          room.
        </p>
      )}
    </form>
  );
}
