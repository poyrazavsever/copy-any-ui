import { Plus } from "lucide-react";
import s from "./big-stats.module.css";
import { averageLoan, millions, sum, whole, YEARS } from "./years";

const homes = sum((y) => y.homes);
const lent = sum((y) => y.lent);

/** The whole table behind the figures, with the chosen year marked. */
export function YearTable({ index }: { index: number }) {
  return (
    <details className={s.details}>
      <summary>
        All twelve years in one table
        <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
      </summary>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling table has to be reachable by keyboard */}
      <section className={s.scroller} tabIndex={0} aria-label="Figures for 2014 to 2025">
        <table>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Homes financed</th>
              <th scope="col">Lent for them</th>
              <th scope="col">Average loan</th>
              <th scope="col">First-time buyers</th>
              <th scope="col">Members</th>
            </tr>
          </thead>
          <tbody>
            {YEARS.map((y, i) => (
              <tr key={y.year} data-on={i === index || undefined}>
                <th scope="row">{y.year}</th>
                <td>{whole(y.homes)}</td>
                <td>£{millions(y.lent)}m</td>
                <td>£{whole(averageLoan(y.lent, y.homes))}</td>
                <td>{whole(y.firstTime)}</td>
                <td>{whole(y.members)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Together</th>
              <td>{whole(homes)}</td>
              <td>£{millions(lent)}m</td>
              <td>£{whole(averageLoan(lent, homes))}</td>
              <td>{whole(sum((y) => y.firstTime))}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </section>
      <p className={s.note}>
        Larkhope Savings Bank, calendar years. A home counts in the year its loan is paid out. The
        average loan is rounded to £100. Members are counted on 31 December.
      </p>
    </details>
  );
}
