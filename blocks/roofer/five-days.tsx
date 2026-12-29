import type { ReactNode } from "react";
import { accessOf, pounds } from "./data";
import s from "./roofer.module.css";

/* One long slope seen straight on, 300 wide per day. Rows are 30 high, tiles 30 wide. */
const rows = (from: number, to: number) => {
  let d = "";
  for (let r = from; r < to; r++) {
    const y = 24 + r * 30;
    d += `M0 ${y}H300`;
    for (let x = r % 2 ? 15 : 30; x <= 300; x += 30) d += `M${x} ${y}v30`;
  }
  return d;
};

const deck = (
  <>
    <path d="M0 24H300V354H0Z" fill="#9db2c2" />
    <path
      d={Array.from({ length: 11 }, (_, i) => `M0 ${39 + i * 30}H300`).join("")}
      stroke="#e9eff4"
      strokeWidth="7"
    />
  </>
);
const tiled = (from: number) => (
  <>
    <path d={`M0 ${24 + from * 30}H300V354H0Z`} fill="#30495e" />
    <path d={rows(from, 11)} stroke="#4a657b" strokeWidth="2" fill="none" />
  </>
);
const gutter = <path d="M0 354H300V368H0Z" fill="#c3d0dc" />;

const DAYS: { day: string; job: string; text: string; art: ReactNode }[] = [
  {
    day: "Monday",
    job: "Strip",
    text: "Old tiles come down by hoist. We check every rafter and show you what we find.",
    art: (
      <>
        <path d="M0 24H300V354H0Z" fill="#0f1f2c" />
        <path
          d={[30, 90, 150, 210, 270].map((x) => `M${x} 24V354`).join("")}
          stroke="#dde6ed"
          strokeWidth="13"
        />
        <path d="M0 24H300" stroke="#dde6ed" strokeWidth="14" />
      </>
    ),
  },
  {
    day: "Tuesday",
    job: "Dry",
    text: "Membrane and battens go on. From tonight the house is rainproof again.",
    art: deck,
  },
  {
    day: "Wednesday",
    job: "Tile",
    text: "From the gutter up, every course nailed or clipped.",
    art: (
      <>
        {deck}
        {tiled(5)}
      </>
    ),
  },
  {
    day: "Thursday",
    job: "Seal",
    text: "Ridge, lead and the skylight. The places that leak first get a whole day.",
    art: (
      <>
        {tiled(0)}
        <path d="M84 126H216V276H84Z" fill="#ffffff" />
        <path d="M100 142H200V244H100Z" fill="#7fa3bf" />
        <path d="M100 142H176L100 218Z" fill="#a9c4d8" />
      </>
    ),
  },
  {
    day: "Friday",
    job: "Leave",
    text: "Gutters, hose test, magnet over the lawn for nails. You get the photos and the keys.",
    art: (
      <>
        {tiled(0)}
        <path d="M0 8H300V34H0Z" fill="#8ea3b4" />
        <path d="M60 8V34M120 8V34M180 8V34M240 8V34" stroke="#30495e" strokeWidth="2" />
        {gutter}
      </>
    ),
  },
];

export function FiveDays() {
  return (
    <section className={s.days} aria-labelledby="days-title">
      <div className={s.daysHead}>
        <h2 id="days-title">One roof, five days</h2>
        <p>
          A semi with 80 m² of roof in concrete tile costs £10,400 to £13,600, plus{" "}
          {pounds(accessOf("house").price)} for scaffolding. Heavy rain or high wind moves the days,
          never the price.
        </p>
      </div>
      <ol>
        {DAYS.map((d) => (
          <li key={d.day}>
            <svg viewBox="0 0 300 372" preserveAspectRatio="none" aria-hidden="true">
              {d.art}
            </svg>
            <div>
              <h3>{d.job}</h3>
              <p>
                <b>{d.day}.</b> {d.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
