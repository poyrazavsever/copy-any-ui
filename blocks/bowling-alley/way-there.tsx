import s from "./bowling-alley.module.css";
import { HOUSE, OPEN } from "./data";

export function WayThere() {
  return (
    <section className={s.way} id="way" aria-labelledby="way-title">
      <div className={s.wayText}>
        <h2 id="way-title">At the far end of Lido Road</h2>
        <address>
          {HOUSE.street}, {HOUSE.town}
          <br />
          <a href={`tel:${HOUSE.phone.replaceAll(" ", "")}`}>{HOUSE.phone}</a>
          <br />
          <a href={`mailto:${HOUSE.mail}`}>{HOUSE.mail}</a>
        </address>
        <dl className={s.open}>
          {OPEN.map((row) => (
            <div key={row.days}>
              <dt>{row.days}</dt>
              <dd>{row.hours}</dd>
            </div>
          ))}
        </dl>
        <p>
          Nine minutes on foot from the station. Forty parking spaces behind the building, four of
          them by the door for blue badges. Level floor all the way to the lanes, and a ramp to roll
          from.
        </p>
      </div>
      <svg
        className={s.map}
        viewBox="0 0 760 620"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Map: from the station go along Canal Walk, then left into Lido Road, past the lido to the end."
      >
        <path
          d="M-1200 560C-700 480 -300 560 -20 505C160 470 250 560 420 530S660 440 800 470C1100 500 1500 450 2000 480V2000H-1200Z"
          className={s.mapWater}
        />
        <g className={s.mapStreets}>
          <path d="M150 -1000V1600" />
          <path d="M-1200 300H2000" />
          <path d="M400 -1000V300" />
          <path d="M150 120H2000" />
        </g>
        <path d="M-1200 42H2000" className={s.mapRail} />
        <path d="M-1200 42H2000" className={s.mapSleepers} />
        <rect x="455" y="345" width="130" height="66" rx="10" className={s.mapPool} />
        <path d="M455 367H585M455 389H585" className={s.mapRopes} />
        <path d="M150 72V300H640" className={s.mapRoute} />
        <rect x="112" y="22" width="76" height="40" className={s.mapStation} />
        <g>
          <rect x="610" y="204" width="112" height="74" className={s.mapHouse} />
          <use href="#pinfold-pin" transform="translate(666 272) scale(4)" />
        </g>
        <g className={s.mapText}>
          <text x="204" y="80">
            Station
          </text>
          <text x="172" y="222">
            Canal Walk
          </text>
          <text x="222" y="336">
            Lido Road
          </text>
          <text x="455" y="440">
            Lido
          </text>
          <text x="610" y="190">
            Us, no. 88
          </text>
        </g>
      </svg>
    </section>
  );
}
