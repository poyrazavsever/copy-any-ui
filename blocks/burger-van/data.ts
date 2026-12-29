/** Everything the van owner edits in one place: the week, the menu, the prices for parties. */

export type DayId = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type Day = {
  id: DayId;
  short: string;
  long: string;
  date: number;
  /** The big line at the top of the page, without the day. */
  line: string;
  place: string;
  street: string;
  /** Empty when the van stays shut. */
  hours: string;
};

/** Connect this to the real calendar. */
export const TODAY: DayId = "thu";
export const MONTH = "June";

export const WEEK: Day[] = [
  {
    id: "mon",
    short: "Mon",
    long: "Monday",
    date: 15,
    line: "Day off",
    place: "Our yard",
    street: "Van off, sauce on",
    hours: "",
  },
  {
    id: "tue",
    short: "Tue",
    long: "Tuesday",
    date: 16,
    line: "At the station",
    place: "The station",
    street: "Forecourt, Signal Road",
    hours: "11am to 3pm",
  },
  {
    id: "wed",
    short: "Wed",
    long: "Wednesday",
    date: 17,
    line: "At the brewery",
    place: "The brewery",
    street: "Front gate, Maltings Way",
    hours: "5 to 10pm",
  },
  {
    id: "thu",
    short: "Thu",
    long: "Thursday",
    date: 18,
    line: "Parked by the river",
    place: "The river",
    street: "Boathouse steps, Wharf Lane",
    hours: "12 to 8pm",
  },
  {
    id: "fri",
    short: "Fri",
    long: "Friday",
    date: 19,
    line: "On the square",
    place: "The square",
    street: "By the fountain, Corn Street",
    hours: "11am to 4pm",
  },
  {
    id: "sat",
    short: "Sat",
    long: "Saturday",
    date: 20,
    line: "By the pitch",
    place: "The pitch",
    street: "North end, Maltings Way",
    hours: "12 to 9pm",
  },
  {
    id: "sun",
    short: "Sun",
    long: "Sunday",
    date: 21,
    line: "At the park",
    place: "The park",
    street: "Top gate, Signal Road",
    hours: "11am to 5pm",
  },
];

export type Item = {
  id: string;
  name: string;
  what: string;
  allergens: string;
  pence: number;
  soldOut?: boolean;
};

export const MENU: Item[] = [
  {
    id: "honk",
    name: "The Honk",
    what: "Two thin beef patties, melted cheese, gherkins, our red sauce",
    allergens: "Wheat, milk, mustard, sesame",
    pence: 950,
  },
  {
    id: "plain",
    name: "Plain Good",
    what: "One beef patty, soft onions, our red sauce",
    allergens: "Wheat, mustard, sesame",
    pence: 750,
  },
  {
    id: "blue",
    name: "Blue Light",
    what: "One beef patty, blue cheese, onions cooked in stout",
    allergens: "Wheat, barley, milk, sesame",
    pence: 900,
  },
  {
    id: "squeak",
    name: "The Squeak",
    what: "Grilled halloumi, red pepper, garlic mayonnaise. No meat",
    allergens: "Wheat, milk, egg, mustard, sesame",
    pence: 850,
  },
  {
    id: "chips",
    name: "Chips",
    what: "Skin on, fried twice in rapeseed oil",
    allergens: "None of the 14 in the recipe",
    pence: 350,
  },
  {
    id: "gherkins",
    name: "Hot Gherkins",
    what: "Battered, with a pot of mustard",
    allergens: "Wheat, mustard",
    pence: 400,
    soldOut: true,
  },
];

export const SLOTS = [
  { time: "5:15pm", full: false },
  { time: "5:30pm", full: false },
  { time: "5:45pm", full: true },
  { time: "6:00pm", full: false },
  { time: "6:15pm", full: false },
  { time: "6:30pm", full: false },
];

export const NEXT_NUMBER = 48;

export const PARTY = [
  { id: "burger", name: "Burgers", what: "One burger each", pounds: 11 },
  { id: "chips", name: "Burgers and chips", what: "One burger and chips each", pounds: 14 },
  { id: "lot", name: "The lot", what: "Two burgers, chips and gherkins each", pounds: 18 },
];

export const GUESTS = { min: 40, max: 200, step: 5, start: 80 };

export const money = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
