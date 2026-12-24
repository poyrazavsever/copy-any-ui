export type Term = {
  id: string;
  name: string;
  months: number;
  off: number;
  billed: (sum: string) => string;
};
export type Plan = { id: string; name: string; note: string; monthly: number; points: string[] };

export const TERMS: Term[] = [
  { id: "month", name: "Month", months: 1, off: 0, billed: (sum) => `${sum} billed each month` },
  {
    id: "quarter",
    name: "Quarter",
    months: 3,
    off: 0.1,
    billed: (sum) => `${sum} billed every three months`,
  },
  { id: "year", name: "Year", months: 12, off: 0.2, billed: (sum) => `${sum} billed once a year` },
];

export const PLANS: Plan[] = [
  {
    id: "shorts",
    name: "Shorts",
    note: "For reels, teasers and anything under ninety seconds.",
    monthly: 900,
    points: [
      "Four short films a month",
      "Two rounds of changes",
      "Music licence included",
      "First cut in three days",
    ],
  },
  {
    id: "weekly",
    name: "Weekly",
    note: "For channels that publish on the same day every week.",
    monthly: 1900,
    points: [
      "One long film a week",
      "Two shorts cut from each",
      "Four rounds of changes",
      "The same editor every time",
    ],
  },
  {
    id: "nonstop",
    name: "Nonstop",
    note: "For teams with more footage than evenings.",
    monthly: 3400,
    points: [
      "As many films as you send",
      "As many changes as it takes",
      "Motion graphics included",
      "Two editors who know you",
    ],
  },
];

export const EXTRAS = [
  { id: "colour", name: "Colour grade", price: 240 },
  { id: "sound", name: "Sound mix", price: 180 },
  { id: "subtitles", name: "Subtitles", price: 120 },
];

export const GROUPS: { name: string; rows: [string, ...(string | boolean)[]][] }[] = [
  {
    name: "Editing",
    rows: [
      ["Films a month", "4 short", "4 long, 8 short", "No limit"],
      ["Longest film", "90 seconds", "25 minutes", "90 minutes"],
      ["First cut", "3 days", "2 days", "2 days"],
      ["Rounds of changes", "2", "4", "No limit"],
    ],
  },
  {
    name: "Included",
    rows: [
      ["Music licence", true, true, true],
      ["Titles and credits", false, true, true],
      ["Project files", false, true, true],
      ["Motion graphics", false, false, true],
    ],
  },
  {
    name: "Working together",
    rows: [
      ["Your editor", "Whoever is free", "Always the same", "Two, always the same"],
      ["We talk by", "Email", "Email and a weekly call", "Chat, any weekday"],
      ["People who can review", "2", "5", "No limit"],
      ["Footage kept for", "30 days", "6 months", "2 years"],
    ],
  },
];

export const QUESTIONS = [
  {
    q: "How do I send footage?",
    a: "Drop the files into a shared folder, straight from the camera if you like. We sort, sync and name everything before the first cut.",
  },
  {
    q: "Can I pause?",
    a: "Yes, on every plan. Tell us before the first of the month and the unused time waits for you. Pauses can last up to three months.",
  },
  {
    q: "What if I stop a yearly plan early?",
    a: "You pay the monthly price for the months you used and we send back the rest. No fee on top.",
  },
  {
    q: "Who owns the finished films?",
    a: "You do, from the day we deliver them. On Weekly and Nonstop you also get the project files.",
  },
];

export const priceOf = (plan: Plan, term: Term) => Math.round(plan.monthly * (1 - term.off));
export const savedOn = (plan: Plan, term: Term) =>
  (plan.monthly - priceOf(plan, term)) * term.months;
export const money = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+$)/g, ",")}`;
