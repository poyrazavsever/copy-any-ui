"use client";

import { ArrowDown } from "lucide-react";
import s from "./apartment-building.module.css";
import { floorNames, pounds, sizeOf, statusWords } from "./flats";
import { Front } from "./front";
import { useFlat, useHour } from "./home";
import { HourSlider } from "./hour-slider";
import { nightAt, smooth, sunAt } from "./sun";

function Sky() {
  const { shown } = useHour();
  const sun = sunAt(shown);
  const warm = smooth(sun.altitude, 16, 2) * smooth(sun.altitude, -8, -1);
  return (
    <div className={s.sky} aria-hidden="true">
      <i className={s.skyWarm} style={{ opacity: warm }} />
      <i className={s.skyNight} style={{ opacity: nightAt(sun) }} />
    </div>
  );
}

export function Hero() {
  const { flat } = useFlat();
  return (
    <section className={s.hero} id="top" aria-labelledby="hero-title">
      <Sky />
      <div className={s.heroText}>
        <h1 id="hero-title">Seven flats still have the light on</h1>
        <p>
          Linnet House is a new brick building on Mulberry Row, Otterbridge: fourteen flats above a
          bakery. Pick a lit window, then move the hour.
        </p>
        <a className={s.picked} href="#flats">
          <span aria-live="polite">
            <b>
              Flat {flat.id},{" "}
              {flat.status === "free" ? pounds(flat.price) : statusWords[flat.status].toLowerCase()}
            </b>
            {floorNames[flat.floor]} floor, {flat.kind.name.toLowerCase()}, {sizeOf(flat.kind)} m²
          </span>
          <span className={s.pickedGo}>
            See the plan
            <ArrowDown aria-hidden />
          </span>
        </a>
      </div>
      <Front />
      <div className={s.street}>
        <HourSlider label="Hour of a clear day in May" />
      </div>
    </section>
  );
}
