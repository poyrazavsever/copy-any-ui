/** What the bakery has. `ratio` is the picture's width divided by its height. */
export const PASTRIES = [
  {
    id: "croissant",
    name: "Butter croissant",
    line: "Baked at five, still crackling.",
    picture: require("./pictures/croissant.webp"),
    ratio: 800 / 569,
  },
  {
    id: "choc",
    name: "Chocolate stripe",
    line: "Rolled around dark chocolate.",
    picture: require("./pictures/choc.webp"),
    ratio: 560 / 415,
  },
  {
    id: "knot",
    name: "Blueberry knot",
    line: "Soft, sticky, with sugar in the folds.",
    picture: require("./pictures/knot.webp"),
    ratio: 560 / 512,
  },
  {
    id: "butter",
    name: "Honey croissant",
    line: "Brushed twice, so it shines.",
    picture: require("./pictures/butter.webp"),
    ratio: 560 / 351,
  },
  {
    id: "loaf",
    name: "Little rye loaf",
    line: "The one for soup. Keeps until Monday.",
    picture: require("./pictures/loaf.webp"),
    ratio: 560 / 424,
  },
];

export type Pastry = (typeof PASTRIES)[number];

/** The width a pastry gets inside a frame, so that round and long ones look equally big. */
export const fit = (ratio: number, width: number, height: number) =>
  Math.min(width, height * ratio, Math.sqrt(width * height * 0.8 * ratio));
