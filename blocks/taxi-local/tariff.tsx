"use client";

import { CARS, miles, money, placeName, TARIFF } from "./fleet";
import { useRide } from "./ride-context";
import s from "./taxi-local.module.css";

const SAME = [
  { what: "Wheelchair car", cost: "No extra" },
  { what: "Assistance dogs", cost: "Always free" },
  { what: "Other dogs, on a blanket", cost: "Free" },
  { what: "Child seat, tell us the age", cost: "Free" },
  { what: "Paying by card", cost: "No extra" },
];

export function Tariff() {
  const { ride, bill } = useRide();
  const { day, night } = TARIFF;
  const rows = [
    { what: "To start", day: day.start, night: night.start, sum: bill.start },
    {
      what: "Each mile",
      day: day.mile,
      night: night.mile,
      sum: bill.road,
      how: `${miles(bill.tenths)} miles`,
    },
    {
      what: "Estate, 3 to 5 cases",
      day: TARIFF.estate,
      night: TARIFF.estate,
      sum: bill.kind === "estate" ? bill.extra : 0,
    },
    {
      what: "Eight-seater",
      day: TARIFF.eight,
      night: TARIFF.eight,
      sum: bill.kind === "eight" ? bill.extra : 0,
    },
    { what: "Waiting, each minute after five", day: day.wait, night: night.wait, sum: 0 },
  ];

  return (
    <section className={s.tariff} id="tariff" aria-labelledby="tariff-title">
      <h2 id="tariff-title">The tariff, all of it</h2>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col" data-on={!ride.night || undefined}>
              Day
              <span>6:00 to 22:00</span>
            </th>
            <th scope="col" data-on={ride.night || undefined}>
              Night
              <span>22:00 to 6:00</span>
            </th>
            <th scope="col">
              Your ride
              <span>{ride.night ? "At night" : "By day"}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.what}>
              <th scope="row">{r.what}</th>
              <td data-on={(r.sum > 0 && !ride.night) || undefined}>{money(r.day)}</td>
              <td data-on={(r.sum > 0 && ride.night) || undefined}>{money(r.night)}</td>
              <td>
                {r.sum > 0 ? money(r.sum) : <span className={s.none}>0</span>}
                {r.how && <small>{r.how}</small>}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>
              {`${placeName(ride.from)} to ${placeName(ride.to)}, ${CARS[bill.kind].name.toLowerCase()}`}
            </th>
            <td>{money(bill.sum)}</td>
          </tr>
        </tfoot>
      </table>
      <dl className={s.same}>
        {SAME.map((i) => (
          <div key={i.what}>
            <dt>{i.what}</dt>
            <dd>{i.cost}</dd>
          </div>
        ))}
      </dl>
      <p>
        The night price also counts all day on bank holidays. If the road is closed and we drive
        round, you still pay what we said.
      </p>
    </section>
  );
}
