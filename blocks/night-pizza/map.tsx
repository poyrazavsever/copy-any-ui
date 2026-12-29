import s from "./night-pizza.module.css";

/** The corner at night. The middle 460 units always stay in view, also on a phone. */
export function CornerMap() {
  return (
    <svg
      className={s.map}
      viewBox="0 0 1440 600"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Map: Ottavo stands on the corner of Fennel Street and Bobbin Lane, with the night bus stop across the lane and the taxi rank one block down Fennel Street"
    >
      <rect width="1440" height="600" className={s.mapStreet} />
      <g className={s.mapBlock}>
        <path d="M-10 -10H270V230H-10ZM318 -10H652V230H318ZM748 -10H1080V230H748ZM1128 -10H1450V230H1128Z" />
        <path d="M-10 326H270V610H-10ZM318 326H652V610H318ZM748 500H1080V610H748ZM748 326H1080V452H748ZM1128 326H1450V610H1128Z" />
      </g>
      <path d="M1128 -10H1450V230H1128Z" className={s.mapPark} />
      <path d="M560 326H652V430H560Z" className={s.mapShop} />
      <g transform="translate(606 408) scale(.13)">
        <use href="#np-slice-margherita" />
      </g>
      <g className={s.mapStreetName}>
        <text x="796" y="287">
          Fennel Street
        </text>
        <text x="266" y="287">
          Fennel Street
        </text>
        <text transform="translate(708 214) rotate(-90)">Bobbin Lane</text>
      </g>
      <g className={s.mapPlace}>
        <text x="560" y="462">
          Ottavo
        </text>
        <text x="560" y="490">
          No. 8
        </text>
        <circle cx="776" cy="356" r="10" />
        <text x="796" y="364">
          Night bus
        </text>
        <circle cx="776" cy="200" r="10" />
        <text x="796" y="208">
          Taxi rank
        </text>
        <text x="1160" y="180">
          Weavers
        </text>
        <text x="1160" y="208">
          Green
        </text>
      </g>
    </svg>
  );
}
