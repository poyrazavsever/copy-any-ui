/** Prices are in cents per stem. A candle is one lot sold: five minutes on the clock. */
export type Candle = {
  at: number;
  open: number;
  high: number;
  low: number;
  close: number;
  mine?: number;
};

export type LotId = "tulip" | "ranunculus" | "anemone" | "peony";

export type Lot = {
  id: LotId;
  flower: string;
  kind: string;
  base: number;
  lo: number;
  hi: number;
  left: number;
  rounds: Candle[];
  days: Candle[];
};

const NOW = 8 * 60 + 40;
const ROUNDS = 44;
const DAYS = 14;
const tenth = (v: number) => Math.round(v * 10) / 10;

/** The same numbers on every visit. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Closing prices drift along `path` (shares of the base price), with some noise around it. */
function walk(
  seed: number,
  base: number,
  path: number[],
  count: number,
  at: (i: number) => number,
) {
  const roll = dice(seed);
  const out: Candle[] = [];
  let open = base * path[0];
  for (let i = 0; i < count; i++) {
    const t = (i / (count - 1)) * (path.length - 1);
    const k = Math.min(path.length - 2, Math.floor(t));
    const f = t - k;
    const ease = f * f * (3 - 2 * f);
    const aim = path[k] + (path[k + 1] - path[k]) * ease;
    const close = tenth(base * (aim + (roll() - 0.5) * 0.13));
    const long = roll() > 0.8 ? 0.09 : 0.03;
    out.push({
      at: at(i),
      open: tenth(open),
      high: tenth(Math.max(open, close) + base * roll() * long),
      low: tenth(Math.min(open, close) - base * roll() * 0.04),
      close,
    });
    open = close;
  }
  return out;
}

function lot(
  id: LotId,
  flower: string,
  kind: string,
  seed: number,
  [base, lo, hi, left]: number[],
  path: number[],
  bought: Record<number, number> = {},
): Lot {
  const rounds = walk(seed, base, path, ROUNDS, (i) => NOW - (ROUNDS - i) * 5);
  for (const [back, stems] of Object.entries(bought)) rounds[ROUNDS - Number(back)].mine = stems;
  const days = walk(
    seed + 9,
    base,
    [0.9, 1.08, 0.86, 1.02, (path[0] + path[path.length - 1]) / 2],
    DAYS - 1,
    (i) => 11 + i,
  );
  return { id, flower, kind, base, lo, hi, left, rounds, days };
}

export const lots: Lot[] = [
  lot(
    "tulip",
    "La Belle Époque",
    "Tulip",
    11,
    [40, 25, 60, 5200],
    [0.86, 1.1, 0.92, 0.76, 0.96, 0.86, 1.2, 1.04],
    { 14: 400 },
  ),
  lot(
    "ranunculus",
    "Hanoi",
    "Ranunculus",
    27,
    [52, 35, 80, 3600],
    [1.12, 0.94, 1.1, 0.86, 0.98, 1.06],
    { 21: 200 },
  ),
  lot("anemone", "Panda", "Anemone", 43, [44, 30, 70, 2800], [0.9, 1.02, 0.84, 1.12, 1.02, 0.88]),
  lot(
    "peony",
    "Coral Charm",
    "Peony",
    58,
    [66, 40, 100, 2000],
    [0.82, 0.9, 1.08, 0.96, 1.14, 1.08],
  ),
];

export const BUDGET = 1500;

/** What this buyer already spent before the page opened. */
export const spentBefore = lots
  .flatMap((l) => l.rounds)
  .reduce((sum, c) => sum + ((c.mine ?? 0) * c.close) / 100, 0);

export const clockTime = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const perStem = (cents: number) => `€${(Math.round(cents * 10) / 1000).toFixed(3)}`;
export const money = (euros: number) =>
  `€${euros.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const cost = (cents: number, stems: number) => (Math.round(cents * 10) / 1000) * stems;
