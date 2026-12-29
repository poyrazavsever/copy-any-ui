"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./barber-queue.module.css";
import { BarberChair, OpenPlace, Standing } from "./figures";
import { Sum } from "./join-dialog";
import { useQueue } from "./queue-context";
import { BARBERS, CLOSES, CUTS, inWords, ordinal, PLACES, TODAY, time } from "./shop";

/** The bar on top. Once the big button has scrolled away, it carries the way in. */
export function Header() {
  const { turns, place, inShop, called, over, openJoin } = useQueue();
  const [away, setAway] = useState(false);

  useEffect(() => {
    const action = document.getElementById("queue-action");
    if (!action) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px",
    });
    io.observe(action);
    return () => io.disconnect();
  }, []);

  return (
    <header className={s.header}>
      <a className={s.brand} href="#queue">
        Tolley Street Barbers
      </a>
      <nav aria-label="Page">
        <a href="#prices">Prices</a>
        <a href="#week">Hours</a>
        <a href="#find">Find us</a>
      </nav>
      <div className={s.headerEnd}>
        {!away || (over && !inShop) ? (
          <span>Open until {time(CLOSES)}</span>
        ) : inShop ? (
          <a className={called ? s.headerTurn : s.headerPlace} href="#queue">
            {called
              ? "Your turn"
              : place
                ? `Place ${place}, ${turns[place - 1].wait} min`
                : "In the chair"}
          </a>
        ) : (
          <button type="button" className={s.headerJoin} onClick={() => openJoin()}>
            Join the queue
          </button>
        )}
      </div>
    </header>
  );
}

/** What you can do now: join, watch your place, sit down. */
function Status() {
  const { state, turns, place, inShop, called, over, dispatch, openJoin } = useQueue();
  const next = turns[turns.length - 1];
  const count = state.waiting.length;

  if (called) {
    const chair = state.chairs.findIndex((c) => c.called);
    return (
      <>
        <p className={s.lead}>
          Chair {chair + 1} is free and {BARBERS[chair]} is ready for you. We keep it for five
          minutes.
        </p>
        <div className={s.actions}>
          <button
            type="button"
            className={`${s.big} ${s.turn}`}
            onClick={() => dispatch({ type: "sit" })}
          >
            I am in the chair
          </button>
          <button type="button" className={s.quiet} onClick={() => dispatch({ type: "leave" })}>
            I can not make it
          </button>
        </div>
      </>
    );
  }

  if (place) {
    const turn = turns[place - 1];
    return (
      <>
        <p className={s.place}>
          <b>{place}</b>
          <span>
            <strong>
              You are {ordinal(place)}. Sit down in {turn.wait} min, at{" "}
              {time(state.clock + turn.wait)}.
            </strong>
            <span className={s.sum}>
              Chair {turn.chair + 1}: <Sum turn={turn} />
            </span>
          </span>
        </p>
        <button type="button" className={s.quiet} onClick={() => dispatch({ type: "leave" })}>
          Leave the queue
        </button>
      </>
    );
  }

  if (inShop) {
    const chair = state.chairs.findIndex((c) => c.person?.you);
    return (
      <p className={s.lead}>
        You are in chair {chair + 1} with {BARBERS[chair]}. Done at{" "}
        {time(state.clock + state.chairs[chair].left)}.
      </p>
    );
  }

  return (
    <>
      <p className={s.lead}>
        {over ? (
          <>The list is closed for today. Come and see us tomorrow from 10:00.</>
        ) : (
          <>
            {state.finished && `That suits you, ${state.finished.name}. `}
            No appointments. {count === 1 ? "One person is" : `${count} people are`} waiting. Join
            now and you sit down in {next.wait} minutes, at {time(state.clock + next.wait)}.
          </>
        )}
      </p>
      {!over && (
        <button
          type="button"
          className={s.big}
          onClick={() => openJoin()}
          disabled={count >= PLACES}
        >
          Join the queue
        </button>
      )}
    </>
  );
}

export function LiveQueue() {
  const { state, turns, inShop, called, over, running, setRunning, dispatch } = useQueue();
  const scene = useRef<HTMLDivElement>(null);
  const { seated, waiting, chairs } = state;
  const soonest = Math.min(...chairs.map((c) => (c.person ? c.left : 0)));
  const you = chairs.find((c) => c.called)?.person;

  // A chair came free: walk the first in the row over to it.
  useEffect(() => {
    const box = scene.current;
    if (!box || !seated.n || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const origin = box.getBoundingClientRect();
    const running: Animation[] = [];
    seated.list.forEach(({ chair }, i) => {
      const walker = box.querySelector<HTMLElement>(`[data-walker="${i}"]`);
      const seat = box.querySelector(`[data-chair="${chair}"] svg`)?.getBoundingClientRect();
      const start = box.querySelector("[data-start]")?.getBoundingClientRect();
      if (!walker || !seat || !start) return;
      const size = walker.offsetHeight;
      const from = `translate(${start.left - origin.left + i * start.width}px, ${start.bottom - origin.top - size}px)`;
      const to = `translate(${seat.left - origin.left + seat.width * 0.42}px, ${seat.bottom - origin.top - size}px)`;
      const ease = "cubic-bezier(0.45, 0, 0.2, 1)";
      running.push(
        walker.animate(
          [
            { transform: from, opacity: 1, easing: ease },
            { transform: to, opacity: 1, offset: 0.84 },
            { transform: to, opacity: 0 },
          ],
          { duration: 1150, delay: i * 120, fill: "backwards" },
        ),
      );
      const body = walker.firstElementChild;
      if (body)
        running.push(
          body.animate(
            [
              { transform: "none" },
              { transform: "translateY(-2.2%) rotate(-2.5deg)" },
              { transform: "none" },
              { transform: "translateY(-2.2%) rotate(2.5deg)" },
              { transform: "none" },
            ],
            { duration: 480, iterations: 2, delay: i * 120 },
          ),
        );
    });
    return () => {
      for (const a of running) a.cancel();
    };
  }, [seated]);

  return (
    <section className={s.queue} id="queue" data-live aria-labelledby="queue-title">
      <h1 id="queue-title" className={you ? s.red : undefined}>
        {you
          ? `Your turn, ${you.name}`
          : over
            ? "See you tomorrow"
            : `Chair free ${soonest ? "in " : ""}${inWords(soonest)}`}
      </h1>
      <div className={s.status} id="queue-action">
        <Status />
      </div>

      <div className={s.scene} ref={scene}>
        <ul className={s.chairs} aria-label="The three chairs">
          {chairs.map((c, i) => (
            <li key={BARBERS[i]} data-chair={i} data-called={c.called || undefined}>
              <BarberChair
                person={c.person}
                fresh={seated.list.some((x) => x.person.id === c.person?.id)}
              />
              <p className={s.minutes}>
                {c.called ? (
                  "Your turn"
                ) : c.person ? (
                  <>
                    <b>{c.left}</b> min left
                  </>
                ) : (
                  "Free"
                )}
              </p>
              <p className={s.who}>
                {c.person ? c.person.name : "Nobody"}
                {c.person && (
                  <span className={s.whoCut}>, {CUTS[c.person.cut].name.toLowerCase()}</span>
                )}
              </p>
              <p className={s.by}>with {BARBERS[i]}</p>
            </li>
          ))}
        </ul>

        <ol
          className={s.row}
          aria-label="Waiting, in order"
          style={{ "--places": PLACES } as CSSProperties}
        >
          {waiting.map((p, i) => (
            <li key={p.id} style={{ "--i": i } as CSSProperties} data-you={p.you || undefined}>
              <span
                key={turns[i].place}
                className={
                  p.from === i ? s.arrive : p.from === undefined && !seated.n ? s.still : s.step
                }
              >
                <Standing person={p} />
              </span>
              <p className={s.name}>{p.you ? "You" : p.name}</p>
              <p className={s.in}>{turns[i].wait} min</p>
            </li>
          ))}
          {!inShop && !over && waiting.length < PLACES && (
            <li key="open" className={s.open} style={{ "--i": waiting.length } as CSSProperties}>
              <span>
                <OpenPlace />
              </span>
              <p className={s.name}>You?</p>
              <p className={s.in}>{turns[waiting.length].wait} min</p>
            </li>
          )}
        </ol>
        <span className={s.start} data-start aria-hidden="true" />
        {seated.list.map(({ person }, i) => (
          <span
            key={`${seated.n}-${person.id}`}
            className={s.walker}
            data-walker={i}
            aria-hidden="true"
          >
            <Standing person={person} />
          </span>
        ))}
      </div>

      <div className={s.demo}>
        <p>
          {TODAY} {time(state.clock)}. In this preview a minute takes three seconds.
        </p>
        {over ? (
          <button type="button" onClick={() => dispatch({ type: "again" })}>
            Start the day again
          </button>
        ) : (
          <>
            <button type="button" onClick={() => setRunning(!running)} disabled={called}>
              {running ? "Pause" : "Go on"}
            </button>
            <button type="button" onClick={() => dispatch({ type: "skip" })} disabled={called}>
              Next free chair
            </button>
          </>
        )}
      </div>
    </section>
  );
}
