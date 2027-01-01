/** One evening, written down once. Change this file for your own event. */
export const EVENT = {
  title: "One long table",
  day: "Saturday 22 May",
  /** Local time, year first: 22 May 2027, 18:30 to 22:00. */
  start: "20270522T183000",
  end: "20270522T220000",
  place: "Hazel Row, Tillbrook",
  mail: "table@hazelrow.example",
};

/** What happens along the table. Sixteen chairs belong to each part. */
export const PARTS = [
  {
    time: "18:30",
    name: "Welcome",
    text: "Find your chair, put down what you brought and say hello to the left, the right and across.",
  },
  {
    time: "19:00",
    name: "Soup",
    text: "Two pots, one with leek and potato, one with tomato. Both without meat or milk. Bread travels down the table by hand.",
  },
  {
    time: "19:45",
    name: "Music",
    text: "Three neighbours with an accordion, a fiddle and a double bass. No stage and no speeches.",
  },
  {
    time: "20:45",
    name: "Something sweet",
    text: "All cakes go to the middle. Take a small piece first, so the far end gets some too.",
  },
  {
    time: "21:30",
    name: "Lanterns",
    text: "We light them when the sun is gone. At ten the table is folded, and every hand helps.",
  },
];

export const ROWS = 8;
const SIDE = PARTS.length * ROWS;

/** x is taken, a dot is free. First the left side from top to bottom, then the right one. */
const TAKEN =
  "xxx..xxxxx..x.xxxx....xxxx.xxxxx..xxx.xx" + "xx...xxxx.xxxx..xxxxx.xx....xxxxxx...xx.";

const NAMES =
  "Aoife Bram Celeste Dario Elif Farah Goran Hilde Ismael Jonas Kirsi Leandro Mei Nuno Olive Pavel Rosa Selim Thea Ulla Vito Wanda Yara Zeki Agnes Bo Carmen Dilan Edda Femi Gita Hugo Ilse Jamal Kenji Lotte Milo Nils Otto Paloma Ravi Sanne Tariq Uma Viktor Winnie Yusuf Zola Anders Bea Corin Delphine".split(
    " ",
  );

export type Seat = { number: number; side: "left" | "right"; row: number; name?: string };

let guest = 0;
export const SEATS: Seat[] = [...TAKEN].map((t, i) => ({
  number: i + 1,
  side: i < SIDE ? "left" : "right",
  row: i % SIDE,
  name: t === "x" ? NAMES[guest++] : undefined,
}));

export const MOST = 4;

/** The chairs next to each other that hold the whole party and include this one. */
export const placeFor = (number: number, party: number): number[] => {
  const free = (n: number) => {
    const seat = SEATS[n - 1];
    return !!seat && !seat.name && seat.side === SEATS[number - 1].side;
  };
  if (!free(number)) return [];
  let from = number;
  let to = number;
  while (to - from + 1 < party && free(to + 1)) to++;
  while (to - from + 1 < party && free(from - 1)) from--;
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
};

export const firstPlace = (party: number) =>
  SEATS.map((v) => placeFor(v.number, party)).find((p) => p.length === party) ?? [];

/** One thing for each party. has is what others bring already. */
export const BRING = [
  { id: "bread", name: "Bread", has: 6, need: 8 },
  { id: "salad", name: "A salad", has: 7, need: 10 },
  { id: "cheese", name: "Cheese", has: 3, need: 4 },
  { id: "cake", name: "A cake", has: 5, need: 8 },
  { id: "drinks", name: "Something to drink", has: 12, need: 12 },
];

export const HOSTS = [
  { name: "Noor Haddad", does: "Seats and names", at: "number 4" },
  { name: "Bastien Roux", does: "Soup and pots", at: "number 11" },
  { name: "Greta Lindqvist", does: "Music and lanterns", at: "number 18" },
];

const LIST = new Intl.ListFormat("en-GB");
export const seatWords = (seats: number[]) =>
  `${seats.length > 1 ? "seats" : "seat"} ${LIST.format(seats.map(String))}`;

/** A calendar file any calendar can read (RFC 5545, lines end with CR LF). */
export const calendar = (seats: number[]) => {
  const safe = (t: string) => t.replace(/([,;\\])/g, "\\$1");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hazel Row//One long table//EN",
    "BEGIN:VEVENT",
    `UID:long-table-${seats.join("-")}@hazelrow.example`,
    "DTSTAMP:20270401T090000Z",
    `DTSTART:${EVENT.start}`,
    `DTEND:${EVENT.end}`,
    `SUMMARY:${safe(EVENT.title)}`,
    `LOCATION:${safe(EVENT.place)}`,
    `DESCRIPTION:${safe(`You have ${seatWords(seats)}.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
};
