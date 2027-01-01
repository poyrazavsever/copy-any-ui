export const states = ["thinking", "planned", "building", "done"] as const;
export type State = (typeof states)[number];
export const stateWords: Record<State, string> = {
  thinking: "Thinking about it",
  planned: "Planned",
  building: "Building it now",
  done: "Done",
};
export type Talk = { id: string; who: string; text: string };
export type Wish = {
  id: string;
  title: string;
  more: string;
  by: string;
  /** Days since it was written. */
  age: number;
  state: State;
  /** Who voted, as numbers of people. A set, so nobody counts twice. */
  voters: Set<number>;
  /** Those of them who voted in the last seven days. */
  week: Set<number>;
  answer: string;
  talk: Talk[];
  /** Titles of wishes that were joined into this one. */
  also: string[];
};

export const APP = "Pebblebook";
/** You, in this sample. */
export const ME = 0;
const PEOPLE = 900;

const chance = (a: number, b: number) => {
  let x = Math.imul(a + 17, 0x9e3779b1) ^ Math.imul(b + 5, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
};
/** People with the same interest vote for wishes of the same theme. */
const voters = (n: number, theme: number, own: number) =>
  Array.from({ length: PEOPLE }, (_, i) => i + 1)
    .sort(
      (a, b) => chance(a, theme) + chance(a, own) * 1.6 - chance(b, theme) - chance(b, own) * 1.6,
    )
    .slice(0, n);

type Row = [
  id: string,
  title: string,
  votes: number,
  week: number,
  theme: number,
  age: number,
  state: State,
  by: string,
  more: string,
  answer: string,
  talk: [string, string][],
];
const rows: Row[] = [
  [
    "offline",
    "Work without internet",
    412,
    9,
    1,
    210,
    "building",
    "Bastien",
    "On the train I lose the line for an hour. I would like to keep writing and have it sorted out later.",
    "This is what we work on now. Writing already works, joining two versions of a note is the hard part.",
    [
      ["Ngaire", "Same on the ferry. Reading old notes would be enough for a start."],
      ["Rafiq", "Please show me clearly which notes are not saved yet."],
    ],
  ],
  [
    "dark",
    "A dark look for the evening",
    388,
    3,
    2,
    320,
    "done",
    "Signe",
    "White pages are hard on the eyes in bed.",
    "It is here. Settings, Look, Evening. It can also follow the sun.",
    [["Farida", "Thank you, the grey is well chosen."]],
  ],
  [
    "share",
    "Share a notebook with somebody",
    352,
    12,
    3,
    160,
    "planned",
    "Leocadia",
    "We plan our garden together and send photos of notes to each other.",
    "Planned for spring. First for two people, groups come later.",
    [["Hye-jin", "Reading only would be good as well, for my parents."]],
  ],
  [
    "photos",
    "Find words inside photos",
    264,
    21,
    4,
    74,
    "thinking",
    "Hye-jin",
    "I photograph recipes and labels. Later I only remember a word on them, not the day I took the picture.",
    "",
    [
      ["Bastien", "For whiteboards after a meeting too, please."],
      ["Signe", "Would this happen on my phone or on your server? That matters to me."],
    ],
  ],
  [
    "tables",
    "Tables in a note",
    264,
    8,
    5,
    118,
    "thinking",
    "Rafiq",
    "Small ones. Three columns for a packing list, no spreadsheet.",
    "",
    [["Ngaire", "With a sum at the foot I would be happy."]],
  ],
  [
    "remind",
    "Remind me of a note on a day",
    231,
    11,
    6,
    92,
    "planned",
    "Farida",
    "Bring the note back on the morning I need it.",
    "We will begin with one day and one time for each note.",
    [["Leocadia", "Every first Monday would help me most."]],
  ],
  [
    "folders",
    "Pull notes into folders",
    198,
    4,
    7,
    141,
    "building",
    "Ngaire",
    "Moving forty notes one by one takes a whole evening.",
    "Coming with the next version. Several notes at once, by mouse or finger.",
    [["Rafiq", "And an undo, in case I let go too early."]],
  ],
  [
    "pen",
    "Write with a pen",
    187,
    6,
    8,
    133,
    "thinking",
    "Oluwaseun",
    "I think better when I draw arrows.",
    "",
    [["Farida", "My tablet pen lies in the drawer because of this."]],
  ],
  [
    "pictures",
    "Search the text in pictures",
    143,
    17,
    4,
    31,
    "thinking",
    "Oluwaseun",
    "Screenshots are half of my notes, and search does not see them.",
    "",
    [["Leocadia", "Bus tickets, too."]],
  ],
  [
    "lock",
    "A note on the lock screen",
    142,
    9,
    9,
    48,
    "thinking",
    "Signe",
    "My shopping list, without unlocking the phone with wet gloves.",
    "",
    [["Hye-jin", "One note I pick myself, nothing clever."]],
  ],
  [
    "print",
    "Print a notebook as a booklet",
    97,
    1,
    10,
    260,
    "done",
    "Leocadia",
    "For my grandfather, who reads on paper.",
    "Done. File, Print, Booklet. Fold once in the middle.",
    [["Bastien", "Printed the camping notes for the whole group."]],
  ],
  [
    "aloud",
    "Read a note aloud",
    61,
    38,
    11,
    6,
    "thinking",
    "Farida",
    "While cooking, my hands are full of dough.",
    "",
    [["Ngaire", "And slower for recipes, please."]],
  ],
];

export const firstWishes: Wish[] = rows.map(
  ([id, title, votes, week, theme, age, state, by, more, answer, talk], n) => {
    // You voted for the shared notebook already.
    const all = voters(votes, theme, 100 + n);
    if (id === "share") all[0] = ME;
    return {
      id,
      title,
      more,
      by,
      age,
      state,
      voters: new Set(all),
      week: new Set(all.slice(-week)),
      answer,
      talk: talk.map(([who, text], i) => ({ id: `${id}${i}`, who, text })),
      also: [],
    };
  },
);

export type Order = "votes" | "new" | "fast";
export const orders: [Order, string][] = [
  ["votes", "Most votes"],
  ["new", "Newest"],
  ["fast", "Fastest this week"],
];
export function sorted(wishes: Wish[], order: Order) {
  return [...wishes].sort((a, b) => {
    if (order === "new") return a.age - b.age;
    if (order === "fast") return b.week.size - a.week.size || b.voters.size - a.voters.size;
    return b.voters.size - a.voters.size || b.age - a.age;
  });
}

/** What happens when two wishes become one: everybody counts once. */
export function joined(into: Wish, from: Wish) {
  const both = [...from.voters].filter((v) => into.voters.has(v)).length;
  const wish: Wish = {
    ...into,
    voters: new Set([...into.voters, ...from.voters]),
    week: new Set([...into.week, ...from.week]),
    age: Math.max(into.age, from.age),
    talk: [...into.talk, ...from.talk],
    also: [...into.also, from.title, ...from.also],
  };
  return { both, wish };
}

const sameWords = [
  ["photo", "picture", "image", "screenshot", "scan"],
  ["search", "find", "look up"],
  ["share", "together", "partner", "somebody", "team"],
  ["internet", "offline", "plane", "train", "connection"],
  ["dark", "night", "evening", "black"],
  ["remind", "alarm", "reminder", "calendar"],
  ["pen", "draw", "handwriting", "sketch", "pencil"],
  ["aloud", "voice", "listen", "speak", "audio"],
  ["print", "paper", "booklet", "pdf"],
  ["table", "column", "spreadsheet", "grid"],
  ["folder", "sort", "drag", "move"],
  ["lock", "widget", "home screen"],
];
const small = new Set(
  "with without note notes that this want into inside from have like would make could word words".split(
    " ",
  ),
);
const ideas = (text: string) => {
  const t = text.toLowerCase();
  const found = sameWords.flatMap((g, i) => (g.some((w) => t.includes(w)) ? [`#${i}`] : []));
  const words = t.match(/[a-z]{4,}/g) ?? [];
  return new Set([...found, ...words.filter((w) => !small.has(w)).map((w) => w.replace(/s$/, ""))]);
};
/** Wishes that may mean the same, best first. */
export function alike(text: string, wishes: Wish[]) {
  const mine = ideas(text);
  return wishes
    .map((w) => {
      const theirs = ideas(w.title);
      return { w, n: [...mine].filter((i) => theirs.has(i)).length };
    })
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.w);
}
