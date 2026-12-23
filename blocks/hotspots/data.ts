/** All positions are percentages of the photo, so they hold at every size. */
export type Item = {
  id: string;
  name: string;
  detail: string;
  price: number;
  /** Where the dot sits. */
  dot: [x: number, y: number];
  /** The cut-out that stays lit: left, top, width. */
  cut: [x: number, y: number, w: number];
  /** What the camera frames: left, top, width, height. */
  frame: [x: number, y: number, w: number, h: number];
};

export const items: Item[] = [
  {
    id: "chair",
    name: "Lout armchair",
    detail: "Wire-brushed ash, oat wool. Low enough to nap in.",
    price: 620,
    dot: [8.9, 58],
    cut: [0, 51.766, 27.771],
    frame: [0, 50, 28, 41],
  },
  {
    id: "lamp",
    name: "Heron floor lamp",
    detail: "Brass shade on a steel arc. Reaches over the sofa.",
    price: 340,
    dot: [37.6, 25.6],
    cut: [25.146, 19.912, 15.521],
    frame: [25, 15, 16, 38],
  },
  {
    id: "cushion",
    name: "Butter cushion",
    detail: "Washed linen, 45 by 45 cm. The cover zips off.",
    price: 48,
    dot: [41.8, 58],
    cut: [37.979, 52.079, 8.062],
    frame: [36.5, 48, 11, 19],
  },
  {
    id: "sofa",
    name: "Moss three-seater",
    detail: "Wool blend in olive. Seats three, or one with a book.",
    price: 1890,
    dot: [53, 53],
    cut: [30.271, 49.203, 46.542],
    frame: [30, 46, 47, 42],
  },
  {
    id: "table",
    name: "Rung coffee table",
    detail: "Solid walnut, with a slatted shelf for the magazines.",
    price: 480,
    dot: [63.4, 69.2],
    cut: [34.167, 55.111, 37.646],
    frame: [34, 54, 38, 36],
  },
];
