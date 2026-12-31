/** The pots, in centimetres. Every drawing on the page is placed from these numbers. */

export type Kind = "jug" | "vase" | "cup";
export type Piece = {
  id: string;
  name: string;
  kind: Kind;
  src: string;
  alt: string;
  /** Height and width in centimetres. */
  h: number;
  w: number;
  holds: string;
  price: number;
  made: number;
  left: number;
  fresh: boolean;
  note: string;
};

export const PIECES: Piece[] = [
  {
    id: "pair",
    name: "Pair",
    kind: "cup",
    src: "/blocks/ceramics-shop/stack.webp",
    alt: "A blue mug standing on a yellow mug",
    h: 17,
    w: 13.7,
    holds: "0.3 l each",
    price: 38,
    made: 12,
    left: 6,
    fresh: true,
    note: "Two mugs that sit on top of each other and do not fall in love with the dishwasher door.",
  },
  {
    id: "moss",
    name: "Moss",
    kind: "vase",
    src: "/blocks/ceramics-shop/moss.webp",
    alt: "A round bottle vase, green on the shoulder and blue below",
    h: 22,
    w: 15.2,
    holds: "1.1 l",
    price: 64,
    made: 5,
    left: 2,
    fresh: true,
    note: "One glaze over another. Where they met, it turned blue by itself.",
  },
  {
    id: "dot",
    name: "Dot",
    kind: "jug",
    src: "/blocks/ceramics-shop/dot.webp",
    alt: "A white jug with large cobalt dots and a blue handle",
    h: 26,
    w: 21.4,
    holds: "1.6 l",
    price: 58,
    made: 8,
    left: 3,
    fresh: true,
    note: "Every dot is one touch of a wet brush. No two jugs have the same number.",
  },
  {
    id: "milk",
    name: "Milk",
    kind: "vase",
    src: "/blocks/ceramics-shop/milk.webp",
    alt: "A cream vase with three waves in the clay and chips in the glaze",
    h: 28,
    w: 16.6,
    holds: "2.6 l",
    price: 52,
    made: 4,
    left: 1,
    fresh: true,
    note: "The glaze jumped off in places. It holds water, so we kept it and took £20 off.",
  },
  {
    id: "harvest",
    name: "Harvest",
    kind: "jug",
    src: "/blocks/ceramics-shop/ochre.webp",
    alt: "A large round jug in plain ochre clay",
    h: 30,
    w: 26,
    holds: "3.2 l",
    price: 84,
    made: 6,
    left: 4,
    fresh: true,
    note: "Bare clay outside, clear glaze inside. Full, it needs both hands.",
  },
  {
    id: "heron",
    name: "Heron",
    kind: "vase",
    src: "/blocks/ceramics-shop/stem.webp",
    alt: "A tall dark blue vase with a very long neck",
    h: 38,
    w: 13,
    holds: "0.7 l",
    price: 96,
    made: 3,
    left: 2,
    fresh: true,
    note: "Thrown in two parts and joined at the shoulder. For one branch, not for a bunch.",
  },
  {
    id: "dune",
    name: "Dune",
    kind: "vase",
    src: "/blocks/ceramics-shop/dune.webp",
    alt: "A short bottle vase, pale green with rust on the neck",
    h: 18,
    w: 11.8,
    holds: "0.8 l",
    price: 46,
    made: 6,
    left: 3,
    fresh: false,
    note: "Ash from our own stove in the glaze, which is where the rust comes from.",
  },
  {
    id: "blush",
    name: "Blush",
    kind: "cup",
    src: "/blocks/ceramics-shop/blush.webp",
    alt: "A tall mug that goes from white to red",
    h: 12,
    w: 9.1,
    holds: "0.4 l",
    price: 22,
    made: 16,
    left: 9,
    fresh: false,
    note: "Dipped four times, a little less deep each time.",
  },
];

export const FILTERS = [
  { id: "new", name: "Newest", has: (p: Piece) => p.fresh },
  { id: "jug", name: "Jugs", has: (p: Piece) => p.kind === "jug" },
  { id: "vase", name: "Vases", has: (p: Piece) => p.kind === "vase" },
  { id: "cup", name: "Cups", has: (p: Piece) => p.kind === "cup" },
] as const;

export const POSTAGE = 6.5;
export const FREE_FROM = 120;
export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

export type Place = { x: number; y: number; k: number; mx: number; my: number; mk: number };

/** Wide screens: one shelf of 117 cm. Phones: two shelves of 62 cm, one above the other. */
export const WIDE = 117;
export const SMALL = 62;

const inRow = (row: Piece[], room: number, most: number, k: number, right: boolean) => {
  const sum = row.reduce((a, p) => a + p.w, 0) * k;
  const gap = row.length > 1 ? Math.min(most, (room - sum) / (row.length - 1)) : 0;
  let x = right ? room - sum - gap * (row.length - 1) : (room - sum - gap * (row.length - 1)) / 2;
  return row.map((p) => {
    const at = x;
    x += p.w * k + gap;
    return at;
  });
};

export const arrange = (list: Piece[], chosen: string) => {
  const places: Record<string, Place> = {};
  const rest = list.filter((p) => p.id !== chosen);
  const k = chosen ? 0.72 : 1;
  const wide = inRow(rest, WIDE, chosen ? 2 : 9, k, Boolean(chosen));
  rest.forEach((p, i) => {
    places[p.id] = { x: wide[i], y: 0, k, mx: 0, my: 0, mk: 1 };
  });

  const two = list.length > 3;
  const cut = two ? Math.ceil(list.length / 2) : 0;
  const bases = two ? [30, 79] : [0, 39];
  const end = bases[1] + 11;
  [list.slice(0, cut), list.slice(cut)].forEach((row, r) => {
    const here = row.filter((p) => p.id !== chosen);
    const xs = inRow(here, SMALL, 6, 1, false);
    here.forEach((p, i) => {
      places[p.id].mx = xs[i];
      places[p.id].my = bases[r];
    });
  });

  const star = list.find((p) => p.id === chosen);
  if (star) {
    /* Forward means larger, but never taller than the room under the filter. */
    const near = Math.min(1.25, 40 / star.h);
    places[star.id] = {
      x: Math.max(0, (36 - star.w * near) / 2),
      y: 16.5,
      k: near,
      mx: (SMALL - star.w * 1.2) / 2,
      my: end + 47,
      mk: 1.2,
    };
  }
  return { places, shelves: two ? bases : [bases[1]], end };
};
