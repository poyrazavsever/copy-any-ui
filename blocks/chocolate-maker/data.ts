export type Bar = {
  id: string;
  cocoa: number;
  /** Where the beans grew, with the degrees used on the map: north and east are positive. */
  from: string;
  region: string;
  lat: number;
  lon: number;
  taste: string;
  notes: string;
  pence: number;
  /** Wrapper, ink on the wrapper, and the chocolate itself. */
  paper: string;
  ink: string;
  choc: string;
};

/** A bar is eight rows of three pieces, 72 g. So a row is 9 g and a piece is 3 g. */
export const ROWS = 8;
export const PER_ROW = 3;
export const BAR_GRAMS = 72;
export const ROW_GRAMS = BAR_GRAMS / ROWS;

export const BARS: Bar[] = [
  {
    id: "ghana",
    cocoa: 55,
    from: "Ghana",
    region: "Ashanti",
    lat: 7,
    lon: -2,
    taste: "Shortbread, and then toffee.",
    notes: "The gentle one. Start here if you think you only like milk.",
    pence: 550,
    paper: "#ffdc2b",
    ink: "#35150f",
    choc: "#7d4526",
  },
  {
    id: "dominican",
    cocoa: 62,
    from: "Dominican Republic",
    region: "Duarte",
    lat: 19,
    lon: -70,
    taste: "Almond skin and brown sugar.",
    notes: "Round and quiet. The one that goes first at a table.",
    pence: 600,
    paper: "#76dcb6",
    ink: "#35150f",
    choc: "#6c3a20",
  },
  {
    id: "peru",
    cocoa: 68,
    from: "Peru",
    region: "San Martín",
    lat: -7,
    lon: -77,
    taste: "Raisins in warm bread.",
    notes: "Smells louder than it tastes. Give it half a minute.",
    pence: 600,
    paper: "#ff5a40",
    ink: "#35150f",
    choc: "#60311b",
  },
  {
    id: "madagascar",
    cocoa: 72,
    from: "Madagascar",
    region: "Sambirano",
    lat: -14,
    lon: 48,
    taste: "Raspberry. We add none.",
    notes: "Sharp and bright. The one people write to us about.",
    pence: 650,
    paper: "#2448e5",
    ink: "#ffffff",
    choc: "#572b18",
  },
  {
    id: "tanzania",
    cocoa: 78,
    from: "Tanzania",
    region: "Kilombero",
    lat: -8,
    lon: 36,
    taste: "Black cherry, black tea.",
    notes: "Dry at the edges, sweet in the middle.",
    pence: 650,
    paper: "#c5aaf5",
    ink: "#35150f",
    choc: "#492314",
  },
  {
    id: "ecuador",
    cocoa: 85,
    from: "Ecuador",
    region: "Los Ríos",
    lat: -1,
    lon: -79,
    taste: "Walnut, pepper, a little smoke.",
    notes: "Hardly any sugar. One piece is enough, two is a good evening.",
    pence: 700,
    paper: "#35201c",
    ink: "#ffeef0",
    choc: "#3a1b10",
  },
];

export const START = BARS[3];

export const BOX = { holds: 4, pence: 150, post: 380 };

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

/** Degrees are the warmest the beans or the chocolate get in that step. */
export const STEPS = [
  {
    name: "Ferment",
    time: "6 days",
    degrees: 48,
    text: "Under banana leaves, at the farm. The heap warms itself up.",
  },
  {
    name: "Dry",
    time: "7 days",
    degrees: 35,
    text: "In the sun, turned by hand, from wet to seven percent water.",
  },
  {
    name: "Roast",
    time: "25 minutes",
    degrees: 125,
    text: "This is the first thing we do. The street knows about it.",
  },
  {
    name: "Grind",
    time: "60 hours",
    degrees: 50,
    text: "Two granite wheels, beans and sugar, until your tongue feels no grain.",
  },
  {
    name: "Temper",
    time: "40 minutes",
    degrees: 45,
    text: "Down to 27, up to 31, and into the mould. That makes it shine and snap.",
  },
];

export const HOURS = [
  ["Monday", "Closed, we roast"],
  ["Tuesday to Friday", "10:00 to 17:30"],
  ["Saturday", "9:00 to 17:00"],
  ["Sunday", "11:00 to 15:00"],
];
