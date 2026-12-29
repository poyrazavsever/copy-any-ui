export type Kind = "text" | "choice" | "number" | "date" | "yesno";

export type Question = {
  id: string;
  title: string;
  kind: Kind;
  required: boolean;
  /** Only used by the kind "choice", written with commas. */
  options: string;
};

export type Answer = { id: string; sent: string; values: Record<string, string> };

export type Example = {
  slug: string;
  trade: string;
  name: string;
  questions: Question[];
  answers: Answer[];
};

export const KINDS: { kind: Kind; label: string; title: string }[] = [
  { kind: "text", label: "Text", title: "What should we know?" },
  { kind: "choice", label: "Choice", title: "Which one?" },
  { kind: "number", label: "Number", title: "How many?" },
  { kind: "date", label: "Date", title: "On which day?" },
  { kind: "yesno", label: "Yes or no", title: "Is that all right?" },
];

export const MOST = 8;

const ask = (
  id: string,
  title: string,
  kind: Kind,
  required: boolean,
  options = "This, That",
): Question => ({ id, title, kind, required, options });

export const EXAMPLES: Example[] = [
  {
    slug: "table",
    trade: "Restaurants",
    name: "Book a table",
    questions: [
      ask("t-name", "What is your name?", "text", true),
      ask("t-day", "Which day?", "date", true),
      ask("t-people", "How many people?", "number", true),
      ask("t-where", "Where would you like to sit?", "choice", false, "Inside, Terrace"),
      ask("t-dog", "Bringing a dog?", "yesno", false),
    ],
    answers: [
      {
        id: "t2",
        sent: "Today, 9:12",
        values: {
          "t-name": "Solveig Brandt",
          "t-day": "2027-05-14",
          "t-people": "4",
          "t-where": "Terrace",
          "t-dog": "Yes",
        },
      },
      {
        id: "t1",
        sent: "Yesterday, 20:40",
        values: {
          "t-name": "Emeka Nwosu",
          "t-day": "2027-05-15",
          "t-people": "2",
          "t-where": "Inside",
          "t-dog": "No",
        },
      },
    ],
  },
  {
    slug: "damage",
    trade: "Landlords and repairs",
    name: "Report damage",
    questions: [
      ask("d-what", "What is broken?", "text", true),
      ask("d-room", "In which room?", "choice", true, "Kitchen, Bathroom, Hall, Outside"),
      ask("d-since", "When did you first see it?", "date", false),
      ask("d-use", "Can you still use it?", "yesno", true),
    ],
    answers: [
      {
        id: "d2",
        sent: "Today, 7:55",
        values: {
          "d-what": "The tap drips",
          "d-room": "Kitchen",
          "d-since": "2027-05-10",
          "d-use": "Yes",
        },
      },
      {
        id: "d1",
        sent: "Monday, 18:21",
        values: {
          "d-what": "Extractor fan is silent",
          "d-room": "Bathroom",
          "d-since": "2027-05-08",
          "d-use": "No",
        },
      },
    ],
  },
  {
    slug: "club",
    trade: "Clubs and courses",
    name: "Join the rowing club",
    questions: [
      ask("c-name", "Who would like to join?", "text", true),
      ask("c-age", "How old are you?", "number", true),
      ask("c-evening", "Which evening suits you?", "choice", true, "Tuesday, Thursday"),
      ask("c-swim", "Can you swim 50 metres?", "yesno", true),
      ask("c-first", "When will you first come?", "date", false),
    ],
    answers: [
      {
        id: "c2",
        sent: "Today, 11:03",
        values: {
          "c-name": "Yuna Seo",
          "c-age": "34",
          "c-evening": "Thursday",
          "c-swim": "Yes",
          "c-first": "2027-05-20",
        },
      },
      {
        id: "c1",
        sent: "Sunday, 16:30",
        values: {
          "c-name": "Anton Reyes",
          "c-age": "19",
          "c-evening": "Tuesday",
          "c-swim": "Yes",
          "c-first": "2027-05-18",
        },
      },
    ],
  },
];

export const choices = (q: Question) => [
  ...new Set(
    q.options
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean),
  ),
];

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** What the table shows: dates become short, everything else stays as typed. */
export function shown(value: string | undefined, kind: Kind) {
  if (!value) return "";
  const date = kind === "date" && /^\d{4}-(\d\d)-(\d\d)$/.exec(value);
  return date ? `${Number(date[2])} ${MONTHS[Number(date[1]) - 1]}` : value;
}

export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "my-form";

const cell = (text: string) => `"${text.replace(/"/g, '""')}"`;

export const toCsv = (questions: Question[], answers: Answer[]) =>
  [
    ["Sent", ...questions.map((q) => q.title)],
    ...answers.map((a) => [a.sent, ...questions.map((q) => a.values[q.id] ?? "")]),
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
