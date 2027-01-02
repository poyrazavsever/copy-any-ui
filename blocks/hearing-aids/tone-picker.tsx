"use client";

import { useChoice } from "./choice";
import { TONES } from "./data";
import s from "./hearing-aids.module.css";

export function TonePicker({ name }: { name: string }) {
  const { tone, setTone } = useChoice();
  return (
    <fieldset className={s.tones}>
      <legend className={s.hidden}>Colour</legend>
      {TONES.map((t) => (
        <label key={t.id}>
          <input
            type="radio"
            name={name}
            value={t.id}
            checked={tone === t.id}
            onChange={() => setTone(t.id)}
          />
          <i data-tone={t.id} aria-hidden="true" />
          <span>
            <b>{t.name}</b>
            <small>{t.note}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
