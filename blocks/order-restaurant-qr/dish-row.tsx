"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { type Dish, GUESTS, type Line, ME, type Owner, pounds } from "./order";
import s from "./order-restaurant-qr.module.css";

type Props = {
  dish: Dish;
  open: boolean;
  onToggle: () => void;
  onAdd: (line: Omit<Line, "id" | "stage">) => void;
};

export function DishRow({ dish, open, onToggle, onAdd }: Props) {
  const id = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(0);
  const choices = Boolean(dish.cooking || dish.sides || dish.extras);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1400);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <li className={s.dish} data-open={open}>
      <div className={s.row}>
        <h3>
          <button
            type="button"
            ref={opener}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            onClick={onToggle}
          >
            {dish.name}
          </button>
          {dish.veg && <Leaf />}
          {dish.hot && <Chilli />}
        </h3>
        <p className={s.text}>{dish.text}</p>
        <p className={s.contains}>
          {dish.contains.length ? `Contains ${dish.contains.join(", ")}` : "No listed allergens"}
        </p>
        <p className={s.price}>{pounds(dish.pence)}</p>
        {choices || open || added ? (
          <span className={s.add} data-plain={!added} aria-hidden="true">
            {added ? <Check /> : null}
            {added ? "Added" : open ? "Close" : "Choose"}
          </span>
        ) : (
          <button
            type="button"
            className={s.add}
            aria-label={`Add ${dish.name}`}
            onClick={() => {
              onAdd({ name: dish.name, detail: "", count: 1, pence: dish.pence, owner: ME });
              opener.current?.focus({ preventScroll: true });
              setAdded((n) => n + 1);
            }}
          >
            <Plus aria-hidden="true" />
            Add
          </button>
        )}
      </div>
      {open && (
        <Choose
          id={id}
          dish={dish}
          onAdd={(line) => {
            onAdd(line);
            onToggle();
            setAdded((n) => n + 1);
            opener.current?.focus({ preventScroll: true });
            requestAnimationFrame(() => opener.current?.scrollIntoView({ block: "nearest" }));
          }}
        />
      )}
    </li>
  );
}

function Choose({ id, dish, onAdd }: { id: string; dish: Dish; onAdd: Props["onAdd"] }) {
  const [cooking, setCooking] = useState(dish.cooking?.[1] ?? "");
  const [side, setSide] = useState(dish.sides?.[0] ?? "");
  const [extras, setExtras] = useState<string[]>([]);
  const [owner, setOwner] = useState<Owner>(ME);
  const [note, setNote] = useState("");
  const [count, setCount] = useState(1);
  const more = (dish.extras ?? []).filter((e) => extras.includes(e.name));
  const pence = (dish.pence + more.reduce((n, e) => n + e.pence, 0)) * count;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parts = [cooking, side, ...more.map((x) => x.name)]
      .filter(Boolean)
      .map((p) => p.replace(/ \(.*\)/, ""));
    if (note.trim()) parts.push(`Note: ${note.trim()}`);
    const said = parts.map((p, i) => (i && !p.startsWith("Note") ? p.toLowerCase() : p));
    onAdd({ name: dish.name, detail: said.join(", "), count, pence, owner });
  };

  return (
    <form id={id} className={s.choose} onSubmit={submit} aria-label={dish.name}>
      {dish.cooking && (
        <Pick label="Cooked" options={dish.cooking} value={cooking} onPick={setCooking} />
      )}
      {dish.sides && (
        <Pick label="Side, included" options={dish.sides} value={side} onPick={setSide} />
      )}
      {dish.extras && (
        <fieldset>
          <legend>Extra</legend>
          {dish.extras.map((e) => (
            <label key={e.name} className={s.option}>
              <input
                type="checkbox"
                checked={extras.includes(e.name)}
                onChange={() =>
                  setExtras((x) =>
                    x.includes(e.name) ? x.filter((n) => n !== e.name) : [...x, e.name],
                  )
                }
              />
              <span>
                {e.name} <b>+{pounds(e.pence)}</b>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <Pick
        label="Whose plate"
        options={[...GUESTS.map((g, i) => (i === ME ? "Mine" : g)), "We share it"]}
        value={owner === "table" ? "We share it" : owner === ME ? "Mine" : GUESTS[owner]}
        onPick={(v) =>
          setOwner(
            v === "We share it" ? "table" : v === "Mine" ? ME : GUESTS.findIndex((g) => g === v),
          )
        }
      />
      <label className={s.note}>
        Note for the kitchen
        <input
          type="text"
          value={note}
          maxLength={60}
          placeholder="No salt, sauce apart"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className={s.finish}>
        <div className={s.count}>
          <button
            type="button"
            aria-label="One less"
            aria-disabled={count === 1}
            onClick={() => setCount(Math.max(1, count - 1))}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-label="How many">{count}</output>
          <button
            type="button"
            aria-label="One more"
            aria-disabled={count === 9}
            onClick={() => setCount(Math.min(9, count + 1))}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        <button type="submit" className={s.submit}>
          <span>Add to the order</span>
          <span>{pounds(pence)}</span>
        </button>
      </div>
    </form>
  );
}

type PickProps = {
  label: string;
  options: string[];
  value: string;
  onPick: (value: string) => void;
};

function Pick({ label, options, value, onPick }: PickProps) {
  const name = useId();
  return (
    <fieldset>
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o} className={s.option}>
          <input type="radio" name={name} checked={value === o} onChange={() => onPick(o)} />
          <span>{o}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Leaf() {
  return (
    <svg className={s.leaf} viewBox="0 0 20 20" role="img" aria-label="Vegetarian">
      <path d="M3 17C2 8 8 3 17 3c0 9-5 15-14 14Z" fill="currentColor" />
      <path d="M3 17 11 9" stroke="var(--row-bg)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Chilli() {
  return (
    <svg className={s.chilli} viewBox="0 0 20 20" role="img" aria-label="Hot">
      <path
        d="M10.5 5.5c2-1.5 5.5-.5 5.5 3C16 14 10 18 2.5 17.5 8 15.5 9 12 9 8.5c0-1.3.5-2.3 1.5-3Z"
        fill="currentColor"
      />
      <path
        d="M12.8 5c0-1.6.7-2.6 2.2-3"
        fill="none"
        stroke="var(--row-stem)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
