"use client";

import { useRef, useState } from "react";
import { BOOKS, type Mood, matches, pounds, type Time, type Truth, timeOf } from "./books";
import s from "./bookshop.module.css";
import { Cover } from "./covers";
import { useShop } from "./shop";
import { SpineFace } from "./spine";

const TIMES: Time[] = ["an evening", "a week", "all winter"];
const TRUTHS: Truth[] = ["true", "made up"];
const MOODS: Mood[] = ["laughing", "thinking", "wide awake", "calm"];

function Pick<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: T[];
  value: T;
  onPick: (value: T) => void;
}) {
  return (
    <fieldset className={s.pick}>
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={label}
              checked={option === value}
              onChange={() => onPick(option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Choice() {
  const { open, basket, sold, reading } = useShop();
  const [time, setTime] = useState<Time>("a week");
  const [truth, setTruth] = useState<Truth>("made up");
  const [mood, setMood] = useState<Mood>("laughing");
  const cover = useRef<HTMLButtonElement>(null);
  const found = matches({ time, truth, mood });
  const book = found.find((b) => !basket.includes(b.id) && !sold.includes(b.id)) ?? found[0];
  const state = basket.includes(book.id) ? "basket" : sold.includes(book.id) ? "sold" : "shelf";

  return (
    <section className={s.choice} id="choice" aria-labelledby="choice-title">
      <div className={s.ask}>
        <h2 id="choice-title">Tell Ida three things</h2>
        <Pick label="I have" options={TIMES} value={time} onPick={setTime} />
        <Pick label="It should be" options={TRUTHS} value={truth} onPick={setTruth} />
        <Pick label="I want to end up" options={MOODS} value={mood} onPick={setMood} />
      </div>
      <div className={s.answer}>
        <button
          key={book.id}
          ref={cover}
          type="button"
          className={s.standing}
          data-opens
          disabled={state !== "shelf"}
          aria-label={`Open ${book.title}`}
          onClick={() => open(book.id, cover.current)}
        >
          <span data-cover className={s.standingCover}>
            <Cover book={book} />
          </span>
        </button>
        <div aria-live="polite">
          <blockquote>{book.note}</blockquote>
          <p className={s.facts}>
            {book.title}
            <br />
            {book.pages} pages, {pounds(book.price)}
          </p>
          <button
            type="button"
            className={s.button}
            data-opens
            disabled={state !== "shelf" || reading === book.id}
            onClick={() => open(book.id, cover.current)}
          >
            {state === "basket" ? "In your basket" : state === "sold" ? "Yours now" : "Open it"}
          </button>
        </div>
      </div>
      <div className={s.row} aria-hidden="true">
        {BOOKS.map((b) => {
          const fits = [timeOf(b) === time, b.truth === truth, b.mood === mood].filter(
            Boolean,
          ).length;
          return (
            <span
              key={b.id}
              data-fits={b.id === book.id ? "all" : fits}
              style={{ flexGrow: 30 + b.pages / 16, height: `${b.tall * 100}%` }}
            >
              <SpineFace book={b} />
            </span>
          );
        })}
      </div>
    </section>
  );
}
