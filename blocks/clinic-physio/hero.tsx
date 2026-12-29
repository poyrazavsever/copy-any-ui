"use client";

import { useRef } from "react";
import { Body } from "./body";
import s from "./clinic-physio.module.css";
import { PLACES, type PlaceId, placeOf, THERAPISTS, VISITS } from "./physio";
import { usePlace } from "./place-context";

export function Hero() {
  const { place, pick } = usePlace();
  const answer = useRef<HTMLDivElement>(null);
  const { name, causes, visits, therapist, urgent } = placeOf(place);
  const who = THERAPISTS[therapist];

  const choose = (id: PlaceId) => {
    pick(id);
    // On a phone the answer sits below the figure: bring its first lines on screen, keep the figure in view.
    const box = answer.current?.getBoundingClientRect();
    const hidden = box ? box.top + 210 - innerHeight : 0;
    if (hidden > 0) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollBy({ top: hidden, behavior: calm ? "auto" : "smooth" });
    }
  };

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.ask}>
        <h1 id="hero-title">
          Where <br className={s.wide} />
          does <br className={s.phoneOnly} />
          it <br className={s.wide} />
          hurt?
        </h1>
        <p>
          Physiotherapy in Wexcombe. A first visit takes {VISITS.first.minutes} minutes and costs £
          {VISITS.first.price}. You do not need a referral.
        </p>
      </div>

      <Body place={place} onPick={choose} />

      <fieldset className={s.places}>
        <legend className={s.hidden}>Pick the sore place</legend>
        {PLACES.map((p) => (
          <label key={p.id}>
            <input
              type="radio"
              name="place"
              value={p.id}
              checked={place === p.id}
              onChange={() => choose(p.id)}
            />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.answer} ref={answer} aria-live="polite">
        <div className={s.answerIn} key={place}>
          <h2>{name}</h2>
          <h3>Usual causes</h3>
          <ul>
            {causes.map((cause) => (
              <li key={cause}>{cause}</li>
            ))}
          </ul>
          <p className={s.visits}>
            <b>
              {visits[0]} to {visits[1]}
            </b>
            <span>
              visits are common. Some people need fewer, some more. You get our own estimate at the
              first one.
            </span>
          </p>
          <a className={s.button} href="#book">
            Book with {who.first}
          </a>
          <p className={s.urgent}>{urgent}</p>
        </div>
      </div>
    </section>
  );
}
