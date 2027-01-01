import type { ImageSource } from "expo-image";

export type Kind = "Music" | "Making" | "Tasting";
export type Way = { by: "Walk" | "Tram"; minutes: number; how: string };
export type Happening = {
  id: string;
  kind: Kind;
  title: string;
  line: string;
  picture: ImageSource;
  /** Which height of the picture a wide band shows. */
  focus: `${number}%`;
  /** Minutes after midnight. */
  doors: number;
  starts: number;
  ends: number;
  place: string;
  street: string;
  price: number;
  /** Friends first, then how many others. */
  friends: string[];
  others: number;
  ways: [Way, Way];
};

const at = (hour: number, minute = 0) => hour * 60 + minute;

export const NOW = at(17, 20);
export const KINDS: ("All" | Kind)[] = ["All", "Music", "Making", "Tasting"];

export const TONIGHT: Happening[] = [
  {
    id: "mug",
    kind: "Making",
    title: "Make your own mug",
    line: "Throw it tonight, pick the colour, collect it glazed in two weeks.",
    picture: require("./pictures/clay.webp"),
    focus: "46%",
    doors: at(17, 45),
    starts: at(18),
    ends: at(20),
    place: "Kiln Room",
    street: "4 Tanner Yard",
    price: 24,
    friends: ["Sena"],
    others: 7,
    ways: [
      { by: "Walk", minutes: 6, how: "Down Mill Street, second yard on the left." },
      { by: "Tram", minutes: 4, how: "Line 2 to Tanner Yard, one stop." },
    ],
  },
  {
    id: "tea",
    kind: "Tasting",
    title: "Tea from the hills",
    line: "Six green teas from one valley, poured by the people who import them.",
    picture: require("./pictures/tea.webp"),
    focus: "70%",
    doors: at(18, 50),
    starts: at(19),
    ends: at(20, 15),
    place: "Leaf Counter",
    street: "31 Mill Street",
    price: 12,
    friends: ["Jonas", "Aylin"],
    others: 9,
    ways: [
      { by: "Walk", minutes: 3, how: "Same street, next to the bike shop." },
      { by: "Tram", minutes: 2, how: "Line 2 to Mill Street, one stop." },
    ],
  },
  {
    id: "drums",
    kind: "Music",
    title: "Halogen Park",
    line: "Two people, drums and keys, and a wall of light. Live and loud, seventy minutes.",
    picture: require("./pictures/stage.webp"),
    focus: "58%",
    doors: at(20),
    starts: at(20, 30),
    ends: at(21, 40),
    place: "Depot Nine",
    street: "40 Canal Road",
    price: 18,
    friends: ["Sena", "Jonas", "Theo"],
    others: 64,
    ways: [
      { by: "Walk", minutes: 14, how: "Along the canal, the door is under the bridge." },
      { by: "Tram", minutes: 7, how: "Line 5 to Canal Road, three stops." },
    ],
  },
  {
    id: "vinyl",
    kind: "Music",
    title: "Blue vinyl only",
    line: "One turntable and a crate of blue records. Bring one and it gets played.",
    picture: require("./pictures/vinyl.webp"),
    focus: "34%",
    doors: at(22),
    starts: at(22),
    ends: at(25),
    place: "Cellar Bar Otto",
    street: "18 Bridge Lane",
    price: 8,
    friends: ["Theo", "Aylin"],
    others: 21,
    ways: [
      { by: "Walk", minutes: 9, how: "Over the bridge, then down the blue stairs." },
      { by: "Tram", minutes: 6, how: "Line 5 to Bridge Lane, two stops." },
    ],
  },
];

/** What you already hold: event id, then whose tickets besides yours. */
export type Tickets = Record<string, string[]>;
export const HELD: Tickets = { drums: [] };
export const OPEN = "drums";

export const eventOf = (id: string) =>
  TONIGHT.find((event) => event.id === id) ?? (TONIGHT[0] as Happening);

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
export const euro = (amount: number) => `${amount} €`;

/** Bar widths, made from the ticket's own name so it always looks the same. */
export const barsOf = (code: string) =>
  Array.from({ length: 46 }, (_, i) => 1 + ((code.charCodeAt(i % code.length) * (i + 3)) % 4));
