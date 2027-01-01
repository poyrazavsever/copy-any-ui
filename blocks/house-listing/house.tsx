"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { Costs } from "./costs";
import { FLAWS, metres, PRICE, pounds, ROOMS, TOTAL, WALKS } from "./data";
import s from "./house-listing.module.css";
import { Rooms } from "./rooms";
import { Visit } from "./visit";

const bedrooms = ROOMS.filter((r) => /bedroom/i.test(r.name)).length;

export function House() {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <header className={s.top}>
        <a href="#house" className={s.brand}>
          Millrace House
        </a>
        <nav aria-label="On this page">
          <a href="#rooms">Rooms</a>
          <a href="#costs">Costs</a>
          <a href="#street">Street</a>
          <a href="#honest">Drawbacks</a>
        </nav>
        <button
          type="button"
          className={s.save}
          aria-pressed={saved}
          aria-label="Save this house"
          onClick={() => setSaved(!saved)}
        >
          <Heart size={20} aria-hidden="true" />
          <span aria-hidden="true">{saved ? "Saved" : "Save"}</span>
        </button>
        <a href="#visit" className={s.topVisit}>
          Visit
        </a>
      </header>

      <main>
        <section id="house" className={s.hero}>
          <img
            src="/blocks/house-listing/house.webp"
            alt="Long low house with lit windows at dusk, a pond and rocks in front of it"
            width={1600}
            height={933}
            fetchPriority="high"
          />
          <div className={s.title}>
            <h1>3 Millrace, Ashcombe Weir</h1>
            <p className={s.price}>{pounds(PRICE)}</p>
          </div>
          <p className={s.facts}>
            {metres(TOTAL)} m² on one floor, {bedrooms} bedrooms, a study, one bathroom and a pond.
            Built in 2011, freehold, and sold by the two people who live in it.
          </p>
        </section>

        <Rooms />
        <Costs />

        <section id="street" className={s.street}>
          <h2>On foot from the door</h2>
          <ol>
            {WALKS.map((w) => (
              <li key={w.place} style={{ "--at": w.minutes } as React.CSSProperties}>
                <b>{w.minutes} min</b>
                <span>{w.place}</span>
                <small>{w.note}</small>
              </li>
            ))}
          </ol>
        </section>

        <section id="honest" className={s.honest}>
          <h2>What is not perfect</h2>
          <dl>
            {FLAWS.map(([what, more]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{more}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Visit />
      </main>

      <footer className={s.foot}>
        <p>Nadia and Osei, 3 Millrace, Ashcombe Weir</p>
        <p>
          <a href="tel:+441632960284">01632 960284</a>
          <a href="mailto:hello@millrace.example">hello@millrace.example</a>
        </p>
      </footer>
    </>
  );
}
