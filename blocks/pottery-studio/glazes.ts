/**
 * The six buckets of the studio, all for a gas kiln that is starved of air at 1,285 °C.
 * `raw` is the coat as it dries, `thin`, `body` and `deep` are the fired glass by thickness.
 */
export type GlazeId = "cobalt" | "celadon" | "iron" | "copper" | "tenmoku" | "shino";

export type Glaze = {
  id: GlazeId;
  name: string;
  /** What the headline says: it goes in ..., it comes out ... */
  from: string;
  to: string;
  why: string;
  raw: string;
  thin: string;
  body: string;
  deep: string;
  /** 0 is satin, 1 is a mirror. */
  gloss: number;
  /** Pictures of the same bowl before and after, rendered with pot.ts. */
  dull: string;
  fired: string;
  /** The first moment, and everything there is without WebGL. */
  still: string;
};

export const glazes: Glaze[] = [
  {
    id: "cobalt",
    name: "Cobalt",
    from: "lilac",
    to: "blue",
    why: "Half a percent of cobalt is plenty.",
    raw: "#b3a9c4",
    thin: "#6f86b8",
    body: "#1c3fb0",
    deep: "#0b1a63",
    gloss: 1,
    dull: "/blocks/pottery-studio/cobalt-raw.webp",
    fired: "/blocks/pottery-studio/cobalt-fired.webp",
    still: "/blocks/pottery-studio/cobalt-still.webp",
  },
  {
    id: "celadon",
    name: "Celadon",
    from: "cream",
    to: "green",
    why: "A pinch of iron, short of air.",
    raw: "#d9cfbb",
    thin: "#cdd6c6",
    body: "#92b5a3",
    deep: "#588a7c",
    gloss: 0.95,
    dull: "/blocks/pottery-studio/celadon-raw.webp",
    fired: "/blocks/pottery-studio/celadon-fired.webp",
    still: "/blocks/pottery-studio/celadon-still.webp",
  },
  {
    id: "iron",
    name: "Iron red",
    from: "brown",
    to: "red",
    why: "A lot of iron, cooled slowly.",
    raw: "#9a6a50",
    thin: "#5a2a1b",
    body: "#b5361c",
    deep: "#8d2214",
    gloss: 0.55,
    dull: "/blocks/pottery-studio/iron-raw.webp",
    fired: "/blocks/pottery-studio/iron-fired.webp",
    still: "/blocks/pottery-studio/iron-still.webp",
  },
  {
    id: "copper",
    name: "Copper red",
    from: "green",
    to: "red",
    why: "Copper turns red when the flame is smoky.",
    raw: "#a9c0aa",
    thin: "#d9cdc0",
    body: "#8f1230",
    deep: "#4c0619",
    gloss: 1,
    dull: "/blocks/pottery-studio/copper-raw.webp",
    fired: "/blocks/pottery-studio/copper-fired.webp",
    still: "/blocks/pottery-studio/copper-still.webp",
  },
  {
    id: "tenmoku",
    name: "Tenmoku",
    from: "rust",
    to: "black",
    why: "Black where it is thick, rust on every edge.",
    raw: "#a8664a",
    thin: "#8a4319",
    body: "#1f1412",
    deep: "#0c0a0d",
    gloss: 0.95,
    dull: "/blocks/pottery-studio/tenmoku-raw.webp",
    fired: "/blocks/pottery-studio/tenmoku-fired.webp",
    still: "/blocks/pottery-studio/tenmoku-still.webp",
  },
  {
    id: "shino",
    name: "Shino",
    from: "pink",
    to: "white",
    why: "White like milk, orange where it is thin.",
    raw: "#d8b3a6",
    thin: "#d07a3c",
    body: "#ece6da",
    deep: "#f6f3ec",
    gloss: 0.35,
    dull: "/blocks/pottery-studio/shino-raw.webp",
    fired: "/blocks/pottery-studio/shino-fired.webp",
    still: "/blocks/pottery-studio/shino-still.webp",
  },
];

export const glazeOf = (id: GlazeId) => glazes.find((g) => g.id === id) ?? glazes[0];
