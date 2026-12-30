/* Sample text for a picture framer. Replace every note with the real words of your own customers. */

export const topics = ["Waiting", "Price", "Staff", "Result"] as const;
export type Topic = (typeof topics)[number];

export type Note = {
  id: string;
  name: string;
  /** Year and month, 2026-03. Empty for a note written just now. */
  month: string;
  score: number;
  topics: Topic[];
  text: string;
  reply?: { text: string; change?: string };
};

export const owner = "Birgitta";

export const notes: Note[] = [
  {
    id: "friday",
    name: "Gwilym",
    month: "2026-03",
    score: 2,
    topics: ["Waiting", "Staff"],
    text: "You said Friday. I came on Friday, by bus, and my picture was still in pieces on the bench. Nobody had rung me.",
    reply: {
      text: "Gwilym is right. I promised a day I could not keep and then I did not dare to ring. I took the picture to his house that Sunday and did not charge for the work.",
      change: "We ring you when your frame is finished, and we no longer guess at a day.",
    },
  },
  {
    id: "sign",
    name: "Nkechi",
    month: "2026-05",
    score: 2,
    topics: ["Price"],
    text: "The sign says from £35. Mine came to £118. The frame is lovely, but I felt silly at the till.",
    reply: {
      text: "The sign was true and no help at all. £35 is a postcard in plain oak.",
      change:
        "Three finished frames hang by the door with their full price, and you get your total in writing before we start.",
    },
  },
  {
    id: "embroidery",
    name: "Perpetua",
    month: "2026-08",
    score: 5,
    topics: ["Result"],
    text: "My grandmother’s embroidery looked tired for thirty years. Now it looks awake.",
  },
  {
    id: "towel",
    name: "Zeynep",
    month: "2026-07",
    score: 5,
    topics: ["Staff"],
    text: "I asked them to frame a beach towel. Nobody laughed until I did.",
    reply: { text: "It was a very good towel. We still talk about it." },
  },
  {
    id: "corners",
    name: "Thandeka",
    month: "2026-04",
    score: 4,
    topics: ["Waiting", "Result"],
    text: "Three weeks is long. The corners are so neat that I have stopped minding.",
  },
  {
    id: "glass",
    name: "Keanu",
    month: "2026-06",
    score: 5,
    topics: ["Price"],
    text: "They talked me out of the dearer glass. It hangs in a dark hall, so I did not need it.",
  },
  {
    id: "radio",
    name: "Hyejin",
    month: "2026-09",
    score: 4,
    topics: ["Price", "Staff"],
    text: "Good advice and a fair price. The radio is a bit loud.",
    reply: { text: "Turned down. The saw is now the loudest thing in the shop." },
  },
  {
    id: "sofa",
    name: "Tevita",
    month: "2026-10",
    score: 5,
    topics: ["Waiting"],
    text: "Dropped it off at nine, had it back over the sofa by six. It was only broken glass, but still.",
  },
  {
    id: "mount",
    name: "Bartek",
    month: "2026-02",
    score: 3,
    topics: ["Waiting", "Result"],
    text: "The card around the photo was not the green I had picked. They changed it for free, which took another week.",
    reply: {
      text: "Green in the shop is not green at home. Sorry about the extra week.",
      change: "You can take three pieces of card home and choose by your own window.",
    },
  },
];

export const orders = {
  unhappy: "Unhappiest first",
  happy: "Happiest first",
  newest: "Newest first",
} as const;
export type Order = keyof typeof orders;

const age = (note: Note) => note.month || "9999";

export function arrange(all: Note[], topic: Topic | null, order: Order) {
  const newest = (a: Note, b: Note) => age(b).localeCompare(age(a));
  return all
    .filter((note) => !topic || note.topics.includes(topic))
    .sort((a, b) => {
      if (order === "newest") return newest(a, b);
      const by = order === "unhappy" ? a.score - b.score : b.score - a.score;
      return by || (order === "unhappy" ? -newest(a, b) : newest(a, b));
    });
}

export const average = (list: Note[]) =>
  list.length ? list.reduce((sum, note) => sum + note.score, 0) / list.length : 0;

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export const monthName = (month: string) => {
  if (!month) return "just now";
  const [year, number] = month.split("-");
  return `${MONTHS[Number(number) - 1]} ${year}`;
};
