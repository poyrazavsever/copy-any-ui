/** Every seat, the words of the sentence, and the search. Prices in pounds, measures in centimetres. */
export type Kind = "chair" | "stool" | "armchair";
export type Room = "kitchen" | "living" | "bedroom" | "hall";
export type Hue = "green" | "blue" | "yellow" | "red" | "white" | "grey" | "wood";

export type Colour = { name: string; hue: Hue; photo: string; dot: string };
export type Seat = {
  id: string;
  name: string;
  kind: Kind;
  price: number;
  w: number;
  d: number;
  h: number;
  sit: number;
  rooms: Room[];
  wood: boolean;
  made: string;
  /** Width and height of the pictures, to keep their place while they load. */
  ratio: [number, number];
  colours: Colour[];
};

export const seats: Seat[] = [
  {
    id: "arch",
    name: "Arch",
    kind: "armchair",
    price: 640,
    w: 78,
    d: 72,
    h: 65,
    sit: 40,
    rooms: ["living", "bedroom"],
    wood: true,
    made: "Oak posts, wool cover",
    ratio: [525, 434],
    colours: [
      { name: "Orange", hue: "red", photo: "/blocks/shop-filters/ring.webp", dot: "#e2703f" },
      { name: "Sage", hue: "green", photo: "/blocks/shop-filters/ring-alt.webp", dot: "#8da982" },
    ],
  },
  {
    id: "heron",
    name: "Heron",
    kind: "chair",
    price: 285,
    w: 56,
    d: 60,
    h: 96,
    sit: 47,
    rooms: ["kitchen", "bedroom"],
    wood: true,
    made: "Beech legs, woven cover",
    ratio: [442, 760],
    colours: [
      { name: "Rust", hue: "red", photo: "/blocks/shop-filters/wing-alt.webp", dot: "#b1583f" },
      { name: "Stone", hue: "grey", photo: "/blocks/shop-filters/wing.webp", dot: "#8d8683" },
    ],
  },
  {
    id: "larder",
    name: "Larder",
    kind: "stool",
    price: 88,
    w: 36,
    d: 36,
    h: 75,
    sit: 75,
    rooms: ["kitchen"],
    wood: true,
    made: "Solid ash, oiled or stained",
    ratio: [366, 760],
    colours: [
      { name: "Ash", hue: "wood", photo: "/blocks/shop-filters/rung.webp", dot: "#dcc09c" },
      { name: "Black", hue: "grey", photo: "/blocks/shop-filters/rung-alt.webp", dot: "#3a3936" },
    ],
  },
  {
    id: "ladle",
    name: "Ladle",
    kind: "chair",
    price: 95,
    w: 53,
    d: 50,
    h: 78,
    sit: 45,
    rooms: ["kitchen", "bedroom", "hall"],
    wood: false,
    made: "Moulded plastic, stacks six high",
    ratio: [516, 760],
    colours: [
      { name: "Olive", hue: "green", photo: "/blocks/shop-filters/spoon.webp", dot: "#8c8750" },
      {
        name: "Graphite",
        hue: "grey",
        photo: "/blocks/shop-filters/spoon-alt.webp",
        dot: "#4a4643",
      },
    ],
  },
  {
    id: "anvil",
    name: "Anvil",
    kind: "stool",
    price: 120,
    w: 38,
    d: 38,
    h: 65,
    sit: 65,
    rooms: ["kitchen", "hall"],
    wood: true,
    made: "Black ash legs, felt seat",
    ratio: [447, 760],
    colours: [
      {
        name: "Ochre",
        hue: "yellow",
        photo: "/blocks/shop-filters/perch-alt.webp",
        dot: "#bd862a",
      },
      { name: "Salt", hue: "white", photo: "/blocks/shop-filters/perch.webp", dot: "#cfcfcd" },
    ],
  },
  {
    id: "clam",
    name: "Clam",
    kind: "armchair",
    price: 720,
    w: 94,
    d: 82,
    h: 72,
    sit: 42,
    rooms: ["living"],
    wood: true,
    made: "Turns on an oak base, wool cover",
    ratio: [703, 541],
    colours: [
      { name: "Moss", hue: "green", photo: "/blocks/shop-filters/tub.webp", dot: "#587043" },
      {
        name: "Maize",
        hue: "yellow",
        photo: "/blocks/shop-filters/tub-alt.webp",
        dot: "#dcb35a",
      },
    ],
  },
  {
    id: "bun",
    name: "Bun",
    kind: "stool",
    price: 190,
    w: 66,
    d: 66,
    h: 40,
    sit: 40,
    rooms: ["living", "bedroom", "hall"],
    wood: false,
    made: "Foam, wool cover that comes off",
    ratio: [448, 271],
    colours: [
      { name: "Harbour", hue: "blue", photo: "/blocks/shop-filters/drum.webp", dot: "#3e5f80" },
      { name: "Coral", hue: "red", photo: "/blocks/shop-filters/drum-alt.webp", dot: "#e39484" },
    ],
  },
  {
    id: "nest",
    name: "Nest",
    kind: "armchair",
    price: 980,
    w: 104,
    d: 86,
    h: 85,
    sit: 41,
    rooms: ["living"],
    wood: true,
    made: "Oak legs, looped wool cover",
    ratio: [720, 572],
    colours: [
      { name: "Milk", hue: "white", photo: "/blocks/shop-filters/pod.webp", dot: "#e9ebe2" },
    ],
  },
  {
    id: "cloudlet",
    name: "Cloudlet",
    kind: "armchair",
    price: 890,
    w: 102,
    d: 88,
    h: 74,
    sit: 39,
    rooms: ["living", "bedroom"],
    wood: true,
    made: "Oak base, looped wool cover",
    ratio: [619, 450],
    colours: [
      { name: "Cream", hue: "white", photo: "/blocks/shop-filters/pebble.webp", dot: "#f0e6d3" },
      { name: "Plum", hue: "red", photo: "/blocks/shop-filters/pebble-alt.webp", dot: "#875e69" },
    ],
  },
  {
    id: "pillow",
    name: "Pillow",
    kind: "armchair",
    price: 560,
    w: 100,
    d: 88,
    h: 69,
    sit: 43,
    rooms: ["living", "bedroom"],
    wood: true,
    made: "Beech legs, linen cover",
    ratio: [720, 494],
    colours: [
      { name: "Chalk", hue: "white", photo: "/blocks/shop-filters/block.webp", dot: "#e9ebe2" },
    ],
  },
];

/** The sentence: one value for each word. "any" and 0 leave that word open. */
export type Wish = {
  kind: Kind | "any";
  room: Room | "any";
  price: number;
  width: number;
  look: Hue | "any";
};
export type Word = keyof Wish;
type Option = { value: Wish[Word]; text: string };

export const open: Wish = { kind: "any", room: "any", price: 0, width: 0, look: "any" };

export const words: { id: Word; name: string; options: Option[] }[] = [
  {
    id: "kind",
    name: "What",
    options: [
      { value: "any", text: "A seat" },
      { value: "chair", text: "A chair" },
      { value: "stool", text: "A stool" },
      { value: "armchair", text: "An armchair" },
    ],
  },
  {
    id: "room",
    name: "For which room",
    options: [
      { value: "any", text: "any room" },
      { value: "kitchen", text: "the kitchen" },
      { value: "living", text: "the living room" },
      { value: "bedroom", text: "the bedroom" },
      { value: "hall", text: "the hall" },
    ],
  },
  {
    id: "price",
    name: "Price",
    options: [
      { value: 0, text: "at any price" },
      { value: 100, text: "under £100" },
      { value: 300, text: "under £300" },
      { value: 600, text: "under £600" },
      { value: 800, text: "under £800" },
    ],
  },
  {
    id: "width",
    name: "Width",
    options: [
      { value: 0, text: "of any width" },
      { value: 40, text: "up to 40 cm wide" },
      { value: 60, text: "up to 60 cm wide" },
      { value: 80, text: "up to 80 cm wide" },
    ],
  },
  {
    id: "look",
    name: "Colour or wood",
    options: [
      { value: "any", text: "any colour" },
      { value: "wood", text: "wood" },
      { value: "green", text: "green" },
      { value: "blue", text: "blue" },
      { value: "yellow", text: "yellow" },
      { value: "red", text: "red" },
      { value: "white", text: "white" },
      { value: "grey", text: "grey or black" },
    ],
  },
];

const roomNames: Record<Room, string> = {
  kitchen: "the kitchen",
  living: "the living room",
  bedroom: "the bedroom",
  hall: "the hall",
};

/** What a seat misses, one short note for each word it breaks. */
export function misses(seat: Seat, wish: Wish) {
  const notes: { word: Word; text: string; weight: number }[] = [];
  if (wish.kind !== "any" && seat.kind !== wish.kind)
    notes.push({
      word: "kind",
      text: seat.kind === "armchair" ? "An armchair" : `A ${seat.kind}`,
      weight: 1.6,
    });
  if (wish.room !== "any" && !seat.rooms.includes(wish.room))
    notes.push({ word: "room", text: `Made for ${roomNames[seat.rooms[0]]}`, weight: 1.2 });
  if (wish.price && seat.price >= wish.price)
    notes.push({
      word: "price",
      text: `£${seat.price - wish.price} over your price`,
      weight: 0.4 + (seat.price - wish.price) / wish.price,
    });
  if (wish.width && seat.w > wish.width)
    notes.push({
      word: "width",
      text: `${seat.w - wish.width} cm wider`,
      weight: 0.4 + (seat.w - wish.width) / 30,
    });
  if (
    wish.look !== "any" &&
    !(wish.look === "wood" ? seat.wood : seat.colours.some((c) => c.hue === wish.look))
  )
    notes.push({
      word: "look",
      text:
        wish.look === "wood"
          ? "Has no wood"
          : `Not in ${wish.look === "grey" ? "grey or black" : wish.look}`,
      weight: 1,
    });
  return notes;
}

export const fits = (wish: Wish) => seats.filter((seat) => !misses(seat, wish).length);

export type Sort = "ours" | "price" | "width";
export const sorts: { id: Sort; name: string }[] = [
  { id: "ours", name: "Our order" },
  { id: "price", name: "Lowest price" },
  { id: "width", name: "Narrowest" },
];

export function sorted(list: Seat[], sort: Sort) {
  if (sort === "price") return [...list].sort((a, b) => a.price - b.price);
  if (sort === "width") return [...list].sort((a, b) => a.w - b.w);
  return list;
}

/** When nothing fits: the three seats that miss the least. */
export const nearest = (wish: Wish) =>
  seats
    .map((seat) => ({ seat, sum: misses(seat, wish).reduce((n, m) => n + m.weight, 0) }))
    .sort((a, b) => a.sum - b.sum)
    .slice(0, 3)
    .map((x) => x.seat);

/** The one word that brings the most back when it is left open. */
export function loosen(wish: Wish) {
  return words
    .map((w) => ({ word: w, count: fits({ ...wish, [w.id]: open[w.id] }).length }))
    .sort((a, b) => b.count - a.count)[0];
}

/** The picture that matches the colour in the sentence, or the first one. */
export const colourFor = (seat: Seat, wish: Wish) =>
  Math.max(
    0,
    seat.colours.findIndex((c) => c.hue === wish.look),
  );

export const kindName: Record<Kind, string> = {
  chair: "chair",
  stool: "stool",
  armchair: "armchair",
};
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
