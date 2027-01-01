"use client";

import { Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Tray } from "./compare";
import { useGlide } from "./glide";
import { Quick } from "./quick";
import {
  colourFor,
  fits,
  loosen,
  nearest,
  open,
  type Sort,
  seats,
  sorted,
  sorts,
  type Wish,
} from "./seats";
import { Sentence } from "./sentence";
import s from "./shop-filters.module.css";
import { Tile } from "./tile";

/** One wide and two narrow tiles fill a row; the wide one changes sides. The last row is always full. */
function isWide(i: number, count: number) {
  const left = count % 3;
  if (left === 1 && count > 1 && i >= count - 4) return false;
  if (left && i >= count - left) return true;
  return i % 6 === 0 || i % 6 === 5;
}

const flip = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export function Shop() {
  const [wish, setWish] = useState<Wish>(open);
  const [sort, setSort] = useState<Sort>("ours");
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [compared, setCompared] = useState<string[]>([]);
  const [looking, setLooking] = useState<string | null>(null);
  const [basket, setBasket] = useState(0);

  const found = sorted(
    fits(wish).filter((x) => !onlySaved || saved.includes(x.id)),
    sort,
  );
  const empty = !found.length;
  const shown = empty ? nearest(wish) : found;
  const order = shown.map((x) => x.id).join();
  const { list, remember } = useGlide(order);
  const way = empty ? loosen(wish) : null;
  const seat = seats.find((x) => x.id === looking);
  const changed = Object.keys(open).some((k) => wish[k as keyof Wish] !== open[k as keyof Wish]);

  const ask = (next: Wish) => {
    remember();
    setOnlySaved(false);
    setWish(next);
  };
  const save = (id: string) => {
    remember();
    const next = flip(saved, id);
    setSaved(next);
    if (!next.length) setOnlySaved(false);
  };

  return (
    <>
      <header className={s.header}>
        <p>Tarnley Seats</p>
        <button
          type="button"
          aria-pressed={onlySaved}
          disabled={!saved.length}
          onClick={() => {
            remember();
            if (!onlySaved) setWish(open);
            setOnlySaved(!onlySaved);
          }}
        >
          <Heart aria-hidden="true" />
          Saved {saved.length}
        </button>
        <p className={s.basket} role="status">
          <ShoppingBag aria-hidden="true" />
          Basket {basket}
        </p>
      </header>

      <main className={s.main}>
        <h1 className={s.hidden}>Find the right chair</h1>
        <Sentence wish={wish} onPick={ask} />

        <div className={s.bar}>
          <p role="status">
            {empty
              ? "Nothing fits all of that. These come closest."
              : `${found.length} ${onlySaved ? "saved" : found.length === 1 ? "seat fits" : "seats fit"}`}
          </p>
          {way && way.count > 0 && (
            <button
              className={s.quiet}
              type="button"
              onClick={() => ask({ ...wish, [way.word.id]: open[way.word.id] })}
            >
              Make it “{way.word.options[0].text.toLowerCase()}” and {way.count}{" "}
              {way.count === 1 ? "fits" : "fit"}
            </button>
          )}
          {(changed || onlySaved) && (
            <button className={s.quiet} type="button" onClick={() => ask(open)}>
              Start over
            </button>
          )}
          <label className={s.sort}>
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(e) => {
                remember();
                setSort(e.target.value as Sort);
              }}
            >
              {sorts.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ul className={s.shelf} ref={list}>
          {shown.map((x, i) => (
            <Tile
              key={x.id}
              seat={x}
              wish={wish}
              wide={isWide(i, shown.length)}
              saved={saved.includes(x.id)}
              compared={compared.includes(x.id)}
              full={compared.length === 3}
              onLook={() => setLooking(x.id)}
              onSave={() => save(x.id)}
              onCompare={() => setCompared(flip(compared, x.id))}
            />
          ))}
        </ul>
      </main>

      <Tray
        seats={compared.flatMap((id) => seats.find((x) => x.id === id) ?? [])}
        wish={wish}
        onRemove={(id) => setCompared(flip(compared, id))}
        onClear={() => setCompared([])}
      />

      {seat && (
        <Quick
          key={seat.id}
          seat={seat}
          first={colourFor(seat, wish)}
          saved={saved.includes(seat.id)}
          onSave={() => save(seat.id)}
          onAdd={() => setBasket((n) => n + 1)}
          onClose={() => setLooking(null)}
        />
      )}
    </>
  );
}
