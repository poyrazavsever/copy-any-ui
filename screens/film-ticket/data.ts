export type Art = "ferry" | "mountain" | "thunder" | "gardener";
export type Show = { time: string; hall: string };
export type Film = {
  id: Art;
  /** One entry for every line on the poster. */
  title: string[];
  kind: string;
  minutes: number;
  ground: string;
  word: string;
  shows: Show[];
};

export const FILMS: Film[] = [
  {
    id: "ferry",
    title: ["The Last", "Ferry"],
    kind: "Drama",
    minutes: 104,
    ground: "#FF8496",
    word: "#26101F",
    shows: [
      { time: "17:20", hall: "2" },
      { time: "20:10", hall: "1" },
      { time: "22:30", hall: "2" },
    ],
  },
  {
    id: "mountain",
    title: ["Salt", "Mountain"],
    kind: "Adventure",
    minutes: 128,
    ground: "#2F4E9E",
    word: "#FCEBD9",
    shows: [
      { time: "16:45", hall: "3" },
      { time: "19:30", hall: "3" },
    ],
  },
  {
    id: "thunder",
    title: ["Small", "Thunder"],
    kind: "Family",
    minutes: 91,
    ground: "#F6C445",
    word: "#26101F",
    shows: [
      { time: "15:00", hall: "1" },
      { time: "17:40", hall: "3" },
      { time: "19:50", hall: "2" },
    ],
  },
  {
    id: "gardener",
    title: ["The Night", "Gardener"],
    kind: "Mystery",
    minutes: 113,
    ground: "#1E5E50",
    word: "#FCEBD9",
    shows: [
      { time: "18:15", hall: "1" },
      { time: "21:20", hall: "3" },
    ],
  },
];

export const DAY = "Thursday 22 October";
/** Cents for one seat. */
export const PRICE = 1150;
export const MOST = 6;

export const ROWS = ["A", "B", "C", "D", "E", "F"];
export const SEATS = [1, 2, 3, 4, 5, 6, 7];

/** Seats somebody else has. */
export const TAKEN = ["A3", "B1", "B2", "C6", "C7", "D2", "E3", "E4", "E5", "F1", "F6", "F7"];

/** What is picked when the app opens; the seats show when a later page is opened directly. */
export const PICK = { film: 0, show: 1 };
export const SAMPLE_SEATS = ["D4", "D5"];

export const name = (film: Film) => film.title.join(" ");
export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const long = (minutes: number) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
