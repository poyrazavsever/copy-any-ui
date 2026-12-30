export type Part = "wall" | "floor" | "cloth";

export type Material = {
  id: string;
  part: Part;
  name: string;
  /** Euros per square metre. */
  price: number;
  about: string;
  size: string;
  ready: string;
  photo: number;
};

export const ROOM = { name: "Reading room", delivery: 60 };
export const PARTS: Part[] = ["wall", "floor", "cloth"];

export const MATERIALS: Material[] = [
  {
    id: "walnut",
    part: "wall",
    name: "Walnut panel",
    price: 112,
    about: "Real wood on a thin board. No two panels match, so lay them out before you fix them.",
    size: "60 x 240 cm",
    ready: "2 weeks",
    photo: require("./pictures/walnut.webp"),
  },
  {
    id: "limestone",
    part: "wall",
    name: "Veined limestone",
    price: 138,
    about: "Honed by hand, cool to the touch. The dark veins are old cracks, filled by the sea.",
    size: "60 x 60 cm",
    ready: "4 weeks",
    photo: require("./pictures/limestone.webp"),
  },
  {
    id: "basalt",
    part: "floor",
    name: "Split basalt",
    price: 96,
    about: "Dark, matt and hard to scratch. It holds the warmth of floor heating for hours.",
    size: "20 x 20 cm",
    ready: "1 week",
    photo: require("./pictures/basalt.webp"),
  },
  {
    id: "oak",
    part: "floor",
    name: "Oiled oak",
    price: 84,
    about: "Wide boards with a soft oil finish. Marks can be sanded out, one board at a time.",
    size: "18 x 220 cm",
    ready: "2 weeks",
    photo: require("./pictures/oak.webp"),
  },
  {
    id: "boucle",
    part: "cloth",
    name: "Cream bouclé",
    price: 62,
    about: "Thick loops of wool and cotton. Made for a chair you stay in all afternoon.",
    size: "140 cm wide",
    ready: "5 days",
    photo: require("./pictures/boucle.webp"),
  },
  {
    id: "linen",
    part: "cloth",
    name: "Washed linen",
    price: 46,
    about: "Light and dry, a little uneven. It gets softer every time you wash it.",
    size: "150 cm wide",
    ready: "5 days",
    photo: require("./pictures/linen.webp"),
  },
];

/** What lies on the board when the app opens, and how many square metres the room needs. */
export const PICKED: Record<Part, string> = { wall: "walnut", floor: "basalt", cloth: "boucle" };
export const AREAS: Record<Part, number> = { wall: 12, floor: 18, cloth: 6 };

export const find = (id: string) => MATERIALS.find((item) => item.id === id) ?? MATERIALS[0];

/** 3504 becomes €3,504, the same on every phone. */
export const euros = (value: number) => `€${String(value).replace(/\B(?=(\d{3})+$)/g, ",")}`;
