export type CabinId =
  "charcoal" | "red" | "lantern" | "boathouse" | "shore" | "mist" | "bath" | "night";

export type Extra = "boat" | "sauna" | "dog";

export type Cabin = {
  id: CabinId;
  name: string;
  place: string;
  /** Pounds a night. */
  price: number;
  sleeps: number;
  /** Metres from the door to the water. */
  water: number;
  extras: Extra[];
  /** Place on the map, see `map.tsx`. */
  x: number;
  y: number;
  picture: string;
  alt: string;
  text: string;
  /** Nights that are gone, as first and last night, "2027-06-18". */
  taken: [string, string][];
};

export const EXTRAS: Record<Extra, string> = {
  boat: "Boat",
  sauna: "Sauna",
  dog: "Dog welcome",
};

export const CABINS: Cabin[] = [
  {
    id: "boathouse",
    name: "Boathouse Four",
    place: "Fennick harbour",
    price: 175,
    sleeps: 4,
    water: 2,
    extras: ["boat"],
    x: 1138,
    y: 690,
    picture: "/blocks/stay-search/boathouse.webp",
    alt: "Red wooden boathouses in a row on a wooded shore",
    text: "One of the red houses on the quay. The boat is tied up under the kitchen window, the bakery is three doors down.",
    taken: [
      ["2027-06-04", "2027-06-08"],
      ["2027-06-25", "2027-06-30"],
    ],
  },
  {
    id: "charcoal",
    name: "Charcoal Hut",
    place: "West woods",
    price: 110,
    sleeps: 2,
    water: 140,
    extras: ["dog", "sauna"],
    x: 300,
    y: 455,
    picture: "/blocks/stay-search/charcoal.webp",
    alt: "A small log cabin with a chimney between tall pines",
    text: "Logs, one room, one stove. The path to the lake runs through the pines and takes two minutes.",
    taken: [["2027-06-18", "2027-06-21"]],
  },
  {
    id: "red",
    name: "Red Croft",
    place: "North hill",
    price: 145,
    sleeps: 3,
    water: 320,
    extras: ["dog"],
    x: 715,
    y: 165,
    picture: "/blocks/stay-search/red.webp",
    alt: "A red cabin with a red roof alone on a grassy hill",
    text: "Nothing around it but grass and weather. You see the whole lake from the back step.",
    taken: [["2027-06-14", "2027-06-17"]],
  },
  {
    id: "lantern",
    name: "Lantern Lodge",
    place: "East arm",
    price: 290,
    sleeps: 8,
    water: 15,
    extras: ["boat", "sauna", "dog"],
    x: 1332,
    y: 452,
    picture: "/blocks/stay-search/lantern.webp",
    alt: "A large timber lodge lit from inside, snow on the roof, at the water",
    text: "The big one, photographed in January. Eight beds, a long table, and a landing stage of its own.",
    taken: [["2027-07-02", "2027-07-09"]],
  },
  {
    id: "shore",
    name: "Upper Shore",
    place: "North shore",
    price: 205,
    sleeps: 5,
    water: 40,
    extras: ["boat", "dog"],
    x: 1085,
    y: 232,
    picture: "/blocks/stay-search/shore.webp",
    alt: "Turquoise water below green slopes and grey peaks",
    text: "This is the view from the porch. In June the snow is still on the tops and the water is honest about it.",
    taken: [["2027-06-11", "2027-06-13"]],
  },
  {
    id: "mist",
    name: "Mist House",
    place: "South west bay",
    price: 130,
    sleeps: 4,
    water: 25,
    extras: ["boat", "sauna"],
    x: 395,
    y: 800,
    picture: "/blocks/stay-search/mist.webp",
    alt: "Mist over still water with ducks and a wooded shore",
    text: "The bay in front of it is the last to lose its mist. Ducks at six, sun at nine.",
    taken: [["2027-06-21", "2027-06-24"]],
  },
  {
    id: "bath",
    name: "Long Window",
    place: "Holm island",
    price: 240,
    sleeps: 2,
    water: 30,
    extras: ["boat", "sauna"],
    x: 655,
    y: 470,
    picture: "/blocks/stay-search/bath.webp",
    alt: "A dark bathtub in front of a wide window with dune grass and water",
    text: "The only house on the island. The boat is yours for the stay, and the bath looks at the water.",
    taken: [["2027-06-28", "2027-07-01"]],
  },
  {
    id: "night",
    name: "Night Hut",
    place: "South arm",
    price: 95,
    sleeps: 2,
    water: 60,
    extras: ["dog"],
    x: 765,
    y: 968,
    picture: "/blocks/stay-search/night.webp",
    alt: "A bed with white linen against a dark wall, a lamp beside it",
    text: "Dark walls, white bed, no screen anywhere. People come here to sleep, and they do.",
    taken: [["2027-06-08", "2027-06-10"]],
  },
];

export const PRICES = { min: 80, max: 300, step: 10 };
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export type Filter = {
  from: string;
  /** The day you leave. */
  to: string;
  low: number;
  high: number;
  extras: Extra[];
};

export const START: Filter = {
  from: "2027-06-14",
  to: "2027-06-18",
  low: PRICES.min,
  high: PRICES.max,
  extras: [],
};

/* Days are kept as "2027-06-14": they sort and compare as plain text. */
const DAY = 86_400_000;
export const addDays = (day: string, n: number) =>
  new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
export const nightsOf = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const tell = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(Date.parse(day));
export const shortDay = (day: string) =>
  tell(day, { weekday: "short", day: "numeric", month: "short" });

const free = (cabin: Cabin, from: string, to: string) =>
  cabin.taken.every(([first, last]) => to <= first || from > last);

export const matches = (cabin: Cabin, f: Filter) =>
  cabin.price >= f.low &&
  cabin.price <= f.high &&
  f.extras.every((e) => cabin.extras.includes(e)) &&
  free(cabin, f.from, f.to);
