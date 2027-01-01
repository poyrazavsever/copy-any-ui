export type Guest = {
  id: number;
  weekend: boolean;
  /** All answers are places in the list of answers of their question. */
  back: number;
  table: number;
  words: number[];
  hour: number;
  company: number;
  text?: string;
};
export type QuestionId = "back" | "table" | "words" | "hour" | "company" | "text";
export type Picks = Partial<Record<QuestionId, number>>;
export type Question = {
  id: QuestionId;
  title: string;
  short: string;
  answers: string[];
  /** How a picked answer reads behind "41 of 212 guests". */
  reads: string[];
};
/** One set of bars: everybody, or the weekday and the weekend guests. */
export type Group = { name: string; size: number; counts: number[] };

const hours = [10, 11, 12, 13, 14, 15, 16, 17];

export const questions: Question[] = [
  {
    id: "back",
    title: "Would you come back?",
    short: "Coming back",
    answers: ["Yes", "No"],
    reads: ["would come back", "would not come back"],
  },
  {
    id: "table",
    title: "Was it easy to find a table?",
    short: "Finding a table",
    answers: ["No", "Rather no", "So-so", "Rather yes", "Yes"],
    reads: [
      "found no table easily",
      "found a table with some trouble",
      "found the search so-so",
      "found a table quite easily",
      "found a table easily",
    ],
  },
  {
    id: "words",
    title: "Which one or two words fit the garden?",
    short: "Words for the garden",
    answers: ["calm", "green", "friendly", "crowded", "slow", "pretty", "expensive", "sunny"],
    reads: ["calm", "green", "friendly", "crowded", "slow", "pretty", "expensive", "sunny"].map(
      (w) => `said "${w}"`,
    ),
  },
  {
    id: "hour",
    title: "When did you come?",
    short: "Time of day",
    answers: hours.map((h) => `${h}:00`),
    reads: hours.map((h) => `came after ${h}:00`),
  },
  {
    id: "company",
    title: "Who came with you?",
    short: "Company",
    answers: ["Nobody", "My partner", "Friends", "Children"],
    reads: ["came alone", "came with a partner", "came with friends", "came with children"],
  },
  {
    id: "text",
    title: "What should we change?",
    short: "In their own words",
    answers: [],
    reads: [],
  },
];

export const gives = (g: Guest, q: QuestionId, answer: number) =>
  q === "words" ? g.words.includes(answer) : q !== "text" && g[q] === answer;

/** Everybody who fits the picks, leaving out the pick of one question. */
export const fitting = (all: Guest[], picks: Picks, except?: QuestionId) =>
  all.filter((g) =>
    (Object.entries(picks) as [QuestionId, number][]).every(
      ([q, answer]) => q === except || gives(g, q, answer),
    ),
  );

export const groupsOf = (people: Guest[], q: Question, split: boolean): Group[] => {
  const group = (name: string, rows: Guest[]) => ({
    name,
    size: rows.length,
    counts: q.answers.map((_, i) => rows.filter((g) => gives(g, q.id, i)).length),
  });
  return split
    ? [
        group(
          "Weekday",
          people.filter((g) => !g.weekend),
        ),
        group(
          "Weekend",
          people.filter((g) => g.weekend),
        ),
      ]
    : [group("Everybody", people)];
};

export const percent = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
export const people = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;
