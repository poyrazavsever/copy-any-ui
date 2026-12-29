"use client";

import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Cover } from "./covers";
import { Crate } from "./crate";
import s from "./record-store.module.css";
import { gradeOf, postage, pounds, sleeves } from "./shop";

const START = 4;

export function Hero() {
  const [current, setCurrent] = useState(START);
  const [aside, setAside] = useState<string[]>([]);
  const [way, setWay] = useState<"collect" | "post">("collect");
  const [done, setDone] = useState<string | null>(null);

  const now = sleeves[current];
  const isAside = aside.includes(now.id);
  const picked = sleeves.filter((x) => aside.includes(x.id));
  const subtotal = picked.reduce((sum, x) => sum + x.price, 0);
  const post = way === "post" ? postage(picked.length, subtotal) : 0;

  const toggle = (id: string) => {
    setDone(null);
    setAside((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    setDone(name || "friend");
  };

  return (
    <>
      <section className={s.hero} aria-labelledby="rs-title">
        <h1 id="rs-title">Side A first</h1>
        <div className={s.stage}>
          <Crate current={current} start={START} onChange={setCurrent} />
        </div>

        <div className={s.card}>
          <p className={s.lead}>
            Second-hand records, graded honestly. Flip through this week’s crate.
          </p>
          <div className={s.turn}>
            <button
              type="button"
              aria-label="Previous record"
              disabled={current === 0}
              onClick={() => setCurrent((n) => Math.max(0, n - 1))}
            >
              <ArrowLeft aria-hidden="true" size={22} />
            </button>
            <button
              type="button"
              aria-label="Next record"
              disabled={current === sleeves.length - 1}
              onClick={() => setCurrent((n) => Math.min(sleeves.length - 1, n + 1))}
            >
              <ArrowRight aria-hidden="true" size={22} />
            </button>
            <span className={s.mono}>
              {current + 1} of {sleeves.length}
            </span>
          </div>
          <div className={s.about} aria-live="polite">
            <h2>{now.band}</h2>
            <p className={s.album}>{now.title}</p>
            <p className={s.mono}>
              {now.year}, {now.style}
            </p>
            <dl className={s.graded}>
              <div>
                <dt>Record</dt>
                <dd>
                  <b>{now.disc}</b> {gradeOf(now.disc).short}
                </dd>
              </div>
              <div>
                <dt>Sleeve</dt>
                <dd>
                  <b>{now.cover}</b> {now.note}
                </dd>
              </div>
            </dl>
          </div>
          <div className={s.buy}>
            <p className={s.price}>{pounds(now.price)}</p>
            <button
              type="button"
              className={s.asideButton}
              aria-pressed={isAside}
              onClick={() => toggle(now.id)}
            >
              {isAside && <Check aria-hidden="true" size={20} />}
              {isAside ? "Put aside" : "Put aside for me"}
            </button>
          </div>
        </div>
      </section>

      <section className={s.counter} id="counter" aria-labelledby="rs-counter">
        <h2 id="rs-counter">Behind the counter</h2>
        {picked.length === 0 ? (
          <p className={s.nothing}>
            Nothing with your name on it yet. Put a record aside and it waits here for three days.
            No deposit.
          </p>
        ) : (
          <>
            <ul className={s.picked}>
              {picked.map((x) => (
                <li key={x.id}>
                  <Cover id={x.id} />
                  <span>
                    <b>{x.band}</b>
                    <br />
                    {x.title}
                  </span>
                  <span className={s.sum}>{pounds(x.price)}</span>
                  <button
                    type="button"
                    aria-label={`Put ${x.title} back in the crate`}
                    onClick={() => toggle(x.id)}
                  >
                    <X aria-hidden="true" size={20} />
                  </button>
                </li>
              ))}
            </ul>
            {done ? (
              <p className={s.done} role="status">
                Done, {done}.{" "}
                {way === "collect"
                  ? `${picked.length === 1 ? "It is" : "They are"} behind the counter for three days. Pay when you come in.`
                  : "We will call today to take payment, then pack and post."}
              </p>
            ) : (
              <form className={s.hold} onSubmit={submit}>
                <fieldset>
                  <legend className={s.hidden}>How do you want them?</legend>
                  <label>
                    <input
                      type="radio"
                      name="way"
                      checked={way === "collect"}
                      onChange={() => setWay("collect")}
                    />
                    <span>I will come in</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="way"
                      checked={way === "post"}
                      onChange={() => setWay("post")}
                    />
                    <span>Post them</span>
                  </label>
                </fieldset>
                <label className={s.field}>
                  Name
                  <input name="name" autoComplete="name" required />
                </label>
                <label className={s.field}>
                  Phone
                  <input name="phone" type="tel" autoComplete="tel" required />
                </label>
                <p className={s.total}>
                  <span>
                    {way === "collect"
                      ? "To pay in the shop"
                      : post === 0
                        ? "Post is free"
                        : `With ${pounds(post)} post`}
                  </span>
                  <b>{pounds(subtotal + post)}</b>
                </p>
                <button type="submit" className={s.solid}>
                  Hold {picked.length === 1 ? "this" : `these ${picked.length}`}
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </>
  );
}
