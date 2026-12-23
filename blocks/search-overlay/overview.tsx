import s from "./search-overlay.module.css";

const growers = [
  { name: "Hollin Bank", place: "Ledbury", state: "Delivering", date: "4 Oct", share: 82 },
  { name: "Pell Orchard", place: "Much Marcle", state: "Delivering", date: "2 Oct", share: 64 },
  { name: "Withy Farm", place: "Bosbury", state: "Picking", date: "29 Sep", share: 37 },
];
const months = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const curve =
  "M0 168C50 146 80 116 140 116S220 160 290 160S390 72 460 72S550 108 620 108S730 34 800 34S920 66 1000 48";

/** The quiet page under the palette. */
export function Overview() {
  return (
    <>
      <h3 className={s.label}>Juice pressed</h3>
      <div className={s.chart}>
        <svg
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          role="img"
          aria-label="Litres pressed per week, rising from June to November"
        >
          {[20, 65, 110, 155, 200].map((y) => (
            <path key={y} d={`M0 ${y}H1000`} className={s.rule} />
          ))}
          <path d={`${curve}V200H0Z`} className={s.area} />
          <path d={curve} className={s.curve} />
        </svg>
        <p aria-hidden="true">
          {months.map((month) => (
            <span key={month}>{month}</span>
          ))}
        </p>
      </div>
      <h3 className={s.label}>Growers</h3>
      <ul className={s.growers}>
        {growers.map(({ name, place, state, date, share }) => (
          <li key={name}>
            <span>
              <strong>{name}</strong>
              {place}
            </span>
            <span className={s.state}>{state}</span>
            <span className={s.date}>{date}</span>
            <span className={s.share}>
              <i style={{ transform: `scaleX(${share / 100})` }} />
            </span>
            <span className={s.percent}>{share}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}
