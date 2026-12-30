export type House = {
  id: string;
  name: string;
  place: string;
  year: number;
  text: string;
  area: string;
  walls: string;
  took: string;
  photo: number;
  /** Width divided by height of the photo, so it is never cropped. */
  ratio: number;
};

/** The studio's houses, in the order they are shown. */
export const HOUSES: House[] = [
  {
    id: "cube",
    name: "Pine Court",
    place: "Sorrel Hill",
    year: 2024,
    text: "Six white boxes step around one old pine. The windows are small to the south, so the rooms stay cool until evening.",
    area: "214 m²",
    walls: "Lime plaster",
    took: "19 months",
    photo: require("./pictures/cube.webp"),
    ratio: 1,
  },
  {
    id: "stone",
    name: "Long Path",
    place: "Tamsin Bay",
    year: 2023,
    text: "A low house behind a wall of split stone. You walk the whole garden before you reach the door.",
    area: "186 m²",
    walls: "Split limestone",
    took: "16 months",
    photo: require("./pictures/stone.webp"),
    ratio: 800 / 450,
  },
  {
    id: "passage",
    name: "Salt Arcade",
    place: "Old Brine Yard",
    year: 2022,
    text: "A harbour store from another century, now four homes. We kept the arches and the marks on them, and added light.",
    area: "640 m²",
    walls: "Cast concrete",
    took: "31 months",
    photo: require("./pictures/passage.webp"),
    ratio: 806 / 1000,
  },
  {
    id: "clerestory",
    name: "High Window",
    place: "Fennel Lane",
    year: 2021,
    text: "One long window under the roof lights the living room all day, and nobody can look in from the lane.",
    area: "132 m²",
    walls: "Clay plaster",
    took: "11 months",
    photo: require("./pictures/clerestory.webp"),
    ratio: 1000 / 527,
  },
  {
    id: "cantilever",
    name: "Upper Deck",
    place: "Marl Ridge",
    year: 2020,
    text: "The bedrooms rest on top of the living room and reach out over the lawn, so the terrace below stays dry.",
    area: "298 m²",
    walls: "White render",
    took: "22 months",
    photo: require("./pictures/cantilever.webp"),
    ratio: 800 / 622,
  },
];

/** The days on which the houses are open to visitors. */
export const DAYS = [
  { id: "sat", day: "Saturday 13 March", time: "10:30" },
  { id: "wed", day: "Wednesday 17 March", time: "16:00" },
  { id: "sun", day: "Sunday 21 March", time: "11:00" },
];

export type Visit = { day: string; guests: number; name: string; email: string };

/** A form that is already filled in; start with empty strings in your app. */
export const VISIT: Visit = {
  day: "wed",
  guests: 2,
  name: "Anouk Feld",
  email: "anouk@example.com",
};
