export type Home = {
  id: string;
  name: string;
  line: string;
  sleeps: number;
  beds: number;
  /** Euros for one night, and once for cleaning. */
  price: number;
  cleaning: number;
  photo: number;
  /** Width divided by height. */
  ratio: number;
  /** Place on the drawn map, which is 600 wide and 900 high. */
  x: number;
  y: number;
};

export const TOWN = "Velm";

export const HOMES: Home[] = [
  {
    id: "steps",
    name: "White Steps",
    line: "A pool as wide as the house, five minutes from the river.",
    sleeps: 8,
    beds: 5,
    price: 240,
    cleaning: 70,
    photo: require("./pictures/steps.webp"),
    ratio: 800 / 534,
    x: 372,
    y: 330,
  },
  {
    id: "cedar",
    name: "Cedar Corner",
    line: "A quiet street, a big lawn and a kitchen that opens to both.",
    sleeps: 6,
    beds: 4,
    price: 165,
    cleaning: 50,
    photo: require("./pictures/cedar.webp"),
    ratio: 800 / 671,
    x: 238,
    y: 236,
  },
  {
    id: "cottage",
    name: "Meadow Cottage",
    line: "Two rooms, a stove and a field. The bakery is a short walk away.",
    sleeps: 2,
    beds: 1,
    price: 85,
    cleaning: 25,
    photo: require("./pictures/cottage.webp"),
    ratio: 291 / 640,
    x: 452,
    y: 190,
  },
  {
    id: "pool",
    name: "Fig House",
    line: "Glass on three sides and shade all afternoon under the fig.",
    sleeps: 4,
    beds: 2,
    price: 190,
    cleaning: 45,
    photo: require("./pictures/pool.webp"),
    ratio: 800 / 533,
    x: 244,
    y: 500,
  },
  {
    id: "palms",
    name: "Palm Drive",
    line: "All on one floor, with a wide porch for the evenings.",
    sleeps: 5,
    beds: 3,
    price: 140,
    cleaning: 40,
    photo: require("./pictures/palms.webp"),
    ratio: 800 / 537,
    x: 440,
    y: 520,
  },
];

/** The stay starts on Friday 16 April. */
const FIRST = { day: 16, weekday: 4, month: "April" };
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const NIGHTS = { first: 4, most: 12 };

/** "Fri 16 to Tue 20 April" */
export const dates = (nights: number) =>
  `${WEEK[FIRST.weekday]} ${FIRST.day} to ${WEEK[(FIRST.weekday + nights) % 7]} ${FIRST.day + nights} ${FIRST.month}`;

/** 1250 becomes €1,250, the same on every phone. */
export const euros = (value: number) => `€${String(value).replace(/\B(?=(\d{3})+$)/g, ",")}`;
