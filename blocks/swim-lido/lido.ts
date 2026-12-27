/* Every number of the Tansy Road Lido lives here, so the sections cannot disagree. */

export const pounds = (n: number) => (Number.isInteger(n) ? `£${n}` : `£${n.toFixed(2)}`);

/* The pool */

export const LENGTH = 50;
export const WIDTH = 20;
export const DEPTH = { shallow: 0.9, deep: 2.1 };
/** The floor is one even slope, so the average depth is halfway. */
export const VOLUME = LENGTH * WIDTH * ((DEPTH.shallow + DEPTH.deep) / 2);
/** Kilowatt hours for one degree: 4,186 joules a kilogram, 1,000 kilograms a cubic metre. */
export const PER_DEGREE = Math.round((VOLUME * 1000 * 4186) / 3_600_000);

/* Lanes now. A weekday in June, people in each lane at the full hour. */

export type LaneId = "slow" | "medium" | "fast";
export type Lane = { id: LaneId; name: string; holds: number; seconds: number; note: string };

export const lanes: Lane[] = [
  { id: "slow", name: "Slow", holds: 8, seconds: 90, note: "Breaststroke and a chat" },
  { id: "medium", name: "Medium", holds: 8, seconds: 65, note: "Steady, with a rest at the wall" },
  { id: "fast", name: "Fast", holds: 6, seconds: 45, note: "Heads down, tumble turns" },
];

export const FIRST_HOUR = 7;
const crowd: [number, number, number][] = [
  [2, 5, 6],
  [3, 7, 5],
  [5, 6, 3],
  [6, 4, 2],
  [7, 4, 1],
  [6, 7, 5],
  [7, 8, 5],
  [5, 5, 2],
  [6, 3, 1],
  [8, 5, 2],
  [7, 7, 5],
  [5, 8, 6],
  [3, 5, 4],
];
export const LAST_HOUR = FIRST_HOUR + crowd.length - 1;
export const clock = (hour: number) => `${hour}:00`;
export const swimming = (hour: number, lane: number) => crowd[hour - FIRST_HOUR][lane];

/* The season: Saturday 1 May to Sunday 19 September 2027. */

const air = [
  13, 14.5, 14, 16.5, 18, 17, 19.5, 21, 20, 22, 24, 23, 24.5, 23, 21.5, 23.5, 22, 20.5, 19, 18.5,
  17,
];
export type Week = { name: string; month: string; air: number; water: number };

const months = ["May", "June", "July", "August", "September"];
const days = [31, 30, 31, 31, 30];

/** Each week the water goes 45 percent of the way towards the air and the sun on the tiles. */
export const weeks: Week[] = (() => {
  let water = 11.6;
  let [day, month] = [1, 0];
  return air.map((warm) => {
    water = Math.round((water + (warm + 0.8 - water) * 0.45) * 10) / 10;
    const week = { name: `${day} ${months[month]}`, month: months[month], air: warm, water };
    day += 7;
    if (day > days[month]) {
      day -= days[month];
      month += 1;
    }
    return week;
  });
})();

/* Tickets */

export const tickets = [
  { id: "adult", name: "Adult", note: "16 and over", price: 6 },
  { id: "less", name: "Student or over 65", note: "Bring something that says so", price: 4 },
  { id: "child", name: "Under 16", note: "Under 5 swim free", price: 3 },
] as const;
export type TicketId = (typeof tickets)[number]["id"];

export const SEASON_WEEKS = 20;
export const cards = [
  { id: "adult", name: "Adult", ticket: 6, price: 132 },
  { id: "less", name: "Student or over 65", ticket: 4, price: 88 },
] as const;

/** What a season of swimming costs with tickets and with the card. */
export function season(perWeek: number, card: { ticket: number; price: number }) {
  const swims = perWeek * SEASON_WEEKS;
  const even = Math.ceil(card.price / card.ticket);
  const singles = swims * card.ticket;
  return {
    swims,
    even,
    singles,
    saves: singles - card.price,
    /** The week in which the card has paid for itself. */
    paidIn: Math.ceil(even / perWeek),
  };
}

/* Lessons: six of them each, half an hour. */

export const lessons = [
  {
    id: "float",
    name: "Lie on your back",
    who: "Children from 4",
    reach: 5,
    price: 54,
    starts: [
      { when: "Saturday 5 June, 9:00", left: 3 },
      { when: "Saturday 24 July, 9:00", left: 6 },
    ],
  },
  {
    id: "bottom",
    name: "Let go of the wall",
    who: "Adults who never learned",
    reach: 15,
    price: 72,
    starts: [
      { when: "Tuesday 8 June, 19:00", left: 2 },
      { when: "Tuesday 27 July, 19:00", left: 5 },
    ],
  },
  {
    id: "length",
    name: "Half a length",
    who: "Children who can float",
    reach: 25,
    price: 54,
    starts: [
      { when: "Saturday 5 June, 9:45", left: 0 },
      { when: "Saturday 24 July, 9:45", left: 4 },
    ],
  },
  {
    id: "crawl",
    name: "Crawl without gasping",
    who: "Anyone who swims breaststroke",
    reach: 50,
    price: 72,
    starts: [
      { when: "Thursday 10 June, 19:00", left: 4 },
      { when: "Thursday 29 July, 19:00", left: 1 },
    ],
  },
];

/* Winter */

export const SESSION = 75;
export const ROUND = [
  { id: "hot", name: "In the heat", minutes: 10 },
  { id: "cold", name: "In the pool", minutes: 2 },
  { id: "rest", name: "Under a blanket", minutes: 8 },
] as const;
export const roundMinutes = ROUND.reduce((n, r) => n + r.minutes, 0);
export const SAUNA_PRICE = 14;

/* Hours */

export const hours = [
  { days: "Monday to Friday", time: "6:30 to 20:00" },
  { days: "Saturday and Sunday", time: "8:00 to 19:00" },
  { days: "Sauna, November to March", time: "Friday to Sunday, 16:00 to 21:00" },
];
