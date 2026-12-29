import s from "./car-wash.module.css";

/** Two streets, the harbour, and the lane that runs from one street to the other. */
export function StreetMap() {
  return (
    <div className={s.map}>
      <svg
        viewBox="0 0 900 640"
        role="img"
        aria-label="Map: drive in from Tannery Road on the left, through the lane, and out onto Mill Street on the right. The harbour is to the south."
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="900" height="640" className={s.land} />
        <path d="M0 560C160 520 300 590 470 556S760 500 900 540V640H0Z" className={s.sea} />
        <path
          d="M-20 130H920M210-20V480M690-20V470M-20 440L210 480C360 506 540 500 690 470L920 430M450-20V130"
          className={s.road}
        />
        <path d="M216 290H684" className={s.driveway} />
        <rect x="300" y="244" width="300" height="92" className={s.laneRoof} />
        <text x="450" y="299" textAnchor="middle" className={s.mapBrand}>
          Lather Lane
        </text>
        <path d="M244 278L262 290L244 302ZM638 278L656 290L638 302Z" className={s.arrow} />
        <text transform="translate(218 366) rotate(-90)" textAnchor="middle" className={s.street}>
          Tannery Road
        </text>
        <text transform="translate(698 366) rotate(-90)" textAnchor="middle" className={s.street}>
          Mill Street
        </text>
        <text x="450" y="138" textAnchor="middle" className={s.street}>
          Station Road
        </text>
        <text x="450" y="604" textAnchor="middle" className={s.seaName}>
          Harbour
        </text>
      </svg>
    </div>
  );
}
