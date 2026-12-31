"use client";

import { type FormEvent, useState } from "react";
import s from "./dog-food.module.css";
import { FREE_FROM, KINDS, kilos, POST, postPence, pounds } from "./food";
import { useDog } from "./store";

export function Order() {
  const dog = useDog();
  const [done, setDone] = useState(false);
  const post = postPence(dog.month);

  function send(e: FormEvent) {
    e.preventDefault();
    setDone(true);
  }

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div className={s.orderText}>
        <h2 id="order-title">At the door before the bag runs out</h2>
        <p>
          We pack on Mondays and it arrives by Thursday, once every 30 days. Skip, change or stop
          until the Sunday before. Post is £{POST.toFixed(2)}, and free from £{FREE_FROM}.
        </p>
      </div>
      {/* biome-ignore lint/performance/noImgElement: plain local webp */}
      <img
        className={s.waiting}
        src="/blocks/dog-food/side.webp"
        alt="White dog with a brown and black patch, seen from the side"
        width={900}
        height={678}
        loading="lazy"
      />
      <form className={s.slip} onSubmit={send}>
        {done ? (
          <div role="status">
            <h3>{dog.called} is on the list</h3>
            <p>The first {KINDS[dog.kind].name.toLowerCase()} bag is packed on Monday.</p>
            <button type="button" className={s.quiet} onClick={() => setDone(false)}>
              Change something
            </button>
          </div>
        ) : (
          <>
            <h3>For {dog.called}</h3>
            <dl>
              <div>
                <dt>
                  {KINDS[dog.kind].name}, {kilos(dog.grams)}
                </dt>
                <dd>{pounds(dog.month)}</dd>
              </div>
              <div>
                <dt>Post</dt>
                <dd>{post ? pounds(post) : "Free"}</dd>
              </div>
              <div className={s.total}>
                <dt>Every 30 days</dt>
                <dd>{pounds(dog.month + post)}</dd>
              </div>
            </dl>
            <label className={s.name}>
              <span className={s.label}>Your email</span>
              <input type="email" required autoComplete="email" />
            </label>
            <button type="submit" className={s.button}>
              Send the first bag
            </button>
          </>
        )}
      </form>
    </section>
  );
}
