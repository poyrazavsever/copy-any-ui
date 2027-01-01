import { colors } from "./theme";

type Shape = { d: string; fill: string };
export type Show = {
  id: string;
  name: string;
  line: string;
  /** The cover: one ground and two shapes on a field of 100 by 100. */
  ground: string;
  shapes: [Shape, Shape];
};
export type Part = {
  id: string;
  show: string;
  title: string;
  day: string;
  seconds: number;
  /** Where each chapter starts, in minutes. */
  chapters: [number, string][];
};

export const SHOWS: Show[] = [
  {
    id: "salt",
    name: "Salt and Rope",
    line: "People who work on the water, recorded where they work.",
    ground: colors.blue,
    shapes: [
      { d: "M55 11V58H17Z", fill: colors.yellow },
      { d: "M12 65H88A38 27 0 0 1 12 65Z", fill: colors.red },
    ],
  },
  {
    id: "night",
    name: "Night Kitchen",
    line: "Bakers, cooks and dishwashers on the hours nobody sees.",
    ground: colors.red,
    shapes: [
      { d: "M57 10A22 22 0 1 0 74 41A19 19 0 0 1 57 10Z", fill: colors.yellow },
      { d: "M14 59H86A36 33 0 0 1 14 59Z", fill: colors.blue },
    ],
  },
  {
    id: "up",
    name: "Long Way Up",
    line: "One mountain, one walk and one person who knows it well.",
    ground: colors.yellow,
    shapes: [
      { d: "M49 34A19 19 0 1 1 87 34A19 19 0 1 1 49 34Z", fill: colors.red },
      { d: "M-16 122L41 34L98 122Z", fill: colors.blue },
    ],
  },
  {
    id: "bones",
    name: "Good Bones",
    line: "Old houses and what it takes to keep them standing.",
    ground: colors.paper,
    shapes: [
      { d: "M50 15L90 51H10Z", fill: colors.red },
      { d: "M21 58H79V122H21Z", fill: colors.blue },
    ],
  },
];

const min = (minutes: number, seconds = 0) => minutes * 60 + seconds;

export const PARTS: Part[] = [
  {
    id: "s3",
    show: "salt",
    title: "The last pilot boat",
    day: "Tue 4 Mar",
    seconds: min(42, 10),
    chapters: [
      [0, "Four in the morning"],
      [9, "Learning the sandbanks"],
      [21, "The ladder"],
      [34, "Who comes next"],
    ],
  },
  {
    id: "s2",
    show: "salt",
    title: "Mending nets by feel",
    day: "Tue 25 Feb",
    seconds: min(36, 40),
    chapters: [
      [0, "The shed"],
      [11, "One knot, all day"],
      [25, "Hands"],
    ],
  },
  {
    id: "s1",
    show: "salt",
    title: "A lighthouse with no keeper",
    day: "Tue 18 Feb",
    seconds: min(39, 5),
    chapters: [
      [0, "Lights on"],
      [14, "The lamp room"],
      [28, "The visitor book"],
    ],
  },
  {
    id: "n3",
    show: "night",
    title: "Two hundred rolls by five",
    day: "Mon 3 Mar",
    seconds: min(28, 30),
    chapters: [
      [0, "Flour first"],
      [8, "The old oven"],
      [19, "Doors open"],
    ],
  },
  {
    id: "n2",
    show: "night",
    title: "The person at the sink",
    day: "Mon 24 Feb",
    seconds: min(31, 15),
    chapters: [
      [0, "The stack"],
      [12, "A quiet job"],
      [22, "Last tram"],
    ],
  },
  {
    id: "n1",
    show: "night",
    title: "Soup for the night shift",
    day: "Mon 17 Feb",
    seconds: min(26, 50),
    chapters: [
      [0, "Onions"],
      [10, "The hatch"],
      [18, "Seconds"],
    ],
  },
  {
    id: "u3",
    show: "up",
    title: "Turning back at the ridge",
    day: "Sat 1 Mar",
    seconds: min(51, 20),
    chapters: [
      [0, "The forecast"],
      [13, "Above the trees"],
      [29, "Wind"],
      [43, "Down again"],
    ],
  },
  {
    id: "u2",
    show: "up",
    title: "A hut with eleven beds",
    day: "Sat 22 Feb",
    seconds: min(44),
    chapters: [
      [0, "The path in"],
      [16, "Supper at six"],
      [31, "Snoring"],
    ],
  },
  {
    id: "u1",
    show: "up",
    title: "Maps drawn by hand",
    day: "Sat 15 Feb",
    seconds: min(38, 25),
    chapters: [
      [0, "Ink"],
      [12, "Getting lost"],
      [27, "The blank corner"],
    ],
  },
  {
    id: "b3",
    show: "bones",
    title: "The stairs that creak",
    day: "Thu 27 Feb",
    seconds: min(33, 45),
    chapters: [
      [0, "Step seven"],
      [10, "Under the boards"],
      [23, "Leaving one in"],
    ],
  },
  {
    id: "b2",
    show: "bones",
    title: "Lime, sand and patience",
    day: "Thu 20 Feb",
    seconds: min(35, 30),
    chapters: [
      [0, "The wall"],
      [13, "Mixing"],
      [24, "Six weeks to dry"],
    ],
  },
  {
    id: "b1",
    show: "bones",
    title: "What the chimney hid",
    day: "Thu 13 Feb",
    seconds: min(29, 20),
    chapters: [
      [0, "Soot"],
      [9, "A child's shoe"],
      [20, "Putting it back"],
    ],
  },
];

/** What you were in the middle of: the queue in order, and how far in you are, in seconds. */
export const QUEUE = ["s3", "n3", "u3", "b3"];
export const HEARD: Record<string, number> = { s3: min(24, 32), u3: min(12, 5) };
export const FOLLOWED = ["salt", "night", "up", "bones"];

export const SPEEDS = [0.8, 1, 1.2, 1.5, 2];
export const SLEEPS = [10, 20, 45];

/** The voice as 52 bars from 0 to 1; each part gets its own by where it starts reading. */
const VOICE = [
  3, 6, 8, 5, 7, 9, 4, 2, 6, 8, 10, 7, 5, 8, 6, 3, 2, 5, 9, 7, 8, 6, 4, 7, 10, 8, 5, 3, 6,
];
export const wave = (part: Part) =>
  Array.from({ length: 52 }, (_, i) => (VOICE[(i * 3 + part.seconds) % VOICE.length] ?? 5) / 10);

const first = <T>(list: T[], id: string, key: (item: T) => string) =>
  list.find((item) => key(item) === id) ?? (list[0] as T);
export const partOf = (id: string) => first(PARTS, id, (part) => part.id);
export const showOf = (id: string) => first(SHOWS, id, (show) => show.id);

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
export const minutes = (seconds: number) => Math.max(1, Math.round(seconds / 60));
export const long = (seconds: number) => {
  const all = minutes(seconds);
  return all < 60 ? `${all} min` : `${Math.floor(all / 60)} h ${all % 60} min`;
};
export const chapterAt = (part: Part, at: number) =>
  Math.max(0, part.chapters.filter(([start]) => start * 60 <= at).length - 1);
