"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { FABRICS, fabricOf } from "./data";
import { Cloth } from "./fabrics";
import { ENVELOPE_SIZE, useShop } from "./shop";
import s from "./upholsterer.module.css";

export function Envelope() {
  const { samples, toggleSample } = useShop();
  const [sent, setSent] = useState("");
  const full = samples.length >= ENVELOPE_SIZE;

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (samples.length) setSent(String(new FormData(e.currentTarget).get("name")).trim());
  };

  return (
    <section className={s.samples} id="samples" aria-labelledby="samples-title">
      <div className={s.samplesHead}>
        <h2 id="samples-title">Feel it first</h2>
        <p>
          Up to five pieces of cloth, as big as your hand, posted free. Lay them on the chair and
          look again in the evening.
        </p>
      </div>

      <fieldset className={s.sampleGrid} disabled={Boolean(sent)}>
        <legend className={s.hidden}>Cloth for your envelope</legend>
        {FABRICS.map((f) => {
          const inside = samples.includes(f.id);
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={inside}
              aria-disabled={full && !inside}
              aria-label={f.full}
              onClick={() => toggleSample(f.id)}
            >
              <Cloth fabric={f} />
              <span aria-hidden="true">{f.name}</span>
            </button>
          );
        })}
      </fieldset>

      <form className={s.envelope} onSubmit={send} data-sent={sent ? "" : undefined}>
        <div className={s.pieces5} aria-hidden="true">
          {samples.map((id, i) => (
            <span key={id} style={{ "--i": i - (samples.length - 1) / 2 } as CSSProperties}>
              <Cloth fabric={fabricOf(id)} />
            </span>
          ))}
        </div>
        <div className={s.paper}>
          <p className={s.count} aria-live="polite">
            {sent
              ? `In the post tomorrow, ${sent}.`
              : `${samples.length} of ${ENVELOPE_SIZE}${full ? ", that is a full envelope" : " in your envelope"}`}
          </p>
          {sent ? (
            <p className={s.done}>
              {samples.map((id) => fabricOf(id).full).join(", ")}. Second class, so allow three
              working days.
            </p>
          ) : (
            <>
              <label className={s.field}>
                Name
                <input name="name" required autoComplete="name" />
              </label>
              <label className={s.field}>
                Address
                <input name="address" required autoComplete="street-address" />
              </label>
              <label className={s.field}>
                Postcode
                <input name="postcode" required autoComplete="postal-code" />
              </label>
              <button type="submit" className={s.button} disabled={!samples.length}>
                Post my samples
              </button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
