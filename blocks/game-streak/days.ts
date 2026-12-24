export type Mark = "done" | "frozen";
export type Log = Record<number, Mark>;

/** Days are whole numbers since 1970, always read in UTC, so the server and the browser agree. */
const DAY = 86_400_000;
export const dayOf = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY;
export const dateOf = (day: number) => new Date(day * DAY);
export const say = (day: number, options: Intl.DateTimeFormatOptions) =>
  dateOf(day).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

export const FIRST = dayOf(2026, 7, 28);
export const TODAY = dayOf(2026, 9, 15);
const FROZEN = dayOf(2026, 9, 11);

export const startLog: Log = Object.fromEntries(
  Array.from({ length: TODAY - FIRST }, (_, i) => FIRST + i).map((d) => [
    d,
    d === FROZEN ? "frozen" : "done",
  ]),
);

/** Played days in a row. A frozen day keeps the chain but adds nothing. */
export function streakOf(log: Log, today: number) {
  let n = 0;
  for (let d = log[today] ? today : today - 1; log[d]; d--) if (log[d] === "done") n++;
  return n;
}

export const milestones = [30, 50, 100, 200];

/** Size of the flame, and how far its third tongue has grown. */
export function growth(streak: number) {
  if (streak >= 200) return { size: 1.12, tongue: 1.15 };
  if (streak >= 100) return { size: 1.06, tongue: 1.08 };
  if (streak >= 50) return { size: 1, tongue: 1 };
  if (streak >= 30) return { size: 0.84, tongue: 0 };
  return { size: 0.68, tongue: 0 };
}

/** Monday first, padded with nulls to whole weeks. */
export function monthGrid(year: number, month: number) {
  const first = dayOf(year, month, 1);
  const length = dayOf(year, month + 1, 1) - first;
  const lead = (dateOf(first).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = Array.from(
    { length: Math.ceil((lead + length) / 7) * 7 },
    (_, i) => (i < lead || i >= lead + length ? null : first + i - lead),
  );
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}
