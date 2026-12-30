export type Word = { word: string; line: string; right: string; choices: string[] };

/** Today's five words, in Portuguese. */
export const WORDS: Word[] = [
  {
    word: "o pão",
    line: "O pão está quente.",
    right: "the bread",
    choices: ["the soup", "the bread", "the plate", "the oven"],
  },
  {
    word: "a janela",
    line: "Abre a janela, por favor.",
    right: "the window",
    choices: ["the door", "the street", "the window", "the kitchen"],
  },
  {
    word: "a chuva",
    line: "Gosto do som da chuva.",
    right: "the rain",
    choices: ["the rain", "the snow", "the wind", "the cloud"],
  },
  {
    word: "devagar",
    line: "Fala mais devagar.",
    right: "slowly",
    choices: ["loudly", "again", "early", "slowly"],
  },
  {
    word: "a chave",
    line: "Onde está a chave?",
    right: "the key",
    choices: ["the coat", "the key", "the bag", "the phone"],
  },
];

export const POINTS_PER_WORD = 20;
/** The first word is already answered. */
export const YOU = { points: 260, streak: 12, at: 1 };

/** October 2026: it starts on a Thursday. The streak began on the 5th. */
export const MONTH = {
  name: "October",
  days: 31,
  blanks: 3,
  today: 17,
  studied: [1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
};

/** The week's race. First to the goal wins, or whoever is ahead on Sunday. */
export const GOAL = 400;
export type Runner = { id: string; name: string; points: number; picture: number; ratio: number };
export const YOUR_ANIMAL = { picture: require("./pictures/tortoise.webp") as number, ratio: 1.45 };
export const FRIENDS: Runner[] = [
  { id: "noor", name: "Noor", points: 310, picture: require("./pictures/hare.webp"), ratio: 1.12 },
  { id: "bram", name: "Bram", points: 210, picture: require("./pictures/heron.webp"), ratio: 0.87 },
  { id: "elif", name: "Elif", points: 130, picture: require("./pictures/pig.webp"), ratio: 1.51 },
];
