"use client";

import { useRide } from "./ride-context";
import s from "./taxi-local.module.css";

/** Car 9 from the side, tailgate up, ramp down. */
function CarNine() {
  return (
    <svg viewBox="60 20 1080 372" className={s.nine} role="img" aria-labelledby="nine-title">
      <title id="nine-title">
        A tall white taxi with its tailgate open and a ramp down, and a passenger in a wheelchair
        about to roll in
      </title>
      <path d="M716 92L850 44" className={s.nineGate} />
      <path
        d="M112 330V262Q112 232 142 225L238 203L332 98Q346 82 368 82H700Q722 82 724 104L732 330Q732 340 722 340H122Q112 340 112 330Z"
        className={s.nineBody}
      />
      <path d="M112 274H730L731.500 306H112Z" className={s.nineStripe} />
      <path
        d="M268 204L348 114Q354 108 364 108H436V204ZM456 108H574V204H456ZM594 108H694Q700 108 700.500 114L704 204H594Z"
        className={s.nineGlass}
      />
      <path d="M446 108V330M584 108V330M470 232H500M608 232H638" className={s.nineSeam} />
      <rect x="470" y="60" width="62" height="22" rx="7" className={s.nineSign} />
      <path d="M112 246H140Q146 246 146 252V262H112Z" className={s.nineSign} />
      <g className={s.nineWheel}>
        <circle cx="222" cy="328" r="44" />
        <circle cx="622" cy="328" r="44" />
      </g>
      <g className={s.nineHub}>
        <circle cx="222" cy="328" r="19" />
        <circle cx="622" cy="328" r="19" />
      </g>
      <path d="M-2000 374H4000" className={s.nineGround} />
      <path d="M738 326L916 367" className={s.nineRamp} />
      <g className={s.rider}>
        <circle cx="1024" cy="162" r="25" className={s.riderHead} />
        <path d="M1034 212L1036 282H974L954 346H930" />
        <path d="M1032 226L998 250L976 246" />
        <path d="M1062 220V292" className={s.riderChair} />
        <circle cx="1036" cy="318" r="48" className={s.riderChair} />
        <circle cx="962" cy="361" r="6" className={s.riderChair} />
      </g>
    </svg>
  );
}

export function Chair() {
  const { change } = useRide();
  return (
    <section className={s.chair} id="wheelchair" aria-labelledby="chair-title">
      <h2 id="chair-title">Car 9 takes you in your own chair</h2>
      <CarNine />
      <div className={s.chairFoot}>
        <dl>
          <div>
            <dt>Extra cost</dt>
            <dd>None</dd>
          </div>
          <div>
            <dt>Ramp</dt>
            <dd>80 cm wide</dd>
          </div>
          <div>
            <dt>Headroom</dt>
            <dd>142 cm</dd>
          </div>
          <div>
            <dt>Beside you</dt>
            <dd>3 seats</dd>
          </div>
        </dl>
        <p>
          We fix the chair at four points and you wear your own belt. Not sure your chair fits? Ring
          us and we come and try it, without charge.
        </p>
        <button
          type="button"
          className={s.go}
          onClick={() => {
            change({ chair: true });
            document.getElementById("order")?.scrollIntoView();
          }}
        >
          Order car 9
        </button>
      </div>
    </section>
  );
}
