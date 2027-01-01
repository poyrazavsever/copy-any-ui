"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { Foam } from "./foam";
import s from "./pet-grooming.module.css";
import { COATS, clock, EXTRAS, long, quote, SERVICES, SIZES, starts, WEEK } from "./prices";
import { useShop } from "./shop";

export function Planner() {
  const { choice, set, booked, setBooked } = useShop();
  const [slot, setSlot] = useState<{ day: number; at: number } | null>({ day: 0, at: 510 });
  const [dog, setDog] = useState("");
  const [phone, setPhone] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const { price, min } = quote(choice);
  const size = SIZES[choice.size];
  const nailsOnly = choice.service === "nails";
  const fits = slot && starts(slot.day, min).includes(slot.at) ? slot : null;
  const service = SERVICES.find((v) => v.id === choice.service)?.name ?? "";

  useEffect(() => {
    if (booked) done.current?.focus({ preventScroll: true });
  }, [booked]);

  const book = (e: FormEvent) => {
    e.preventDefault();
    if (fits) setBooked(true);
  };

  return (
    <>
      <section className={s.planner} id="price" aria-labelledby="price-title">
        <h2 id="price-title">Tell us about the dog</h2>

        <div className={s.sizeLine} style={{ "--size": choice.size } as CSSProperties}>
          <div className={s.sizeStage}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/pet-grooming/curly.webp"
              alt=""
              width={400}
              height={400}
              loading="lazy"
            />
          </div>
          <input
            type="range"
            min={0}
            max={4}
            step={1}
            value={choice.size}
            aria-label="Size of your dog"
            aria-valuetext={`${size.name}, ${size.upTo}`}
            onChange={(e) => set({ size: +e.target.value })}
          />
          <div className={s.sizeNames} aria-hidden="true">
            {SIZES.map((v, i) => (
              <span key={v.name} data-on={i === choice.size || undefined}>
                {v.name}
              </span>
            ))}
          </div>
          <p className={s.sizeSay}>
            {size.name}, {size.upTo}. About the size of {size.like}.
          </p>
        </div>

        <div className={s.choose}>
          <fieldset className={s.coats} disabled={nailsOnly}>
            <legend>Coat</legend>
            {COATS.map((c) => (
              <label key={c.id}>
                <input
                  type="radio"
                  name="coat"
                  checked={choice.coat === c.id}
                  onChange={() => set({ coat: c.id })}
                />
                <span>
                  <b>{c.name}</b>
                  <small>{c.note}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <div className={s.side}>
            <fieldset className={s.rows}>
              <legend>Visit</legend>
              {SERVICES.map((v) => (
                <label key={v.id}>
                  <input
                    type="radio"
                    name="service"
                    checked={choice.service === v.id}
                    onChange={() => set({ service: v.id })}
                  />
                  <span>{v.name}</span>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.rows} disabled={nailsOnly}>
              <legend>Extras</legend>
              {EXTRAS.map((x) => {
                const on = choice.extras.includes(x.id);
                return (
                  <label key={x.id}>
                    <input
                      type="checkbox"
                      checked={on && !nailsOnly}
                      onChange={() =>
                        set({
                          extras: on
                            ? choice.extras.filter((v) => v !== x.id)
                            : [...choice.extras, x.id],
                        })
                      }
                    />
                    <span>{x.name}</span>
                    <em>
                      £{x.price}, {x.min} min
                    </em>
                  </label>
                );
              })}
            </fieldset>
          </div>

          <output className={s.total} aria-live="polite">
            <strong>£{price}</strong>
            <span>{long(min)}</span>
            <small>
              {nailsOnly
                ? "One price for every size."
                : `${service} for a ${size.name.toLowerCase()} dog. You pay when you collect.`}
            </small>
          </output>
        </div>
      </section>

      <section className={s.booking} id="book" aria-labelledby="book-title">
        <h2 id="book-title">Pick a free morning</h2>
        <p className={s.bookingNote}>
          Or an afternoon. These starts leave room for the full {long(min)}.
        </p>
        <div className={s.week}>
          {WEEK.map((d, i) => {
            const free = starts(i, min);
            return (
              <fieldset key={d.day}>
                <legend>
                  <b>{d.day}</b> {d.date}
                </legend>
                {free.length === 0 && <p>Too short a gap for this visit</p>}
                {free.map((t) => (
                  <label key={t}>
                    <input
                      type="radio"
                      name="slot"
                      checked={fits?.day === i && fits.at === t}
                      onChange={() => {
                        setBooked(false);
                        setSlot({ day: i, at: t });
                      }}
                    />
                    <span>{clock(t)}</span>
                  </label>
                ))}
              </fieldset>
            );
          })}
        </div>

        <div className={s.close}>
          {booked && fits ? (
            <div className={s.done}>
              <h3 ref={done} tabIndex={-1}>
                {dog.trim() || "Your dog"} is in on {WEEK[fits.day].day} at {clock(fits.at)}.
              </h3>
              <p>
                Ready at {clock(fits.at + min)}, £{price} to pay. Bring the lead and a favourite
                biscuit.
              </p>
              <button type="button" onClick={() => setBooked(false)}>
                Change something
              </button>
            </div>
          ) : (
            <form onSubmit={book}>
              <p className={s.pick}>
                {fits
                  ? `${WEEK[fits.day].day} ${WEEK[fits.day].date}, ${clock(fits.at)} to ${clock(fits.at + min)}`
                  : "Choose a start above"}
              </p>
              <label>
                <span>Name of your dog</span>
                <input
                  value={dog}
                  onChange={(e) => setDog(e.target.value)}
                  required
                  maxLength={24}
                  autoComplete="off"
                />
              </label>
              <label>
                <span>Your phone number</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  autoComplete="tel"
                />
              </label>
              <button className={s.button} type="submit" disabled={!fits}>
                Book for £{price}
              </button>
            </form>
          )}
        </div>
        <Foam id="book" state={booked ? "rinsed" : nailsOnly ? "off" : "on"} />
      </section>
    </>
  );
}
