"use client";

import s from "./clinic-physio.module.css";
import { costOf, HOME_VISIT, placeOf, THERAPIST_IDS, THERAPISTS, VISITS } from "./physio";
import { usePlace } from "./place-context";

/** What to put on, for the place picked in the hero. */
export function Wear() {
  const { place } = usePlace();
  const { my, wear } = placeOf(place);
  return (
    <p className={s.wear}>
      <b>For your {my}</b> {wear}
    </p>
  );
}

export function Fees() {
  const { place } = usePlace();
  const { my, visits } = placeOf(place);
  return (
    <section className={s.fees} id="fees" aria-labelledby="fees-title">
      <h2 id="fees-title">Fees</h2>
      <table>
        <caption className={s.hidden}>Fees by type of visit</caption>
        <tbody>
          {[VISITS.first, VISITS.next, HOME_VISIT].map((visit) => (
            <tr key={visit.name}>
              <th scope="row">{visit.name}</th>
              <td>{visit.minutes} min</td>
              <td>£{visit.price}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              {visits[0]} to {visits[1]} visits for your {my}
            </th>
            <td>
              £{costOf(visits[0])} to £{costOf(visits[1])}
            </td>
          </tr>
        </tfoot>
      </table>
      <div className={s.insurance}>
        <h3>Paying through insurance</h3>
        <p>
          Call your insurer before the first visit. Many ask for an approval code, and some pay only
          a part or a set number of visits.
        </p>
        <p>
          You pay us on the day, by card or cash, and get a receipt with the dates and the treatment
          on it. Whether a claim is paid is the insurer's decision.
        </p>
        <p>Moving a visit is free up to 24 hours before. After that we charge half.</p>
      </div>
    </section>
  );
}

export function Team() {
  const { place } = usePlace();
  const { therapist, my } = placeOf(place);
  return (
    <section className={s.team} id="team" aria-labelledby="team-title">
      <h2 id="team-title">One of us for your back, one for your arms, one for your legs</h2>
      <ul>
        {THERAPIST_IDS.map((id) => {
          const t = THERAPISTS[id];
          return (
            <li key={id} data-on={id === therapist || undefined}>
              <h3>{t.name}</h3>
              <p>
                <b>{t.areas}</b>
                {t.note}
              </p>
              <p>
                {t.days}
                {id === therapist && <span>For your {my}</span>}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
