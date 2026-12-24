import { FIGURES, type FigureId, type Pair, type StarId } from "./stars";

type Base = { ask: string; note: string };
export type Question =
  | (Base & { kind: "shape"; options: FigureId[]; answer: number })
  | (Base & { kind: "word"; show: FigureId; options: string[]; answer: number })
  | (Base & {
      kind: "find";
      field: readonly StarId[];
      lines: readonly Pair[];
      spin?: number;
      answer: StarId;
      /** Drawn once the answer is in: the way your eye should travel. */
      guide?: readonly StarId[];
    })
  | (Base & {
      kind: "join";
      field: readonly StarId[];
      lines: readonly Pair[];
      spin?: number;
      path: readonly StarId[];
    });

export type Lesson = { id: FigureId; name: string; learned: string; questions: Question[] };

const all = (id: FigureId) => [...new Set(FIGURES[id].flat())] as StarId[];

export const LESSONS: Record<FigureId, Lesson> = {
  dipper: {
    id: "dipper",
    name: "The Big Dipper",

    learned: "Four stars for the bowl, three for the handle.",
    questions: [
      {
        kind: "shape",
        ask: "Which one is the Big Dipper?",
        options: ["queen", "dipper", "hunter"],
        answer: 1,
        note: "A bowl of four stars and a bent handle of three.",
      },
      {
        kind: "find",
        ask: "Mizar is the middle star of the handle. Tap it.",
        field: all("dipper"),
        lines: FIGURES.dipper,
        spin: -8,
        answer: "mizar",
        note: "Look closely on a clear night: Mizar has a faint neighbour, Alcor.",
      },
      {
        kind: "word",
        ask: "How many bright stars make the Big Dipper?",
        show: "dipper",
        options: ["Five", "Seven", "Nine"],
        answer: 1,
        note: "Four in the bowl and three in the handle.",
      },
      {
        kind: "join",
        ask: "Draw the handle. Start at the bowl and work outwards.",
        field: all("dipper"),
        lines: FIGURES.dipper.slice(0, 4),
        spin: -8,
        path: ["megrez", "alioth", "mizar", "alkaid"],
        note: "Keep following that curve and you reach bright, orange Arcturus.",
      },
    ],
  },
  lion: {
    id: "lion",
    name: "The Lion",

    learned: "Find the backwards question mark and you have his mane.",
    questions: [
      {
        kind: "shape",
        ask: "Which one is the Lion?",
        options: ["twins", "swan", "lion"],
        answer: 2,
        note: "A curved mane on one side, a triangle of hips and tail on the other.",
      },
      {
        kind: "word",
        ask: "The curve looks like a backwards question mark. What part of him is it?",
        show: "lion",
        options: ["His tail", "His mane", "His paw"],
        answer: 1,
        note: "Stargazers also call that curve the Sickle.",
      },
      {
        kind: "find",
        ask: "Regulus is the dot under the question mark. Tap it.",
        field: all("lion"),
        lines: FIGURES.lion,
        answer: "regulus",
        note: "Regulus means little king. It marks the lion's heart.",
      },
      {
        kind: "word",
        ask: "In the north, when is the Lion high in the evening?",
        show: "lion",
        options: ["Spring", "Autumn", "Winter"],
        answer: 0,
        note: "He climbs the evening sky in March, April and May.",
      },
    ],
  },
  swan: {
    id: "swan",
    name: "The Swan",

    learned: "The Northern Cross is a swan flying down the Milky Way.",
    questions: [
      {
        kind: "shape",
        ask: "The Swan is also called the Northern Cross. Which one is it?",
        options: ["swan", "lion", "queen"],
        answer: 0,
        note: "Wings out wide, long neck stretched ahead.",
      },
      {
        kind: "find",
        ask: "Deneb is the brightest star here, on the tail. Tap it.",
        field: all("swan"),
        lines: FIGURES.swan,
        spin: 10,
        answer: "deneb",
        note: "Deneb simply means tail in Arabic.",
      },
      {
        kind: "join",
        ask: "Draw the body. Go from Deneb, the tail, down to the beak.",
        field: all("swan"),
        lines: FIGURES.swan.slice(2),
        spin: 10,
        path: ["deneb", "sadr", "albireo"],
        note: "Albireo, the beak, is two stars in a small telescope: one gold, one blue.",
      },
      {
        kind: "word",
        ask: "What does the Swan seem to fly along?",
        show: "swan",
        options: ["The Moon", "The horizon", "The Milky Way"],
        answer: 2,
        note: "On a dark summer night the pale band runs right under its wings.",
      },
    ],
  },
  little: {
    id: "little",
    name: "The North Star",

    learned: "Two stars of the Big Dipper always point the way north.",
    questions: [
      {
        kind: "shape",
        ask: "Start with a shape you know. Which one is the Big Dipper?",
        options: ["hunter", "queen", "dipper"],
        answer: 2,
        note: "The Big Dipper is your signpost for everything that follows.",
      },
      {
        kind: "find",
        ask: "The two end stars of the bowl point to the North Star. Tap it.",
        field: [...all("dipper"), "polaris", "kochab", "thuban", "errai"],
        lines: FIGURES.dipper,
        spin: -62,
        answer: "polaris",
        guide: ["merak", "dubhe", "polaris"],
        note: "Go five times the gap between Merak and Dubhe and you are there.",
      },
      {
        kind: "join",
        ask: "The North Star tips the Little Dipper's handle. Draw the handle from there.",
        field: all("little"),
        lines: FIGURES.little.slice(3),
        spin: 58,
        path: ["polaris", "yildun", "epsilon", "zeta"],
        note: "These are faint. City lights usually hide all but the North Star.",
      },
      {
        kind: "word",
        ask: "You are facing the North Star. What is behind you?",
        show: "little",
        options: ["East", "South", "West"],
        answer: 1,
        note: "East is on your right, west on your left. No compass needed.",
      },
    ],
  },
  queen: {
    id: "queen",
    name: "The Queen",

    learned: "Cassiopeia is a W when low and an M when high.",
    questions: [
      {
        kind: "shape",
        ask: "Queen Cassiopeia looks like a letter. Which one is she?",
        options: ["queen", "twins", "dipper"],
        answer: 0,
        note: "Five stars in a zigzag, like a W.",
      },
      {
        kind: "join",
        ask: "Draw the whole zigzag, from left to right.",
        field: all("queen"),
        lines: [],
        path: ["segin", "ruchbah", "navi", "schedar", "caph"],
        note: "The deeper half of the W points roughly towards Andromeda.",
      },
      {
        kind: "word",
        ask: "She circles the North Star. What does the W become when it is high above?",
        show: "queen",
        options: ["An M", "An E", "An S"],
        answer: 0,
        note: "Half a turn around the pole puts her upside down.",
      },
      {
        kind: "find",
        ask: "Navi is the middle star of the W. Tap it.",
        field: all("queen"),
        lines: FIGURES.queen,
        answer: "navi",
        note: "Astronaut Gus Grissom hid his middle name, Ivan, in it backwards.",
      },
    ],
  },
  hunter: {
    id: "hunter",
    name: "The Hunter",

    learned: "Three stars in a short straight row: Orion's belt.",
    questions: [
      {
        kind: "shape",
        ask: "Orion the Hunter wears a belt of three stars. Which one is he?",
        options: ["lion", "hunter", "swan"],
        answer: 1,
        note: "Two shoulders, two legs and a belt in between.",
      },
      {
        kind: "find",
        ask: "Betelgeuse glows orange on his upper left. Tap it.",
        field: all("hunter"),
        lines: FIGURES.hunter,
        answer: "betelgeuse",
        note: "It is so large that it would swallow the orbit of Mars.",
      },
      {
        kind: "find",
        ask: "Rigel is blue-white, at the opposite corner. Tap it.",
        field: all("hunter"),
        lines: FIGURES.hunter,
        answer: "rigel",
        note: "Rigel means foot. It is usually the brightest star in Orion.",
      },
      {
        kind: "word",
        ask: "Follow the belt down and to the left. Which bright star do you reach?",
        show: "hunter",
        options: ["Vega", "Polaris", "Sirius"],
        answer: 2,
        note: "Sirius, the Dog Star, is the brightest star of the night.",
      },
    ],
  },
  twins: {
    id: "twins",
    name: "The Twins",

    learned: "Castor and Pollux stand side by side above Orion.",
    questions: [
      {
        kind: "shape",
        ask: "Which one shows the Twins, side by side?",
        options: ["twins", "hunter", "dipper"],
        answer: 0,
        note: "Two bright heads and two long bodies.",
      },
      {
        kind: "find",
        ask: "Pollux is the brighter of the two heads. Tap it.",
        field: all("twins"),
        lines: FIGURES.twins,
        spin: 24,
        answer: "pollux",
        note: "Pollux is golden, Castor is white. Compare them outside.",
      },
      {
        kind: "word",
        ask: "Castor looks like one star. How many is it really?",
        show: "twins",
        options: ["Two", "Four", "Six"],
        answer: 2,
        note: "Three pairs of stars, all circling one another.",
      },
      {
        kind: "word",
        ask: "Which hunter stands right next to the Twins?",
        show: "twins",
        options: ["Orion", "Hercules", "Perseus"],
        answer: 0,
        note: "Their feet almost touch his raised club.",
      },
    ],
  },
};

export type Step = { kind: "lesson"; id: FigureId } | { kind: "jar" };

export const PATH: (Step & { x: number })[] = [
  { kind: "lesson", id: "dipper", x: 0 },
  { kind: "lesson", id: "lion", x: 72 },
  { kind: "lesson", id: "swan", x: 108 },
  { kind: "lesson", id: "little", x: 72 },
  { kind: "jar", x: 0 },
  { kind: "lesson", id: "queen", x: -72 },
  { kind: "lesson", id: "hunter", x: -108 },
  { kind: "lesson", id: "twins", x: -66 },
];
