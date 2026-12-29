/** Money is kept in pence so that sums stay exact. */
export function pounds(pence: number) {
  const text = (pence / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `£${text.replace(/\.00$/, "")}`;
}

export const ORDER = {
  number: 118,
  painter: "Solveig Aune",
  place: "9 Lapwing Rise, Corvedon",
  dates: "Monday 19 to Thursday 22 April",
  lines: [
    { what: "Hall and stairs, two coats", pence: 62000 },
    { what: "Woodwork, sanded and glossed", pence: 28500 },
    { what: "Front door, leaf green", pence: 17500 },
  ],
};

export const TOTAL = ORDER.lines.reduce((sum, line) => sum + line.pence, 0);

/** The text the fingerprint is made from. Change a letter here and FINGERPRINTS must be made again. */
export function orderText(total: string) {
  return [
    `Work order ${ORDER.number}`,
    ORDER.painter,
    ORDER.place,
    ORDER.dates,
    ...ORDER.lines.map((line) => `${line.what} ${pounds(line.pence)}`),
    `Total ${total}`,
  ].join("\n");
}

/** SHA-256 of orderText("£1,080") and of orderText("£1,090"). */
export const FINGERPRINTS = {
  "£1,080": "87a2e02fb2d9bbe77d9b66dcfdb96f5ab12116efaca34014e879553c066314d0",
  "£1,090": "9a75dd7c1e4ab1adea829ca844b7381fa46b133355a3b30f7eee2823363a22ac",
} as const;

export type Total = keyof typeof FINGERPRINTS;

/** The sample was opened at 07:58:00. Everything after that runs on the visitor's own clock. */
const OPENED = 7 * 3600 + 58 * 60;

export function clock(seconds: number, long = false) {
  const at = OPENED + Math.floor(seconds);
  const parts = [Math.floor(at / 3600) % 24, Math.floor(at / 60) % 60, at % 60];
  return parts
    .slice(0, long ? 3 : 2)
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function duration(seconds: number) {
  const s = Math.max(1, Math.floor(seconds));
  const minutes = Math.floor(s / 60);
  if (!minutes) return plural(s, "second");
  return s % 60 && minutes < 10
    ? `${plural(minutes, "minute")} ${plural(s % 60, "second")}`
    : plural(minutes, "minute");
}

/** Two prices, in pence. */
export const PER_DOCUMENT = 120;
export const PER_MONTH = 1500;
/** The first number of documents at which the month costs less. */
export const BREAK_EVEN = Math.floor(PER_MONTH / PER_DOCUMENT) + 1;

/** Text in [brackets] is a blank that is filled in for each job. */
export const TEMPLATES = [
  {
    trade: "Painter",
    text: "[Solveig Aune] paints [the hall, the stairs and the front door] at [9 Lapwing Rise] with [two] coats, from [19 April], for [£1,080].",
    also: [
      "Who moves the furniture",
      "Which paint, by name and number",
      "What happens if damp turns up",
    ],
  },
  {
    trade: "Electrician",
    text: "[Bao Trinh] fits [a new consumer unit] at [the bakery on Mill Bank], tests it, and hands over [the certificate] by [7 May], for [£740].",
    also: [
      "How long the power is off",
      "Which rooms need to be clear",
      "Price for faults found on the way",
    ],
  },
  {
    trade: "Gardener",
    text: "[Yusra Haddad] looks after [the front and back garden] every [second Wednesday] from [April to October], for [£65] a visit.",
    also: ["Where the cuttings go", "What a rained-off day costs", "How either side can stop"],
  },
  {
    trade: "Photographer",
    text: "[Anselm Koch] photographs [the wedding of Rui and Leonor] on [12 June] from [noon to nine], and sends [300] pictures within [six weeks], for [£1,450].",
    also: [
      "Who may publish the pictures",
      "What happens if someone is ill",
      "Deposit and final payment",
    ],
  },
  {
    trade: "Caterer",
    text: "[Paloma Reyes] cooks for [80] guests at [the boat house] on [3 July], with [12] vegetarian plates, for [£28] a head.",
    also: [
      "Last day to change the numbers",
      "Allergies, in writing",
      "Who brings plates and glasses",
    ],
  },
  {
    trade: "Tutor",
    text: "[Hamish Bain] teaches [maths] to [Noor], [one hour] every [Thursday], at [the family’s kitchen table], for [£34] a lesson.",
    also: [
      "How late is too late to cancel",
      "Lessons in the holidays",
      "A parent signs for a child",
    ],
  },
];

export const SIGNERS = [
  { id: "luuk", name: "Luuk Verbeek", role: "Owner, pays the bill" },
  { id: "adaeze", name: "Adaeze Verbeek", role: "Owner, chose the tiles" },
  { id: "gethin", name: "Gethin Rowe", role: "Kitchen fitter" },
];

/** Fourteen days from Tuesday 6 April. Index 0 is the day the order was sent. */
const WEEKDAYS = ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"];
export const DAYS = Array.from({ length: 14 }, (_, i) => ({
  index: i,
  date: 6 + i,
  weekday: WEEKDAYS[i % 7],
}));

/** Reminders leave at 9:00. One that lands on a Sunday waits until Monday. */
export function reminderDays(every: number) {
  const days = new Set<number>();
  for (let i = every; i < DAYS.length; i += every) {
    const day = DAYS[i].weekday === "Sun" ? i + 1 : i;
    if (day < DAYS.length) days.add(day);
  }
  return [...days];
}
