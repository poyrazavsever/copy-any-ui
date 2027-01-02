import type { glass } from "./theme";

export type Wine = {
  id: string;
  maker: string;
  grape: string;
  place: string;
  year: number;
  /** First and last good year to drink it. */
  from: number;
  until: number;
  eat: string;
  shape: "straight" | "sloped" | "slim";
  glass: keyof typeof glass;
  cap: string;
  /** Second colour: the ring on the cap and the drawing on the label. */
  ring: string;
  label: string;
  mark: "sun" | "hill" | "rows";
};

/** The year it is now. Take it from the phone's clock in a real app. */
export const TODAY = 2027;

const CHERRY = "#7E1434";
const STRAW = "#E6CF6B";
const WHITE = "#F5F8FA";
const CREAM = "#F4E9C9";
const STEEL = "#B4C6D0";
const GREEN = "#1D6B4B";
const DARK = "#2B0B18";
const BRICK = "#BC4A31";
const ROSE = "#EDB4AC";

export const WINES: Wine[] = [
  {
    id: "vauclerin",
    maker: "Domaine Vauclerin",
    grape: "Pinot Noir",
    place: "Volnay, Burgundy",
    year: 2020,
    from: 2025,
    until: 2032,
    eat: "Roast chicken, mushrooms, soft cheese",
    shape: "sloped",
    glass: "green",
    cap: CHERRY,
    ring: ROSE,
    label: CREAM,
    mark: "sun",
  },
  {
    id: "silberhang",
    maker: "Weingut Silberhang",
    grape: "Riesling",
    place: "Mosel, Germany",
    year: 2021,
    from: 2024,
    until: 2036,
    eat: "Grilled fish, pork, hard cheese",
    shape: "slim",
    glass: "green",
    cap: STRAW,
    ring: GREEN,
    label: STRAW,
    mark: "hill",
  },
  {
    id: "brisemont",
    maker: "Château Brisemont",
    grape: "Cabernet Sauvignon",
    place: "Médoc, Bordeaux",
    year: 2019,
    from: 2029,
    until: 2042,
    eat: "Roast lamb, steak, old cheddar",
    shape: "straight",
    glass: "green",
    cap: STEEL,
    ring: DARK,
    label: CREAM,
    mark: "rows",
  },
  {
    id: "tervino",
    maker: "Casa Tervino",
    grape: "Nebbiolo",
    place: "Barolo, Piedmont",
    year: 2017,
    from: 2025,
    until: 2037,
    eat: "Beef stew, mushroom risotto, hard cheese",
    shape: "sloped",
    glass: "green",
    cap: BRICK,
    ring: STRAW,
    label: ROSE,
    mark: "hill",
  },
  {
    id: "ameline",
    maker: "Clos Ameline",
    grape: "Chardonnay",
    place: "Chablis, Burgundy",
    year: 2023,
    from: 2025,
    until: 2031,
    eat: "Grilled fish, roast chicken, risotto",
    shape: "sloped",
    glass: "leaf",
    cap: WHITE,
    ring: GREEN,
    label: CREAM,
    mark: "rows",
  },
  {
    id: "sarmiel",
    maker: "Bodega Sarmiel",
    grape: "Tempranillo",
    place: "Rioja, Spain",
    year: 2016,
    from: 2022,
    until: 2031,
    eat: "Beef stew, grilled peppers, hard cheese",
    shape: "straight",
    glass: "green",
    cap: STRAW,
    ring: CHERRY,
    label: CREAM,
    mark: "sun",
  },
  {
    id: "verdolane",
    maker: "Mas Verdolane",
    grape: "Syrah",
    place: "Saint-Joseph, Rhône",
    year: 2022,
    from: 2026,
    until: 2033,
    eat: "Beef stew, sausages, aubergine",
    shape: "sloped",
    glass: "green",
    cap: GREEN,
    ring: STRAW,
    label: STRAW,
    mark: "rows",
  },
  {
    id: "moreval",
    maker: "Quinta Moreval",
    grape: "Touriga Nacional",
    place: "Douro, Portugal",
    year: 2020,
    from: 2028,
    until: 2040,
    eat: "Slow pork, duck, blue cheese",
    shape: "straight",
    glass: "green",
    cap: CHERRY,
    ring: WHITE,
    label: ROSE,
    mark: "sun",
  },
  {
    id: "lisaube",
    maker: "Domaine Lisaube",
    grape: "Chenin Blanc",
    place: "Vouvray, Loire",
    year: 2022,
    from: 2025,
    until: 2038,
    eat: "Roast chicken, risotto, hard cheese",
    shape: "sloped",
    glass: "leaf",
    cap: GREEN,
    ring: WHITE,
    label: CREAM,
    mark: "hill",
  },
  {
    id: "thalavros",
    maker: "Ktima Thalavros",
    grape: "Assyrtiko",
    place: "Santorini, Greece",
    year: 2024,
    from: 2026,
    until: 2031,
    eat: "Grilled fish, squid, lemon potatoes",
    shape: "straight",
    glass: "leaf",
    cap: WHITE,
    ring: BRICK,
    label: CREAM,
    mark: "sun",
  },
  {
    id: "coraille",
    maker: "Bastide Coraille",
    grape: "Grenache rosé",
    place: "Tavel, Rhône",
    year: 2025,
    from: 2026,
    until: 2028,
    eat: "Grilled fish, tomato salad, olives",
    shape: "sloped",
    glass: "pink",
    cap: ROSE,
    ring: CHERRY,
    label: CREAM,
    mark: "hill",
  },
];

/** What lies where: four rows of six, left to right, top to bottom. */
export const RACK = [
  ["brisemont", "brisemont", "brisemont", "lisaube", "lisaube", "coraille"],
  ["vauclerin", "vauclerin", "vauclerin", "silberhang", "silberhang", "silberhang"],
  ["tervino", "tervino", "ameline", "ameline", "thalavros", "coraille"],
  ["verdolane", "verdolane", "sarmiel", "sarmiel", "moreval", "moreval"],
].flat();

/** The place that is pulled out when the app opens. */
export const PULLED = 7;
