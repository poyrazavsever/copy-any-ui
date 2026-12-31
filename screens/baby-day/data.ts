export type Kind = "sleep" | "feed" | "nappy";
export type Side = "Left" | "Right" | "Bottle";

export type Entry = {
  id: string;
  kind: Kind;
  /** Minutes since six in the morning. A day runs from six to six, so a night stays in one piece. */
  at: number;
  /** How long it took. A sleep without it is still going on. */
  long?: number;
  side?: Side;
};

/** A feed that is going on. */
export type Feed = { side: Side; seconds: number };

export type Day = { name: string; short: string; entries: Entry[] };

export const DAY = 24 * 60;

// Sample data: replace the time and the days with your own.
export const NOW = 21 * 60 + 12; // 3:12 in the night
export const TODAY = "Thursday";

const sleeps = (...pairs: [number, number][]): Entry[] =>
  pairs.map(([at, end]) => ({ id: `s${at}`, kind: "sleep", at, long: end - at }));
const feeds = (...times: number[]): Entry[] =>
  times.map((at, i) => ({
    id: `f${at}`,
    kind: "feed",
    at,
    long: 12 + ((i * 5) % 9),
    side: i % 2 ? "Right" : "Left",
  }));
const nappies = (...times: number[]): Entry[] =>
  times.map((at) => ({ id: `n${at}`, kind: "nappy", at }));

export const ENTRIES: Entry[] = [
  ...sleeps([0, 45], [135, 220], [310, 430], [520, 570], [675, 755], [865, 1040], [1085, 1265]),
  ...feeds(55, 235, 440, 585, 770, 1052),
  ...nappies(95, 275, 480, 625, 815),
];

export const BEFORE: Day[] = [
  {
    name: "Friday",
    short: "F",
    entries: [
      ...sleeps([20, 70], [150, 200], [290, 350], [450, 500], [590, 640], [780, 900]),
      ...sleeps([950, 1050], [1110, 1220], [1280, 1400]),
      ...feeds(75, 210, 360, 510, 650, 750, 910, 1060, 1230),
    ],
  },
  {
    name: "Saturday",
    short: "S",
    entries: [
      ...sleeps([0, 60], [160, 230], [300, 390], [500, 545], [640, 700], [800, 930]),
      ...sleeps([985, 1100], [1150, 1290], [1350, 1440]),
      ...feeds(70, 240, 400, 555, 710, 940, 1110, 1300),
    ],
  },
  {
    name: "Sunday",
    short: "S",
    entries: [
      ...sleeps([0, 30], [120, 210], [310, 370], [470, 560], [660, 710], [820, 960]),
      ...sleeps([1010, 1140], [1190, 1330], [1390, 1440]),
      ...feeds(40, 220, 380, 570, 720, 970, 1150, 1340),
    ],
  },
  {
    name: "Monday",
    short: "M",
    entries: [
      ...sleeps([0, 50], [140, 240], [330, 400], [510, 580], [680, 730], [840, 1000]),
      ...sleeps([1045, 1210], [1260, 1410]),
      ...feeds(60, 250, 410, 590, 740, 1010, 1220),
    ],
  },
  {
    name: "Tuesday",
    short: "T",
    entries: [
      ...sleeps([10, 60], [150, 230], [320, 430], [530, 590], [690, 750], [850, 1020]),
      ...sleeps([1070, 1240], [1290, 1440]),
      ...feeds(70, 240, 440, 600, 760, 1030, 1250),
    ],
  },
  {
    name: "Wednesday",
    short: "W",
    entries: [
      ...sleeps([0, 40], [130, 230], [330, 440], [540, 590], [680, 750], [860, 1050]),
      ...sleeps([1095, 1290], [1335, 1440]),
      ...feeds(50, 240, 450, 600, 760, 1060, 1300),
    ],
  },
];

/** 72 becomes "1 h 12", 7 becomes "7 min". */
export function long(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}

/** Minutes since six as a time on the clock. */
export function clock(at: number) {
  const time = (at + 6 * 60) % DAY;
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
}

/** Where a sleep or feed ends; one still going on ends now. */
export const endOf = (entry: Entry, now: number) => entry.at + (entry.long ?? now - entry.at);

export function sums(entries: Entry[], now: number) {
  const of = (kind: Kind) => entries.filter((one) => one.kind === kind);
  return {
    slept: of("sleep").reduce((sum, one) => sum + endOf(one, now) - one.at, 0),
    feeds: of("feed").length,
    nappies: of("nappy").length,
  };
}

export const many = (count: number, one: string, more: string) =>
  `${count} ${count === 1 ? one : more}`;
