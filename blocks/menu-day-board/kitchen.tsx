"use client";

import { ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import s from "./menu-day-board.module.css";
import { Poster } from "./poster";
import { download, standalone, toPng } from "./save-picture";
import { Sign, shapeNames } from "./shapes";
import {
  ALLERGENS,
  type Allergen,
  allergenKeys,
  type Day,
  type Dish,
  money,
  NAME_MAX,
  type Shape,
  type Soup,
  type SoupColour,
} from "./week";

type Props = {
  day: Day;
  onDish: (id: string, change: Partial<Dish>) => void;
  onSoup: (change: Partial<Soup>) => void;
};

const priceField = (value: string, label: string, set: (v: string) => void) => (
  <span className={s.price}>
    <span aria-hidden="true">£</span>
    <input
      value={value}
      inputMode="decimal"
      maxLength={6}
      aria-label={label}
      aria-invalid={!money(value) || undefined}
      onChange={(e) => set(e.target.value)}
    />
  </span>
);

function Contains({
  has,
  of,
  set,
}: {
  has: Allergen[];
  of: string;
  set: (next: Allergen[]) => void;
}) {
  return (
    <fieldset className={s.contains}>
      <legend>Contains</legend>
      {allergenKeys.map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={has.includes(k)}
            aria-label={`${of} contains ${ALLERGENS[k].toLowerCase()}`}
            onChange={() =>
              set(allergenKeys.filter((a) => (a === k ? !has.includes(k) : has.includes(a))))
            }
          />
          <span>{ALLERGENS[k]}</span>
        </label>
      ))}
    </fieldset>
  );
}

function DishFields({
  dish,
  place,
  onDish,
}: {
  dish: Dish;
  place: number;
  onDish: Props["onDish"];
}) {
  const [open, setOpen] = useState(false);
  const of = dish.name.trim() || `Dish ${place}`;
  return (
    <li className={s.edit}>
      <input
        className={s.nameField}
        value={dish.name}
        maxLength={NAME_MAX}
        placeholder="Not on the board"
        aria-label={`Name of dish ${place}`}
        onChange={(e) => onDish(dish.id, { name: e.target.value })}
      />
      {priceField(dish.price, `Price of ${of}`, (price) => onDish(dish.id, { price }))}
      <button
        type="button"
        className={s.goneButton}
        aria-pressed={dish.gone}
        aria-label={`Sold out: ${of}`}
        disabled={!dish.name.trim()}
        onClick={() => onDish(dish.id, { gone: !dish.gone })}
      >
        Sold out
      </button>
      <button
        type="button"
        className={s.more}
        aria-expanded={open}
        aria-label={`Words, shapes and allergens of ${of}`}
        onClick={() => setOpen(!open)}
      >
        <ChevronDown size={20} aria-hidden="true" />
      </button>
      {open && (
        <div className={s.details}>
          <input
            value={dish.words}
            maxLength={48}
            aria-label={`What is in ${of}`}
            onChange={(e) => onDish(dish.id, { words: e.target.value })}
          />
          <div className={s.picks}>
            {[0, 1, 2].map((i) => (
              <label key={i}>
                <Sign shape={dish.shapes[i]} />
                <select
                  value={dish.shapes[i]}
                  aria-label={`Shape ${i + 1} of ${of}`}
                  onChange={(e) =>
                    onDish(dish.id, {
                      shapes: dish.shapes.map((x, j) =>
                        j === i ? (e.target.value as Shape) : x,
                      ) as Dish["shapes"],
                    })
                  }
                >
                  {shapeNames.map((n) => (
                    <option key={n} value={n}>
                      {n[0].toUpperCase() + n.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <Contains has={dish.has} of={of} set={(has) => onDish(dish.id, { has })} />
        </div>
      )}
    </li>
  );
}

export function Kitchen({ day, onDish, onSoup }: Props) {
  const poster = useRef<SVGSVGElement>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const { soup } = day;

  async function save(kind: "png" | "svg") {
    if (!poster.current || busy) return;
    setBusy(true);
    const file = `lunch-${day.name.toLowerCase()}.${kind}`;
    try {
      const svg = await standalone(poster.current);
      download(kind === "svg" ? svg : await toPng(svg), file);
      setNote(`Saved as ${file}`);
    } catch {
      setNote("The picture could not be made. Try the other format.");
    }
    setBusy(false);
  }

  return (
    <div className={s.kitchen}>
      <h3>Dishes</h3>
      <ol className={s.edits}>
        {day.dishes.map((d, i) => (
          <DishFields key={d.id} dish={d} place={i + 1} onDish={onDish} />
        ))}
      </ol>
      <h3>Soup of the day</h3>
      <div className={s.soupEdit}>
        <input
          className={s.nameField}
          value={soup.name}
          maxLength={NAME_MAX}
          placeholder="No soup today"
          aria-label="Name of the soup"
          onChange={(e) => onSoup({ name: e.target.value })}
        />
        {priceField(soup.price, "Price of the soup", (price) => onSoup({ price }))}
        <select
          value={soup.colour}
          aria-label="Colour of the soup"
          onChange={(e) => onSoup({ colour: e.target.value as SoupColour })}
        >
          <option value="tomato">Red</option>
          <option value="green">Green</option>
          <option value="yellow">Yellow</option>
        </select>
      </div>
      <Contains has={soup.has} of="The soup" set={(has) => onSoup({ has })} />
      <div className={s.share}>
        <Poster day={day} ref={poster} className={s.poster} />
        <div>
          <h3>Send it to your regulars</h3>
          <p>One picture of {day.name}, made on this device.</p>
          <button type="button" className={s.save} disabled={busy} onClick={() => save("png")}>
            Save picture
          </button>
          <button type="button" className={s.saveSvg} disabled={busy} onClick={() => save("svg")}>
            Save as SVG
          </button>
          <p role="status" className={s.note}>
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}
