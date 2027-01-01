import { ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import s from "./dash-bank.module.css";
import { coming, dayName, type Payment, signed } from "./data";

const sum = (list: Payment[]) => list.reduce((a, p) => a + p.amount, 0);

export function Payments({
  list,
  view,
  onView,
}: {
  list: Payment[];
  view: "all" | "bills";
  onView: (view: "all" | "bills") => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const noteOf = (p: Payment) => notes[p.id] ?? p.note ?? "";

  const words = query.toLowerCase().trim();
  const fits = (p: Payment) =>
    [p.name, p.kind, p.about, noteOf(p), (Math.abs(p.amount) / 100).toFixed(2)]
      .join(" ")
      .toLowerCase()
      .includes(words);
  const found = (view === "bills" ? coming : list).filter(fits);
  const days = [...new Set(found.map((p) => p.day))];
  const out = -sum(found.filter((p) => p.amount < 0));
  const back = sum(found.filter((p) => p.amount > 0));

  return (
    <section className={s.payments} aria-label="Everyday payments">
      <header>
        <h2 className={s.hidden}>Payments</h2>
        <fieldset>
          <legend className={s.hidden}>Which payments</legend>
          <button type="button" aria-pressed={view === "all"} onClick={() => onView("all")}>
            May so far
          </button>
          <button type="button" aria-pressed={view === "bills"} onClick={() => onView("bills")}>
            Still to come
          </button>
        </fieldset>
        <label className={s.search}>
          <Search aria-hidden />
          <span className={s.hidden}>Search payments</span>
          <input
            type="search"
            placeholder="Name, kind, note or amount"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <p className={s.sums} aria-live="polite">
          {found.length} {found.length === 1 ? "payment" : "payments"}
          <span>{signed(-out)}</span>
          {back > 0 && <span>{signed(back)}</span>}
        </p>
      </header>

      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling list must be reachable with the keyboard */}
      <section className={s.scroll} tabIndex={0} aria-label="Payments by day">
        {days.map((day) => (
          <div key={day} className={s.dayGroup}>
            <h3>{dayName(day)}</h3>
            <ul>
              {found
                .filter((p) => p.day === day)
                .map((p) => (
                  <li key={p.id} data-open={open === p.id}>
                    <button
                      type="button"
                      aria-expanded={open === p.id}
                      onClick={() => setOpen(open === p.id ? null : p.id)}
                    >
                      <span className={s.what}>
                        <b>{p.name}</b>
                        <span>{noteOf(p) || p.kind}</span>
                      </span>
                      <b className={s.cost} data-in={p.amount > 0}>
                        {signed(p.amount)}
                      </b>
                      <ChevronDown aria-hidden />
                    </button>
                    {open === p.id && (
                      <div className={s.detail}>
                        <p>
                          {p.kind}
                          {p.time && `, ${p.time}`}
                          <br />
                          {p.about}
                        </p>
                        <label>
                          Note
                          <input
                            value={noteOf(p)}
                            maxLength={60}
                            placeholder="What was it for?"
                            onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })}
                          />
                        </label>
                      </div>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {found.length === 0 && (
          <p className={s.none}>
            Nothing found for “{query}”.{" "}
            <button type="button" onClick={() => setQuery("")}>
              Clear search
            </button>
          </p>
        )}
      </section>
    </section>
  );
}
