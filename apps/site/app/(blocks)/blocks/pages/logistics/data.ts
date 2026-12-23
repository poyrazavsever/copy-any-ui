export const ports = [
  { name: "Gothenburg", code: "SEGOT", day: 0, at: 0, x: 278, y: 52, side: "right" },
  { name: "Rotterdam", code: "NLRTM", day: 2, at: 0.081, x: 186, y: 159, side: "right" },
  { name: "Algeciras", code: "ESALG", day: 7, at: 0.266, x: 83, y: 413, side: "below" },
  { name: "Suez", code: "EGSUZ", day: 16, at: 0.508, x: 511, y: 494, side: "right" },
  { name: "Colombo", code: "LKCMB", day: 27, at: 0.851, x: 1037, y: 782, side: "above" },
  { name: "Singapore", code: "SGSIN", day: 32, at: 1, x: 1308, y: 832, side: "above" },
] as const;

export const legs = [
  "Loaded at Skandia quay, berth 641. Doors sealed, seal number on your booking.",
  "Tops up at Maasvlakte. Nine hours alongside, then out through the Channel.",
  "Bunkers and fresh crew under the Rock. Last stop in Europe.",
  "Waits for the 04:00 convoy, then eleven hours through the canal.",
  "Half the stack comes off here. Yours stays on, below deck.",
  "Discharged at Pasir Panjang. Free storage for the first five days.",
];

export const kinds = {
  "20": { label: "20 ft", note: "33 m³, about ten pallets", rate: 1180, feet: 20 },
  "40": { label: "40 ft", note: "67 m³, about twenty pallets", rate: 1960, feet: 40 },
  cold: { label: "40 ft cold", note: "Holds from −25 to +20 °C", rate: 3480, feet: 40 },
} as const;
export type Kind = keyof typeof kinds;

export const euro = (n: number) => `€${n.toLocaleString("en-GB")}`;
export const daysBetween = (a: number, b: number) => Math.abs(ports[a].day - ports[b].day);
/** Freight for one box, priced on the days it spends on board. */
export const rateFor = (kind: Kind, a: number, b: number) =>
  Math.round((kinds[kind].rate * (0.3 + (0.7 * daysBetween(a, b)) / 32)) / 10) * 10;

const ships = ["Fairlead Astrid", "Fairlead Maren", "Fairlead Solveig"];
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
/** Ships leave Gothenburg every Tuesday; other ports follow on their own offset. */
export function sailings(from: number, to: number, date: string) {
  const start = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(start) || from === to) return [];
  const eastbound = to > from;
  const offset = eastbound ? ports[from].day : 34 + 32 - ports[from].day;
  const weekday = (2 + offset) % 7;
  const wait = (weekday - new Date(start).getUTCDay() + 7) % 7;
  return ships.map((ship, i) => {
    const leave = start + (wait + i * 7) * 864e5;
    return {
      ship,
      leave: day.format(leave),
      arrive: day.format(leave + daysBetween(from, to) * 864e5),
      days: daysBetween(from, to),
    };
  });
}

export const questions = [
  [
    "When do my papers have to be in?",
    "Shipping instructions by noon on the Friday before departure, the weighed container mass by Monday 10:00. We ring you if either is missing.",
  ],
  [
    "What if my goods are late to the quay?",
    "Move the booking to the next Tuesday once, free of charge, up to 24 hours before the gate closes. After that it is €140 a box.",
  ],
  [
    "Can I send less than a full container?",
    "Yes. We consolidate in Gothenburg and Rotterdam on Thursdays, from €62 per cubic metre, two cubic metres minimum.",
  ],
  [
    "Who do I talk to when something goes wrong?",
    "The same person who booked you. They have a direct line, and on nights and weekends the duty desk in Gothenburg picks up.",
  ],
];
