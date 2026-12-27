"use client";

import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cupsIn, POST_FREE, places, pounds, priceOf, sums } from "./shop";
import { useElapsed, useHouse } from "./store";
import s from "./tea-house.module.css";
import { clock, teaById, teaColour } from "./teas";

const links = [
  ["Teas", "#teas"],
  ["Food", "#food"],
  ["Tastings", "#tastings"],
  ["Tins", "#tins"],
  ["Visit", "#visit"],
];

/** The clock of the real cup follows you down the page. */
function RunningCup() {
  const { timer, need, tea } = useHouse();
  const left = need - useElapsed();
  const [there, setThere] = useState(false);
  useEffect(() => {
    const big = document.querySelector(places.timer);
    if (!big) return;
    const watch = new IntersectionObserver(([entry]) => setThere(entry.isIntersecting), {
      rootMargin: "-20% 0px",
    });
    watch.observe(big);
    return () => watch.disconnect();
  }, []);
  if (timer.phase === "set" || there) return null;
  return (
    <a className={s.running} href="#timer" data-done={left <= 0 || undefined}>
      <i style={{ background: teaColour(tea) }} aria-hidden="true" />
      <span className={s.hidden}>Your {tea.name}: </span>
      {left > 0 ? clock(left) : "Ready"}
    </a>
  );
}

export function Nav() {
  const { lines, put, empty } = useHouse();
  const basket = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState(false);
  const count = lines.reduce((n, l) => n + l.count, 0);
  const { goods, post, total } = sums(lines);

  return (
    <header className={s.nav}>
      <a href="#top" className={s.brand}>
        Halfpast
      </a>
      <nav aria-label="Main">
        {links.map(([name, href]) => (
          <a key={href} href={href}>
            {name}
          </a>
        ))}
      </nav>
      <RunningCup />
      <button
        type="button"
        className={s.basketButton}
        onClick={() => {
          setSent(false);
          basket.current?.showModal();
        }}
      >
        Basket <b>{count}</b>
        <span className={s.hidden}>{count === 1 ? "tin" : "tins"}</span>
      </button>

      <dialog
        ref={basket}
        className={s.basket}
        aria-labelledby="basket-title"
        onPointerDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <div className={s.basketHead}>
            <h2 id="basket-title">{sent ? "On its way" : "Your tins"}</h2>
            <button type="button" aria-label="Close" onClick={() => basket.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </div>
          {sent ? (
            <p role="status">
              Thank you. We pack this afternoon and post in the morning. Put the kettle on around
              Thursday.
            </p>
          ) : lines.length ? (
            <>
              <ul>
                {lines.map((l) => {
                  const tea = teaById(l.tea);
                  const label = `${tea.name}, ${l.size} g`;
                  return (
                    <li key={label}>
                      <i style={{ background: teaColour(tea) }} aria-hidden="true" />
                      <div>
                        <h3>{tea.name}</h3>
                        <p>
                          {l.size} g, about {cupsIn(l.size, tea.grams)} cups
                        </p>
                      </div>
                      <b>{pounds(priceOf(l))}</b>
                      <div className={s.count2}>
                        <button
                          type="button"
                          aria-label={`One less ${label}`}
                          onClick={() => put(l.tea, l.size, -1)}
                        >
                          <Minus aria-hidden="true" />
                        </button>
                        <span>{l.count}</span>
                        <button
                          type="button"
                          aria-label={`One more ${label}`}
                          disabled={l.count === 12}
                          onClick={() => put(l.tea, l.size, 1)}
                        >
                          <Plus aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <dl>
                <div>
                  <dt>Tins</dt>
                  <dd>{pounds(goods)}</dd>
                </div>
                <div>
                  <dt>Post{post ? `, free from ${pounds(POST_FREE)}` : ""}</dt>
                  <dd>{post ? pounds(post) : "Free"}</dd>
                </div>
                <div>
                  <dt>Together</dt>
                  <dd>{pounds(total)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className={s.button}
                onClick={() => {
                  empty();
                  setSent(true);
                }}
              >
                Order for {pounds(total)}
              </button>
            </>
          ) : (
            <p>
              Nothing in it yet.{" "}
              <a href={places.tins} onClick={() => basket.current?.close()}>
                See the six tins
              </a>
            </p>
          )}
        </div>
      </dialog>
    </header>
  );
}
