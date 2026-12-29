"use client";

import { Check, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import s from "./saas-crm-small.module.css";

/** The view over the dashboard. Right-hand drive, so the wheel sits on the right. */
function Cab() {
  return (
    <svg
      className={s.cab}
      viewBox="0 0 1440 720"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path fill="#c3d3c8" d="M0 372l250-70 330 62 300-84 560 88v200H0z" />
      <path fill="#a9bfb1" d="M0 420l420-44 420 40 600-54v240H0z" />
      <g className={s.road}>
        <path fill="#7f988a" d="M1100 390h60l330 268H770z" />
        <path fill="#ffe100" d="M1127 402h6l5 30h-16zM1118 492h24l9 60h-42z" />
      </g>
      <path fill="#0b3a2c" d="M0 560c360-44 1080-44 1440 0v160H0z" />
      <path fill="#07291f" d="M0 610c360-40 1080-40 1440 0v110H0z" />
      <g className={s.wheel} fill="none" stroke="#04190f" strokeWidth="34">
        <circle cx="1130" cy="700" r="236" />
        <path d="M900 700h460" strokeWidth="56" />
        <circle cx="1130" cy="700" r="40" strokeWidth="76" />
      </g>
    </svg>
  );
}

export function Van() {
  const [driving, setDriving] = useState(false);
  const [here, setHere] = useState(false);

  return (
    <section className={s.van} id="van" aria-labelledby="van-title">
      <Cab />
      <div className={s.vanText}>
        <h2 id="van-title">Big enough for cold thumbs.</h2>
        <p>
          In the van you see one customer at a time. When the wheels turn, the buttons go away and
          the next address is read aloud.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={driving}
          className={s.switch}
          onClick={() => setDriving(!driving)}
        >
          <i aria-hidden="true" />
          {driving ? "The van is moving" : "The van is parked"}
        </button>
      </div>

      <section
        className={s.phone}
        aria-label="Hallpad on the phone"
        data-driving={driving || undefined}
      >
        <div className={s.screen}>
          <p className={s.stop}>Tuesday, 14:30</p>
          <h3>Ottoline Marsh</h3>
          <p className={s.where}>3 Lantern Steps</p>
          {driving ? (
            <p className={s.minutes}>
              <b>12</b> minutes away
            </p>
          ) : (
            <>
              <p className={s.job}>Water at the dormer. Bring the long ladder.</p>
              <div className={s.thumbs}>
                <a href="tel:+441632960924">
                  <Phone size={24} aria-hidden="true" /> Call
                </a>
                <button type="button" aria-pressed={here} onClick={() => setHere(!here)}>
                  {here ? (
                    <Check size={24} aria-hidden="true" />
                  ) : (
                    <MapPin size={24} aria-hidden="true" />
                  )}
                  {here ? "Here since 14:28" : "I am here"}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </section>
  );
}
