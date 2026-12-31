import { colors } from "./theme";

export type Kind = "Chairs" | "Light" | "Music" | "Other";

export type Thing = {
  id: string;
  title: string;
  kind: Kind;
  /** Asking price in euros. */
  price: number;
  /** The seller takes nothing below this. */
  lowest: number;
  picture: number;
  /** Width by height of the tile. */
  ratio: number;
  /** A cut-out stands on this colour. Photos fill their tile. */
  ground?: string;
  /** What is good and what is not, in plain words. */
  state: string;
  seller: { name: string; face?: number };
  metres: number;
  /** You put it up yourself. */
  mine?: boolean;
};

export type Draft = {
  photo: boolean;
  title: string;
  price: string;
  lowest: string;
  place: string;
};

export const KINDS: Kind[] = ["Chairs", "Light", "Music", "Other"];

// Sample data: replace these with your own things.
export const THINGS: Thing[] = [
  {
    id: "tub",
    title: "Green tub chair",
    kind: "Chairs",
    price: 180,
    lowest: 130,
    picture: require("./pictures/tub.webp"),
    ratio: 0.98,
    ground: colors.pink,
    state: "Two years old and still deep. One thin scratch on the wooden foot, at the back.",
    seller: { name: "Nomi", face: require("./pictures/seller.webp") },
    metres: 400,
  },
  {
    id: "wing",
    title: "Rust dining chair",
    kind: "Chairs",
    price: 65,
    lowest: 45,
    picture: require("./pictures/wing.webp"),
    ratio: 0.7,
    ground: colors.mint,
    state: "Only one, the rest of the set is long gone. The fabric is clean, the legs are oak.",
    seller: { name: "Bertil" },
    metres: 850,
  },
  {
    id: "boots",
    title: "Suede boots, 43",
    kind: "Other",
    price: 55,
    lowest: 40,
    picture: require("./pictures/boots.webp"),
    ratio: 1.25,
    state: "Worn four times, half a size too small for me. The soles are like new.",
    seller: { name: "Jorin" },
    metres: 1200,
  },
  {
    id: "lamp",
    title: "Arc lamp, brass",
    kind: "Light",
    price: 90,
    lowest: 60,
    picture: require("./pictures/lamp.webp"),
    ratio: 0.72,
    ground: colors.mist,
    state: "Two metres tall. The switch sticks a little when it is cold.",
    seller: { name: "Oda" },
    metres: 600,
  },
  {
    id: "typewriter",
    title: "Old typewriter",
    kind: "Other",
    price: 75,
    lowest: 50,
    picture: require("./pictures/typewriter.webp"),
    ratio: 0.8,
    state: "Every key moves. It wants a new ribbon and somebody with patience.",
    seller: { name: "Bertil" },
    metres: 850,
  },
  {
    id: "turntable",
    title: "Red turntable",
    kind: "Music",
    price: 140,
    lowest: 110,
    picture: require("./pictures/turntable.webp"),
    ratio: 1.2,
    state: "New needle in spring. No lid, it broke when we moved.",
    seller: { name: "Lio" },
    metres: 2300,
  },
];

export const PLACES = ["At my door", "Library steps", "Market square"];

/** The sample photo that lands in the form. Open your own camera or library there. */
export const PHOTO: number = require("./pictures/stool.webp");

export const EMPTY: Draft = { photo: false, title: "", price: "", lowest: "", place: "At my door" };
export const SAMPLE: Draft = {
  photo: true,
  title: "White wooden stool",
  price: "18",
  lowest: "12",
  place: "Library steps",
};

export const euros = (amount: number) => `€${amount}`;

export const far = (metres: number) =>
  metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1)} km`;
