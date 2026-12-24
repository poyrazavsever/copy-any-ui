export type RoomId = "living" | "kitchen" | "bath" | "bedroom";
export type Range = "day" | "week" | "month";
export type Mode = "Heat" | "Eco" | "Off";

export const LOW = 14;
export const HIGH = 26;
export const HALVES = (HIGH - LOW) * 2;

export const rooms: { id: RoomId; name: string; now: number; set: number }[] = [
  { id: "living", name: "Living room", now: 19.5, set: 21.5 },
  { id: "kitchen", name: "Kitchen", now: 20, set: 19.5 },
  { id: "bath", name: "Bathroom", now: 21, set: 23 },
  { id: "bedroom", name: "Bedroom", now: 18, set: 17.5 },
];

export type Alert = {
  id: string;
  room: RoomId;
  title: string;
  text: string;
  more: string;
  set?: number;
};

export const alerts: Alert[] = [
  {
    id: "window",
    room: "living",
    title: "Window left open",
    text: "The one by the piano, since 16:20.",
    more: "The radiator under it waits until the window is shut.",
  },
  {
    id: "save",
    room: "living",
    title: "One degree less",
    text: "Would save about 3.5 kWh a week.",
    more: "You are mostly out before six, and the room holds its heat well.",
    set: 20.5,
  },
  {
    id: "filter",
    room: "kitchen",
    title: "Clean the hood filter",
    text: "The fan draws a third more than in May.",
    more: "Ten minutes in hot water and soap. Dry it before it goes back.",
  },
  {
    id: "drip",
    room: "bath",
    title: "Something is dripping",
    text: "Half a litre an hour, all night.",
    more: "It stops when the basin tap is turned hard. Probably the washer.",
  },
  {
    id: "damp",
    room: "bath",
    title: "Still damp at noon",
    text: "Humidity stayed over 70% for four hours.",
    more: "Leave the door open after the last shower, or let the fan run on.",
  },
  {
    id: "battery",
    room: "bedroom",
    title: "Sensor battery low",
    text: "Two or three weeks left.",
    more: "It takes one CR2032. The cover slides off to the left.",
  },
];

const labels: Record<Range, string[]> = {
  day: ["00", "02", "04", "06", "08", "10", "12", "14", "16", "18", "20", "22"],
  week: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  month: Array.from({ length: 30 }, (_, i) => String(i + 1)),
};

/** Kilowatt hours for a room at 20 degrees, before solar is taken off. */
const power: Record<RoomId, { day: number[]; week: number[]; before: Record<Range, number> }> = {
  living: {
    day: [0.3, 0.2, 0.3, 1.1, 1.2, 0.6, 0.5, 0.5, 0.8, 1.6, 1.9, 1.1],
    week: [10.1, 8.7, 11.4, 9.6, 8.2, 13.1, 12.4],
    before: { day: 10.4, week: 76, month: 344 },
  },
  kitchen: {
    day: [0.4, 0.4, 0.4, 1.3, 0.9, 0.5, 1.6, 0.6, 0.5, 2.7, 1.1, 0.6],
    week: [10.6, 11.2, 9.4, 11, 12.3, 15.2, 14.1],
    before: { day: 11.6, week: 86, month: 352 },
  },
  bath: {
    day: [0.1, 0.1, 0.2, 1.9, 1.4, 0.3, 0.2, 0.2, 0.3, 0.7, 1.2, 0.8],
    week: [7.1, 6.8, 7.4, 7.2, 6.9, 8.6, 9.2],
    before: { day: 8.1, week: 64, month: 259 },
  },
  bedroom: {
    day: [0.4, 0.3, 0.3, 0.6, 0.3, 0.1, 0.1, 0.1, 0.1, 0.2, 0.6, 0.7],
    week: [3.7, 3.5, 3.9, 3.6, 3.8, 4.4, 4.1],
    before: { day: 3.5, week: 22, month: 104 },
  },
};

const sun = {
  day: [0, 0, 0, 0, 0.18, 0.46, 0.62, 0.58, 0.24, 0, 0, 0],
  week: [0.22, 0.31, 0.12, 0.26, 0.34, 0.19, 0.28],
};

const tenth = (n: number) => Math.round(n * 10) / 10;

export type Bar = { label: string; total: number; solar: number };

export function energy(room: RoomId, range: Range, set: number, mode: Mode) {
  const p = power[room];
  // Six tenths of a room's power is heat, and every degree changes that part by eight percent.
  const heat = mode === "Off" ? 0.1 : (1 + (set - 20) * 0.08) * (mode === "Eco" ? 0.8 : 1);
  const raw =
    range === "month"
      ? labels.month.map((_, i) => p.week[i % 7] * (0.94 + 0.13 * Math.sin(i * 1.7)))
      : p[range];
  const bars: Bar[] = raw.map((v, i) => {
    const total = tenth(v * (0.4 + 0.6 * heat));
    const share = range === "day" ? sun.day[i] : sun.week[i % 7] * (0.9 + 0.2 * Math.sin(i * 2.3));
    return { label: labels[range][i], total, solar: tenth(total * share) };
  });
  const total = tenth(bars.reduce((a, b) => a + b.total, 0));
  const solar = bars.reduce((a, b) => a + b.solar, 0);
  return {
    bars,
    total,
    solar: Math.round((solar / total) * 100),
    change: Math.round((total / p.before[range] - 1) * 100),
  };
}

const taps: Record<RoomId, { name: string; litres: number }[]> = {
  living: [
    { name: "Humidifier", litres: 9 },
    { name: "Plants", litres: 4 },
  ],
  kitchen: [
    { name: "Tap", litres: 38 },
    { name: "Dishwasher", litres: 11 },
    { name: "Ice maker", litres: 3 },
  ],
  bath: [
    { name: "Shower", litres: 124 },
    { name: "Toilet", litres: 46 },
    { name: "Washing", litres: 52 },
    { name: "Basin", litres: 21 },
  ],
  bedroom: [
    { name: "Washbasin", litres: 14 },
    { name: "Humidifier", litres: 6 },
  ],
};

const drift: Record<Range, number> = { day: -4, week: 3, month: -7 };

export function water(room: RoomId, range: Range) {
  const days = { day: 1, week: 7, month: 30 }[range];
  const uses = taps[room].map((t, i) => ({
    name: t.name,
    litres: Math.round(t.litres * days * (days === 1 ? 1 : 0.93 + 0.05 * i)),
  }));
  return { uses, total: uses.reduce((a, b) => a + b.litres, 0), change: drift[range] };
}

/** A round axis: the smallest friendly step that needs four lines or fewer above zero. */
export function axis(max: number) {
  const base = 10 ** Math.floor(Math.log10(max / 4));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * base).find((v) => v * 4 >= max) ?? max;
  return [0, 1, 2, 3, 4].map((i) => Math.round(i * step * 100) / 100);
}

export const degrees = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}°`;
