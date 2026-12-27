/*
 * The one place where the day is worked out: where the sun stands over the house, what the roof
 * makes of it, and where every kilowatt goes. No randomness: the same date gives the same day.
 */

export const PLACE = { name: "Krk", lat: 45.03, lon: 14.58 };
/** Minutes in one slot, and slots in one day. */
export const SLOT = 5;
export const SLOTS = 1440 / SLOT;
const DAY = 86400000;
const NEW_YEAR = Date.UTC(2027, 0, 1);
/** Days from noon on 1 January 2000 to noon on 1 January 2027. */
const SINCE_2000 = 9862;

const rad = Math.PI / 180;
const sinLat = Math.sin(PLACE.lat * rad);
const cosLat = Math.cos(PLACE.lat * rad);
export const mod = (v: number, n: number) => ((v % n) + n) % n;

/** Whole days since 1 January 2027 for a date such as "2027-06-21". */
export const dayOf = (date: string) => Math.round((Date.parse(date) - NEW_YEAR) / DAY);
/** Summer time in 2027 runs from 28 March to 31 October. */
const summer = (day: number) => day >= dayOf("2027-03-28") && day < dayOf("2027-10-31");

/** Declination in degrees, and the minutes a clock on the wall runs ahead of the sun. */
export function season(day: number) {
  const d = SINCE_2000 + day;
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const long = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const tilt = 23.437 * rad;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(long), Math.cos(long)) / rad;
  const equation = 4 * (mod(q - ascension + 180, 360) - 180);
  return {
    decl: Math.asin(Math.sin(tilt) * Math.sin(long)) / rad,
    ahead: 60 - 4 * PLACE.lon - equation + (summer(day) ? 60 : 0),
  };
}

/** Hour angle in degrees: 0 when the sun is due south, 15 more every hour. */
export const hourAngle = (minute: number, ahead: number) => (minute - ahead - 720) / 4;

/** Unit vector to the sun: east, north, up. */
export function sunAt(decl: number, angle: number) {
  const d = decl * rad;
  const h = angle * rad;
  return {
    east: -Math.cos(d) * Math.sin(h),
    north: cosLat * Math.sin(d) - sinLat * Math.cos(d) * Math.cos(h),
    up: sinLat * Math.sin(d) + cosLat * Math.cos(d) * Math.cos(h),
  };
}
export const height = (up: number) => Math.asin(up) / rad;

/** Sunrise and sunset by the clock, in minutes. The upper edge of the sun counts, as in almanacs. */
export function daylight(day: number) {
  const { decl, ahead } = season(day);
  const d = decl * rad;
  const cos = (Math.sin(-0.833 * rad) - sinLat * Math.sin(d)) / (cosLat * Math.cos(d));
  const half = (Math.acos(cos) / rad) * 4;
  return { rise: 720 + ahead - half, set: 720 + ahead + half };
}

/** On a flat dial the edge of the shadow lies on this line, whatever the season. */
export function hourLine(angle: number) {
  const x = sinLat * Math.sin(angle * rad);
  const y = Math.cos(angle * rad);
  const r = Math.hypot(x, y);
  return { x: x / r, y: y / r };
}
/** The other way round: which hour angle belongs to a point on the dial. */
export const angleOf = (x: number, y: number) => Math.atan2(x / sinLat, y) / rad;

/* ---------- the house ---------- */

/** Six kilowatts of panels, facing south at 30 degrees, on a day without clouds. */
const PEAK = 6;
const SLOPE = 30 * rad;
export const BATTERY = 10;
const PUSH = 4;

function roof(decl: number, angle: number) {
  const s = sunAt(decl, angle);
  if (s.up <= 0) return 0;
  const alt = height(s.up);
  const air = 1 / (s.up + 0.50572 * (alt + 6.07995) ** -1.6364);
  const beam = 1.353 * 0.7 ** (air ** 0.678);
  const face = Math.max(0, s.up * Math.cos(SLOPE) - s.north * Math.sin(SLOPE));
  return PEAK * 0.86 * beam * (face + 0.1);
}

export const loads = ["home", "water", "wash", "car"] as const;
export type Load = (typeof loads)[number];
export type Plan = { wash: number | null; car: number | null };

const between = (m: number, a: number, b: number) => m >= a && m < b;
/** Kitchen, lights and everything on standby. */
const home = (m: number) =>
  0.25 +
  (between(m, 390, 480) ? 0.75 : 0) +
  (between(m, 750, 795) ? 0.9 : 0) +
  (between(m, 1110, 1185) ? 1.4 : 0) +
  (between(m, 1185, 1380) ? 0.35 : 0);

/** How long each machine runs, and what it draws a number of minutes after its start. */
export const machines = {
  wash: { lasts: 120, draw: (m: number) => (m < 35 ? 2 : m < 105 ? 0.3 : 0.6) },
  car: { lasts: 150, draw: () => 3.4 },
};
const machine = (id: "wash" | "car", start: number | null, m: number) => {
  if (start === null) return 0;
  const since = mod(m - start, 1440);
  return since < machines[id].lasts ? machines[id].draw(since) : 0;
};

/** One slot: what the roof makes, what runs, and where it comes from. All in kilowatts. */
export type Moment = {
  made: number;
  use: Record<Load, number>;
  /** Straight from the roof, out of the battery, from the grid. */
  direct: number;
  drawn: number;
  bought: number;
  charged: number;
  sold: number;
  /** Kilowatt hours in the battery at the end of the slot. */
  level: number;
};

function run(day: number, wash: number | null, car: number | null) {
  const { decl, ahead } = season(day);
  const noon = Math.round((720 + ahead) / SLOT) * SLOT;
  const base = Array.from({ length: SLOTS }, (_, i) => {
    const m = i * SLOT;
    return {
      made: roof(decl, hourAngle(m + SLOT / 2, ahead)),
      use: {
        home: home(m),
        water: between(m, noon + 90, noon + 210) ? 0.7 : 0,
        wash: machine("wash", wash, m),
        car: machine("car", car, m),
      },
    };
  });
  const hours = SLOT / 60;
  let level = BATTERY / 2;
  let slots: Moment[] = [];
  /* Runs the same day until the battery ends where it began. */
  for (let round = 0; round < 400; round++) {
    const began = level;
    slots = base.map(({ made, use }) => {
      const need = use.home + use.water + use.wash + use.car;
      const direct = Math.min(made, need);
      const charged = Math.min(made - direct, PUSH, (BATTERY - level) / hours);
      const drawn = Math.min(need - direct, PUSH, level / hours);
      level = Math.min(BATTERY, Math.max(0, level + (charged - drawn) * hours));
      return {
        made,
        use,
        direct,
        drawn,
        bought: need - direct - drawn,
        charged,
        sold: made - direct - charged,
        level,
      };
    });
    if (Math.abs(level - began) < 1e-9) break;
  }
  return slots;
}

const total = (slots: Moment[], pick: (m: Moment) => number) =>
  (slots.reduce((sum, m) => sum + pick(m), 0) * SLOT) / 60;

/** The start that buys the least, then the one that leans least on the battery, then nearest noon. */
function best(cost: (start: number) => Moment[], lasts: number, noon: number) {
  let found = 0;
  let low = Number.POSITIVE_INFINITY;
  for (let start = 0; start < 1440; start += 15) {
    const slots = cost(start);
    const price =
      total(slots, (m) => m.bought) * 100 +
      total(slots, (m) => m.drawn) +
      Math.abs(start + lasts / 2 - noon) / 10000;
    if (price < low - 1e-9) {
      low = price;
      found = start;
    }
  }
  return found;
}

export type Day = ReturnType<typeof theDay>;

export function theDay(day: number, plan: Plan) {
  const { decl, ahead } = season(day);
  const noon = 720 + ahead;
  const bestCar = best((at) => run(day, plan.wash, at), machines.car.lasts, noon);
  const car = plan.car ?? bestCar;
  const bestWash = best((at) => run(day, at, car), machines.wash.lasts, noon);
  const wash = plan.wash ?? bestWash;
  const slots = run(day, wash, car);
  const need = (m: Moment) => m.use.home + m.use.water + m.use.wash + m.use.car;
  /** What one machine takes from the grid and from the battery over its run. */
  const share = (id: Load) => ({
    bought: total(slots, (m) => (m.bought * m.use[id]) / need(m)),
    drawn: total(slots, (m) => (m.drawn * m.use[id]) / need(m)),
  });
  /* Rounded so that the printed numbers add up as well. */
  const tenths = (v: number) => Math.round(v * 10);
  const made = tenths(total(slots, (m) => m.made));
  const bought = tenths(total(slots, (m) => m.bought));
  const used = Math.min(made + bought, tenths(total(slots, need)));
  return {
    decl,
    ahead,
    slots,
    wash,
    car,
    best: { wash: bestWash, car: bestCar },
    share: { wash: share("wash"), car: share("car") },
    sums: {
      made: made / 10,
      bought: bought / 10,
      used: used / 10,
      sold: (made + bought - used) / 10,
    },
  };
}

export const clock = (minute: number) => {
  const m = mod(Math.round(minute), 1440);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
