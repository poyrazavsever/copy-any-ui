export type PieceId = "hoop" | "burrow" | "cobble" | "loft" | "ferrow" | "ladle" | "notch";

export type Piece = {
  name: string;
  what: string;
  /** Centimetres. */
  width: number;
  depth: number;
  height: number;
  seat: number;
  price: number;
  trait: string;
  picture: string;
};

export const PIECES: Record<PieceId, Piece> = {
  hoop: {
    name: "Hoop",
    what: "Armchair, orange wool",
    width: 82,
    depth: 74,
    height: 68,
    seat: 40,
    price: 620,
    trait: "Oak legs, open sides",
    picture: "/blocks/dash-ask/hoop.webp",
  },
  burrow: {
    name: "Burrow",
    what: "Swivel chair, green wool",
    width: 88,
    depth: 84,
    height: 68,
    seat: 42,
    price: 690,
    trait: "Turns all the way round",
    picture: "/blocks/dash-ask/burrow.webp",
  },
  cobble: {
    name: "Cobble",
    what: "Low chair, plum wool",
    width: 96,
    depth: 90,
    height: 70,
    seat: 38,
    price: 740,
    trait: "You sit low and deep",
    picture: "/blocks/dash-ask/cobble.webp",
  },
  loft: {
    name: "Loft",
    what: "Armchair, cream wool",
    width: 104,
    depth: 92,
    height: 71,
    seat: 43,
    price: 860,
    trait: "Arms wide enough for a cup",
    picture: "/blocks/dash-ask/loft.webp",
  },
  ferrow: {
    name: "Ferrow",
    what: "Dining chair, grey cloth",
    width: 54,
    depth: 60,
    height: 93,
    seat: 47,
    price: 245,
    trait: "High back, soft seat",
    picture: "/blocks/dash-ask/dining.webp",
  },
  ladle: {
    name: "Ladle",
    what: "Dining chair, olive",
    width: 52,
    depth: 50,
    height: 77,
    seat: 46,
    price: 118,
    trait: "Wipes clean",
    picture: "/blocks/dash-ask/shell.webp",
  },
  notch: {
    name: "Notch",
    what: "Kitchen stool, pine",
    width: 36,
    depth: 36,
    height: 75,
    seat: 75,
    price: 84,
    trait: "For a counter of 100 to 105 cm",
    picture: "/blocks/dash-ask/stool.webp",
  },
};

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
