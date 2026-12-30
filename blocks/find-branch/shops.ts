/** Everything the finder knows. Map positions are units on a 1200 by 1000 plan. */
export const PLAN = { width: 1200, height: 1000, unitsPerMile: 240 };
export const TIME_ZONE = "Europe/London";

export type Point = { x: number; y: number };
/** Opening and closing time in minutes after midnight, or null for a closed day. */
type Day = [opens: number, closes: number] | null;
export type Service = "keys" | "paint" | "knives" | "gas" | "hire" | "parcels";
export type Line = 1 | 2 | 3;

export type Shop = Point & {
  id: string;
  name: string;
  address: string;
  phone: string;
  side: "left" | "right" | "below";
  week: Day[];
  lines: Line[];
  stop: string;
  parking: number;
  stepFree: boolean;
  door: string;
  services: Service[];
};

export const services: Record<Service, string> = {
  keys: "Key cutting",
  paint: "Paint mixing",
  knives: "Knife sharpening",
  gas: "Gas bottles",
  hire: "Tool hire",
  parcels: "Parcel pick-up",
};

const h = (hour: number, minute = 0) => hour * 60 + minute;
const week = (weekdays: Day, saturday: Day, sunday: Day): Day[] => [
  weekdays,
  weekdays,
  weekdays,
  weekdays,
  weekdays,
  saturday,
  sunday,
];

export const shops: Shop[] = [
  {
    id: "osier-street",
    name: "Osier Street",
    address: "41 Osier Street",
    phone: "01632 960702",
    x: 425,
    y: 430,
    side: "left",
    week: week([h(8), h(18)], [h(8), h(17)], null),
    lines: [1, 3],
    stop: "Osier Street, 1 min walk",
    parking: 0,
    stepFree: false,
    door: "Two steps, ramp if you ring",
    services: ["keys", "paint", "knives"],
  },
  {
    id: "station-hall",
    name: "Station Hall",
    address: "Unit 6, Station Hall",
    phone: "01632 960715",
    x: 700,
    y: 455,
    side: "right",
    week: week([h(6, 30), h(23)], [h(6, 30), h(23)], [h(8), h(22)]),
    lines: [1, 2],
    stop: "Central Station, 2 min walk",
    parking: 0,
    stepFree: true,
    door: "Step free, lift inside",
    services: ["keys", "parcels"],
  },
  {
    id: "fellgate",
    name: "Fellgate",
    address: "210 Fellgate",
    phone: "01632 960728",
    x: 262,
    y: 292,
    side: "right",
    week: week([h(7), h(17, 30)], [h(8), h(13)], null),
    lines: [1],
    stop: "Fellgate Depot, 4 min walk",
    parking: 12,
    stepFree: true,
    door: "Step free from the yard",
    services: ["paint", "gas", "hire"],
  },
  {
    id: "brickfields",
    name: "Brickfields",
    address: "3 Brickfields Way",
    phone: "01632 960754",
    x: 915,
    y: 285,
    side: "below",
    week: week([h(7), h(19)], [h(7), h(18)], [h(10), h(16)]),
    lines: [3],
    stop: "Brickfields, 3 min walk",
    parking: 30,
    stepFree: true,
    door: "Step free, wide doors",
    services: ["keys", "paint", "gas", "hire", "parcels"],
  },
  {
    id: "malt-lane",
    name: "Malt Lane",
    address: "18 Malt Lane",
    phone: "01632 960769",
    x: 330,
    y: 690,
    side: "right",
    week: [null, ...week([h(9), h(17, 30)], [h(9), h(17)], null).slice(1)],
    lines: [3],
    stop: "Malt Lane, 1 min walk",
    parking: 0,
    stepFree: false,
    door: "One step at the door",
    services: ["keys", "knives"],
  },
  {
    id: "south-basin",
    name: "South Basin",
    address: "7 Basin Road",
    phone: "01632 960776",
    x: 790,
    y: 745,
    side: "left",
    week: week([h(8), h(20)], [h(8), h(18)], [h(10), h(16)]),
    lines: [2],
    stop: "South Basin, 2 min walk",
    parking: 8,
    stepFree: true,
    door: "Step free",
    services: ["keys", "paint", "gas", "parcels"],
  },
];

export const districts: (Point & { id: string; name: string })[] = [
  { id: "minster", name: "Minster", x: 600, y: 350 },
  { id: "low-quay", name: "Low Quay", x: 455, y: 545 },
  { id: "northmoor", name: "Northmoor", x: 745, y: 215 },
  { id: "fell-end", name: "Fell End", x: 170, y: 440 },
  { id: "kiln-hill", name: "Kiln Hill", x: 1010, y: 420 },
  { id: "eastfield", name: "Eastfield", x: 890, y: 530 },
  { id: "southbank", name: "Southbank", x: 545, y: 755 },
];

export const milesBetween = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y) / PLAN.unitsPerMile;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY = 1440;

export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

/** Minutes since Monday 0:00 on the shops' own clock, wherever the visitor is. */
export function weekMinute(at: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return DAYS.indexOf(get("weekday")) * DAY + Number(get("hour")) * 60 + Number(get("minute"));
}

export function opening(shop: Shop, now: number) {
  const today = Math.floor(now / DAY);
  const minute = now % DAY;
  const hours = shop.week[today];
  if (hours && minute >= hours[0] && minute < hours[1])
    return { open: true, text: `Open until ${clock(hours[1])}` };
  if (hours && minute < hours[0]) return { open: false, text: `Opens at ${clock(hours[0])}` };
  for (let ahead = 1; ahead <= 7; ahead++) {
    const day = (today + ahead) % 7;
    const next = shop.week[day];
    if (next) {
      const when = ahead === 1 ? "tomorrow" : DAYS[day];
      return { open: false, text: `Opens ${clock(next[0])} ${when}` };
    }
  }
  return { open: false, text: "Closed" };
}

/** Days with the same hours become one row: Monday to Friday, Saturday, Sunday. */
export function hourRows(shop: Shop, now: number) {
  const today = Math.floor(now / DAY);
  const rows: { from: number; to: number; text: string }[] = [];
  shop.week.forEach((day, i) => {
    const text = day ? `${clock(day[0])} to ${clock(day[1])}` : "Closed";
    const last = rows.at(-1);
    if (last?.text === text) last.to = i;
    else rows.push({ from: i, to: i, text });
  });
  return rows.map(({ from, to, text }) => ({
    days:
      from === to
        ? DAYS[from]
        : `${DAYS[from].slice(0, 3)} ${to - from === 1 ? "and" : "to"} ${DAYS[to].slice(0, 3)}`,
    text,
    today: today >= from && today <= to,
  }));
}

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six"];

/** The heading: how many shops fit, and how many of those are open. */
export function headline(total: number, open: number): [string, string] {
  if (total === 0) return ["No shop", "does all of that"];
  if (total === 1) return ["One shop,", open ? "and it is open" : "closed just now"];
  const first = `${COUNT[total]} shops,`;
  if (open === 0) return [first, "all closed just now"];
  if (open === total) return [first, total === 2 ? "both of them open" : "all of them open"];
  return [first, `${COUNT[open].toLowerCase()} of them open`];
}
