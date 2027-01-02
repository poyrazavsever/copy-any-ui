/** Energy is kept in whole tenths of a kWh (or kW), so every sum on the pages is exact. */
export const shown = (tenths: number) => (tenths / 10).toFixed(1);
export const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`;

/** Where the sun goes when the house has enough. */
export type Spare = "battery" | "both" | "grid";

/** This moment. Replace with the live reading of your inverter. */
export const NOW = { time: "17:40", made: 24, house: 9, batteryFull: 64 };

/** What the house leaves over is stored, sold, or a bit of each. */
export function flowsFor(spare: Spare) {
  const left = NOW.made - NOW.house;
  const stored = { battery: left, both: Math.ceil(left * 0.6), grid: 0 }[spare];
  return { house: NOW.house, stored, sold: left - stored };
}

/** Yesterday, hour by hour from midnight. */
export const DAY = {
  name: "Thursday",
  made: [0, 0, 0, 0, 0, 1, 3, 7, 12, 17, 22, 26, 29, 30, 29, 26, 21, 15, 9, 4, 1, 0, 0, 0],
  used: [2, 2, 2, 2, 2, 3, 19, 14, 8, 4, 3, 3, 5, 9, 4, 3, 3, 5, 9, 14, 12, 8, 5, 3],
  /** The battery at midnight, when full, what it always keeps, and the most it takes in an hour. */
  battery: { start: 23, full: 60, keeps: 5, perHour: 15 },
};

export type Hour = {
  made: number;
  used: number;
  stored: number;
  sold: number;
  fromBattery: number;
  bought: number;
};

/** Follows the battery through the day: made = used + stored + sold, or the gap is filled. */
export const HOURS: Hour[] = (() => {
  let level = DAY.battery.start;
  return DAY.made.map((made, hour) => {
    const used = DAY.used[hour] ?? 0;
    const left = Math.max(0, made - used);
    const gap = Math.max(0, used - made);
    const stored = Math.min(left, DAY.battery.perHour, DAY.battery.full - level);
    const fromBattery = Math.min(gap, level - DAY.battery.keeps);
    level += stored - fromBattery;
    return { made, used, stored, sold: left - stored, fromBattery, bought: gap - fromBattery };
  });
})();

export const total = (what: keyof Hour) => HOURS.reduce((sum, hour) => sum + hour[what], 0);

/** What happened to the difference in one hour, in words. */
export function restOf({ stored, sold, fromBattery, bought }: Hour) {
  const parts = [
    stored && `${shown(stored)} to the battery`,
    sold && `${shown(sold)} sold`,
    fromBattery && `${shown(fromBattery)} from the battery`,
    bought && `${shown(bought)} bought`,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : "Sun and house were even";
}

/** Last month, in kWh and cents. */
export const MONTH = {
  name: "May",
  bought: 64,
  sold: 143,
  used: 412,
  buyPrice: 30,
  sellPrice: 8,
  most: { name: "Water heater", used: 118 },
  /** Power the water heater now buys before sunrise and could take from the roof. */
  tip: { from: "6:00", to: "13:00", moved: 40 },
};

export const BILL = (() => {
  const { bought, sold, buyPrice, sellPrice, tip } = MONTH;
  const cost = bought * buyPrice;
  const earned = sold * sellPrice;
  // What is moved is no longer bought, but it can't be sold any more either.
  const saves = tip.moved * (buyPrice - sellPrice);
  return { cost, earned, toPay: cost - earned, saves };
})();
