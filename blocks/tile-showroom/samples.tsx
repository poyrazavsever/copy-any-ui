"use client";

import { X } from "lucide-react";
import { useState } from "react";
import s from "./tile-showroom.module.css";
import { TILES, tileOf } from "./tiles";

const SLOTS = ["first", "second", "third"];

export function Samples() {
  const [picked, setPicked] = useState<string[]>(["harbour"]);
  const [sentTo, setSentTo] = useState("");
  const [nudge, setNudge] = useState("");
  const full = picked.length === SLOTS.length;

  const toggle = (id: string) => {
    setSentTo("");
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (!full) setPicked([...picked, id]);
  };

  return (
    <section className={s.samples} id="samples" aria-labelledby="samples-title">
      <div className={s.samplesHead}>
        <h2 id="samples-title">Three samples, free</h2>
        <p>
          Whole 10 × 10 cm pieces, posted the next working day. Look at them wet, dry, and at night
          with the lamp on.
        </p>
      </div>

      <ul className={s.slots}>
        {SLOTS.map((slot, i) => {
          const id = picked[i];
          const tile = id ? tileOf(id) : null;
          return (
            <li key={slot}>
              {tile ? (
                <button
                  type="button"
                  className={s.slotTile}
                  aria-label={`Take ${tile.name} out`}
                  onClick={() => toggle(tile.id)}
                >
                  <span
                    key={tile.id}
                    className={s.face}
                    data-feel={tile.feel}
                    style={{ backgroundColor: tile.colour }}
                  />
                  <span className={s.slotName}>
                    {tile.name}
                    <X size={18} aria-hidden="true" />
                  </span>
                </button>
              ) : (
                <span className={s.slotEmpty}>Pick a {slot}</span>
              )}
            </li>
          );
        })}
      </ul>

      <div className={s.samplesSide}>
        <fieldset className={s.pickList}>
          <legend className={s.hidden}>Samples, up to three</legend>
          {TILES.map((t) => {
            const on = picked.includes(t.id);
            return (
              <label key={t.id} data-off={full && !on}>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={full && !on}
                  onChange={() => toggle(t.id)}
                />
                <span className={s.face} data-feel={t.feel} style={{ backgroundColor: t.colour }} />
                {t.name}
              </label>
            );
          })}
        </fieldset>
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (picked.length === 0) {
              setNudge("Pick at least one tile first.");
              return;
            }
            const data = new FormData(e.currentTarget);
            setNudge("");
            setSentTo(String(data.get("name")).trim());
          }}
        >
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Address and postcode
            <input name="address" autoComplete="street-address" required />
          </label>
          <button type="submit" className={s.button}>
            {picked.length === 1 ? "Post me 1 sample" : `Post me ${picked.length} samples`}
          </button>
          <p role="status" className={s.status}>
            {sentTo
              ? `Thank you, ${sentTo}. ${picked.map((id) => tileOf(id).name).join(", ")} will be in the next post.`
              : nudge || (full ? "That is three. Take one out to swap it." : "")}
          </p>
        </form>
      </div>
    </section>
  );
}
