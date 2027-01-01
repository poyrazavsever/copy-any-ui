import { colors } from "./theme";

export type Question = {
  ask: string;
  answers: [string, string, string, string];
  /** Which of the four is right. */
  right: 0 | 1 | 2 | 3;
  fact: string;
};

export const QUESTIONS: Question[] = [
  {
    ask: "Which planet is the largest in our solar system?",
    answers: ["Saturn", "Jupiter", "Neptune", "Earth"],
    right: 1,
    fact: "It weighs more than twice as much as all the other planets together.",
  },
  {
    ask: "How many hearts does an octopus have?",
    answers: ["One", "Two", "Three", "Eight"],
    right: 2,
    fact: "Two pump blood through the gills, and one through the rest of the body.",
  },
  {
    ask: "What is the capital of Australia?",
    answers: ["Canberra", "Sydney", "Perth", "Hobart"],
    right: 0,
    fact: "It was built for the job, in between Sydney and Melbourne.",
  },
  {
    ask: "Which ocean is the largest?",
    answers: ["Atlantic", "Indian", "Arctic", "Pacific"],
    right: 3,
    fact: "It covers almost a third of the whole Earth.",
  },
  {
    ask: "How many strings does a violin have?",
    answers: ["Three", "Four", "Five", "Six"],
    right: 1,
    fact: "From low to high they are G, D, A and E.",
  },
  {
    ask: "Which metal is liquid at room temperature?",
    answers: ["Tin", "Lead", "Mercury", "Zinc"],
    right: 2,
    fact: "It only freezes at about 39 degrees below zero.",
  },
  {
    ask: "What is a baby kangaroo called?",
    answers: ["A joey", "A cub", "A kid", "A pup"],
    right: 0,
    fact: "A newborn red kangaroo is about as long as a jelly bean.",
  },
  {
    ask: "In which year did people first walk on the Moon?",
    answers: ["1959", "1965", "1981", "1969"],
    right: 3,
    fact: "Apollo 11 landed there in July, with two of its crew of three.",
  },
  {
    ask: "How many minutes are there in a day?",
    answers: ["1,240", "1,440", "1,640", "2,400"],
    right: 1,
    fact: "That is 24 hours of 60 minutes each.",
  },
  {
    ask: "Which country gave New York the Statue of Liberty?",
    answers: ["Italy", "Spain", "France", "Greece"],
    right: 2,
    fact: "It crossed the sea by ship in 1885, in about 350 pieces.",
  },
];

export type Team = { id: number; name: string; color: string; points: number };

/** Colours that stand on orange and on dark blue. */
export const TEAM_COLORS = [colors.white, colors.yellow, colors.sky, colors.pink];
export const SPARE_NAMES = ["Night Owls", "The Crumbs", "Loud Table", "Back Row"];

export const TEAMS: Team[] = [
  { id: 1, name: "Night Owls", color: colors.white, points: 0 },
  { id: 2, name: "The Crumbs", color: colors.yellow, points: 0 },
  { id: 3, name: "Loud Table", color: colors.sky, points: 0 },
];

/** Seconds for one answer. */
export const TIME = 30;

/** Every team gets one question a round, so nobody has more turns than the others. */
export const roundsFor = (teams: number) => Math.floor(QUESTIONS.length / teams);

/** What the pages show when they are opened in the middle of a game. */
export const SAMPLE = {
  question: { turn: 3, points: [1, 0, 1] },
  score: { turn: 5, points: [2, 1, 1] },
};
