import type { CSSProperties } from "react";
import s from "./dash-loom.module.css";
import { book, type Cloth, hours, money, projects } from "./data";

/** Budget and invoices of one project, or of the whole studio. */
export function Ledger({ cloth, project }: { cloth: Cloth; project: number }) {
  const picked = project >= 0 ? [project] : projects.map((_, i) => i);
  const books = picked.map((i) => book(cloth, i));
  const sum = (key: keyof (typeof books)[number]) => books.reduce((n, b) => n + b[key], 0);
  const used = sum("used");
  const budget = sum("budget");
  const left = budget - used;
  const lines = [
    { what: "Paid", when: "up to 13 Nov", n: sum("paid") },
    { what: "Sent", when: "30 Nov", n: sum("sent") },
    { what: "Not sent yet", when: "since 30 Nov", n: sum("open") },
  ];

  return (
    <section
      className={s.ledger}
      aria-label={project >= 0 ? projects[project].name : "All projects"}
    >
      <h2>{project >= 0 ? projects[project].name : "All projects"}</h2>
      <p>
        {hours(used)} of {budget} hours used,{" "}
        <span>{left >= 0 ? `${hours(left)} left` : `${hours(-left)} over`}</span>
      </p>
      <div className={s.spool} aria-hidden="true">
        {picked.map((i, k) => (
          <i
            key={projects[i].key}
            style={
              {
                "--yarn": `var(${projects[i].yarn})`,
                "--long": Math.min(1, books[k].used / Math.max(budget, used)),
              } as CSSProperties
            }
          />
        ))}
      </div>
      <dl>
        {lines.map((l) => (
          <div key={l.what}>
            <dt>
              {l.what} <span>{l.when}</span>
            </dt>
            <dd>{money(l.n)}</dd>
          </div>
        ))}
        <div>
          <dt>All work so far</dt>
          <dd>{money(used)}</dd>
        </div>
      </dl>
    </section>
  );
}
