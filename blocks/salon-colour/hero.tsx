"use client";

import { Hair } from "./hair";
import { FROM, fromShade, hours, planMinutes, planPrice, TO, toShade, UPKEEP } from "./plan";
import s from "./salon-colour.module.css";
import { useColour } from "./state";
import { Swatches } from "./swatches";

function Answer() {
  const { from, to, plan, setTo } = useColour();
  if (!plan.possible) {
    return (
      <>
        <p className={s.notYet}>Not yet</p>
        <p>
          Dyed black to {toShade(to).name} asks more of your hair than it can give. We would rather
          say so now than after three visits.
        </p>
        <p>Copper is within reach, and a good place to stop and look again.</p>
        <button type="button" className={s.solid} onClick={() => setTo("copper")}>
          Show me copper
        </button>
      </>
    );
  }
  const visits = plan.visits.length;
  return (
    <>
      <p className={s.count} key={`${from}-${to}`}>
        <b>{visits}</b>{" "}
        <span>{visits === 1 ? "appointment" : "appointments, six weeks apart"}</span>
      </p>
      <p>{plan.note}</p>
      <dl>
        <div>
          <dt>In the chair</dt>
          <dd>{hours(planMinutes(plan))}</dd>
        </div>
        <div>
          <dt>Price in all</dt>
          <dd>from £{planPrice(plan, 0)}</dd>
        </div>
        <div>
          <dt>Care after</dt>
          <dd>{UPKEEP[to].care}</dd>
        </div>
      </dl>
      <a className={s.solid} href="#book">
        Book a free consultation
      </a>
    </>
  );
}

export function Hero() {
  const { from, to, setFrom, setTo } = useColour();
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        <span>From {fromShade(from).name}</span> <span>to {toShade(to).name}</span>
      </h1>
      <Hair />
      <div className={s.pick}>
        <Swatches
          legend="Your hair today"
          name="hero-from"
          options={FROM}
          value={from}
          onPick={setFrom}
        />
        <Swatches
          legend="The hair you want"
          name="hero-to"
          options={TO}
          value={to}
          onPick={setTo}
        />
      </div>
      <div className={s.answer} role="status">
        <Answer />
      </div>
    </section>
  );
}
