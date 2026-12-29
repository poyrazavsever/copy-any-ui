import { pounds, type Slip, vatOf, weekday } from "./data";
import s from "./saas-expenses.module.css";

const LINES: Record<string, [string, number][]> = {
  rail: [
    ["Out to Brackholt", 3220],
    ["Back to Orrisby", 3220],
  ],
  dinner: [
    ["Soup of the day", 750],
    ["Hake with beans", 2400],
    ["Treacle tart", 830],
    ["Sparkling water", 320],
    ["Coffee", 380],
  ],
  pens: [
    ["Marker pens, 12", 1080],
    ["Flip chart pad x 2", 2640],
    ["Sticky notes", 480],
  ],
};

function Mark({ id }: { id: string }) {
  if (id === "rail")
    return (
      <svg viewBox="0 0 64 48" className={s.mark} aria-hidden="true">
        <path d="M18 4h28a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z" />
        <path d="M18 11h28v12H18z" fill="var(--paper)" />
        <circle cx="21" cy="32" r="3" fill="var(--paper)" />
        <circle cx="43" cy="32" r="3" fill="var(--paper)" />
        <path d="M20 40h6l-5 8h-6zM38 40h6l5 8h-6z" />
      </svg>
    );
  if (id === "dinner")
    return (
      <svg viewBox="0 0 64 48" className={s.mark} aria-hidden="true">
        <path d="M2 24C12 8 32 6 46 22L62 11v26L46 26C32 42 12 40 2 24Z" />
        <circle cx="14" cy="21" r="2.6" fill="var(--paper)" />
      </svg>
    );
  return (
    <svg viewBox="0 0 64 48" className={s.mark} aria-hidden="true">
      <path d="M2 24 18 14v20zM21 14h30v20H21zM54 14h4a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-4z" />
    </svg>
  );
}

/** One till receipt. The parts marked data-fly are the ones the scan line picks up. */
export function Receipt({ slip }: { slip: Slip }) {
  return (
    <span className={s.paper}>
      <Mark id={slip.id} />
      <span className={s.shop}>
        <span data-fly="shop">{slip.shop}</span>
      </span>
      <span className={s.when}>
        <span data-fly="date">
          {weekday(slip.day)} {slip.day} October
        </span>
      </span>
      <span className={s.lines}>
        {(LINES[slip.id] ?? []).map(([text, pence]) => (
          <span key={text}>
            <span>{text}</span>
            <span>{(pence / 100).toFixed(2)}</span>
          </span>
        ))}
      </span>
      <span className={s.sum}>
        <span>Total</span>
        <b data-fly="amount">{pounds(slip.pence)}</b>
      </span>
      <span className={s.vat}>
        <span>{slip.rate ? "VAT 20% inside" : "VAT zero rated"}</span>
        <span data-fly="vat">{pounds(vatOf(slip))}</span>
      </span>
    </span>
  );
}
