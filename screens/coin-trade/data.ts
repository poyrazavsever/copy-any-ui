export type CoinId = "lumen" | "tarn" | "oriel";
export type Side = "buy" | "sell";
export type Held = Record<CoinId, number>;
export type Order = { coin: CoinId; side: Side; units: number; cents: number };

/** Three made up coins. Prices are in cents, `day` is the change since yesterday in percent. */
export const COINS: Record<CoinId, { name: string; price: number; day: number }> = {
  lumen: { name: "Lumen", price: 8420, day: 3.4 },
  tarn: { name: "Tarn", price: 316, day: -1.2 },
  oriel: { name: "Oriel", price: 41200, day: 0.8 },
};
export const IDS: CoinId[] = ["lumen", "tarn", "oriel"];

/** What the person owns: coins in units, cash in cents. */
export const HELD: Held = { lumen: 61.5, tarn: 1250, oriel: 5.1 };
export const CASH = 125050;

/** The order the trade page opens with, and the one the done page shows when opened directly. */
export const SAMPLE = { coin: "lumen", side: "buy", share: 0.5 } as const;

export type Range = "Day" | "Week" | "Month";
/** Worth of everything at each point, in dollars above or below what it is worth now. */
export const HISTORY: Record<Range, number[]> = {
  Day: [
    -212, -236, -250, -221, -190, -204, -170, -128, -96, -110, -142, -160, -131, -84, -40, 18, 52,
    37, -12, -48, -36, -10, 14, 0,
  ],
  Week: [
    -640, -602, -655, -710, -690, -580, -470, -500, -548, -496, -380, -290, -318, -240, -130, -66,
    -120, -210, -262, -236, -170, -204, -250, -190, -96, 18, 52, 0,
  ],
  Month: [
    -1480, -1390, -1420, -1260, -1130, -1190, -1340, -1410, -1300, -1120, -980, -870, -920, -1010,
    -960, -800, -640, -560, -610, -760, -700, -520, -640, -690, -500, -380, -240, -210, -170, 0,
  ],
};

/** How long ago a point is, in words. */
export function ago(range: Range, index: number) {
  const back = HISTORY[range].length - 1 - index;
  if (back === 0) return "now";
  const say = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"} ago`;
  if (range === "Day") return say(back, "hour");
  if (range === "Month") return say(back, "day");
  return back < 4 ? say(back * 6, "hour") : say(Math.floor(back / 4), "day");
}

export const worth = (coin: CoinId, units: number) => Math.round(units * COINS[coin].price);

/** 62525 becomes $625.25 */
export const money = (cents: number) =>
  `$${(Math.abs(cents) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

/** Up to four decimals, without zeros at the end: 1250, 7.4258 */
export function amount(units: number) {
  const [whole = "0", rest] = String(Number(units.toFixed(4))).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return rest ? `${grouped}.${rest}` : grouped;
}

export function orderFor(coin: CoinId, side: Side, share: number, held: Held, cash: number): Order {
  if (side === "sell") {
    const units = held[coin] * share;
    return { coin, side, units, cents: worth(coin, units) };
  }
  const cents = Math.round(cash * share);
  return { coin, side, units: cents / COINS[coin].price, cents };
}
