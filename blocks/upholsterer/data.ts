/** Cloth, furniture, van days and sums of the workshop. Prices in whole pounds, VAT included. */

export const PHONE = "01632 960586";
export const TEL = "tel:+441632960586";

export type Weave =
  "stripe" | "ticking" | "band" | "gingham" | "pane" | "herringbone" | "wool" | "velvet";

export type Fabric = {
  id: string;
  name: string;
  full: string;
  made: string;
  rubs: number;
  price: number;
  weave: Weave;
  ground: string;
  ink: string;
  /** Piping and buttons. */
  pipe: string;
};

const wool = "Pure new wool";
const cotton = "Cotton and linen";

export const FABRICS: Fabric[] = [
  {
    id: "tollgate",
    name: "Tollgate",
    full: "Tollgate stripe",
    made: cotton,
    rubs: 30000,
    price: 48,
    weave: "stripe",
    ground: "#f3efe4",
    ink: "#a8132f",
    pipe: "#a8132f",
  },
  {
    id: "ferry",
    name: "Ferry",
    full: "Ferry stripe",
    made: cotton,
    rubs: 35000,
    price: 44,
    weave: "ticking",
    ground: "#eeece3",
    ink: "#2b4668",
    pipe: "#2b4668",
  },
  {
    id: "orchard",
    name: "Orchard",
    full: "Orchard stripe",
    made: cotton,
    rubs: 30000,
    price: 52,
    weave: "band",
    ground: "#e2b13c",
    ink: "#f5ecd2",
    pipe: "#7c1a28",
  },
  {
    id: "larder",
    name: "Larder",
    full: "Larder check",
    made: cotton,
    rubs: 28000,
    price: 46,
    weave: "gingham",
    ground: "#f4f1e8",
    ink: "#b3203a",
    pipe: "#a8132f",
  },
  {
    id: "moorhen",
    name: "Moorhen",
    full: "Moorhen check",
    made: wool,
    rubs: 45000,
    price: 68,
    weave: "pane",
    ground: "#3d454c",
    ink: "#e6dfcd",
    pipe: "#a8132f",
  },
  {
    id: "drover",
    name: "Drover",
    full: "Drover herringbone",
    made: wool,
    rubs: 50000,
    price: 72,
    weave: "herringbone",
    ground: "#e2ded2",
    ink: "#6d6f6c",
    pipe: "#3a3d3d",
  },
  {
    id: "bracken",
    name: "Bracken",
    full: "Bracken herringbone",
    made: wool,
    rubs: 50000,
    price: 72,
    weave: "herringbone",
    ground: "#e6c79c",
    ink: "#a44f24",
    pipe: "#6f2d17",
  },
  {
    id: "slate",
    name: "Slate",
    full: "Slate wool",
    made: wool,
    rubs: 60000,
    price: 64,
    weave: "wool",
    ground: "#7d93a3",
    ink: "#dfe7ea",
    pipe: "#3f5262",
  },
  {
    id: "damson",
    name: "Damson",
    full: "Damson wool",
    made: wool,
    rubs: 60000,
    price: 64,
    weave: "wool",
    ground: "#5d2b4c",
    ink: "#c59ab4",
    pipe: "#e3cfae",
  },
  {
    id: "oat",
    name: "Oat",
    full: "Oat wool",
    made: wool,
    rubs: 60000,
    price: 64,
    weave: "wool",
    ground: "#ddd0b4",
    ink: "#8c7a57",
    pipe: "#a8132f",
  },
  {
    id: "cherry",
    name: "Cherry",
    full: "Cherry velvet",
    made: "Cotton velvet",
    rubs: 40000,
    price: 78,
    weave: "velvet",
    ground: "#a3122e",
    ink: "#e2566c",
    pipe: "#7a0a20",
  },
  {
    id: "lagoon",
    name: "Lagoon",
    full: "Lagoon velvet",
    made: "Cotton velvet",
    rubs: 40000,
    price: 78,
    weave: "velvet",
    ground: "#125468",
    ink: "#5fa9bb",
    pipe: "#0b3947",
  },
];

export const fabricOf = (id: string) => FABRICS.find((f) => f.id === id) ?? FABRICS[0];

export type Filling = "keep" | "foam" | "hair";

export type Piece = {
  id: string;
  name: string;
  metres: number;
  work: number;
  foam: number;
  hair: number;
};

export const PIECES: Piece[] = [
  { id: "seat", name: "Dining chair seat", metres: 0.5, work: 45, foam: 12, hair: 40 },
  { id: "stool", name: "Footstool", metres: 1, work: 140, foam: 30, hair: 85 },
  { id: "arm", name: "Armchair", metres: 5, work: 620, foam: 90, hair: 260 },
  { id: "wing", name: "Wing chair", metres: 6.5, work: 780, foam: 100, hair: 290 },
  { id: "two", name: "Two-seat sofa", metres: 9, work: 980, foam: 170, hair: 480 },
  { id: "three", name: "Three-seat sofa", metres: 12, work: 1240, foam: 240, hair: 690 },
];

export const pieceOf = (id: string) => PIECES.find((p) => p.id === id) ?? PIECES[2];

export const FILLINGS: { id: Filling; name: string }[] = [
  { id: "keep", name: "Keep the old filling" },
  { id: "foam", name: "New foam" },
  { id: "hair", name: "Horsehair" },
];

export const VAN = 45;
export const MIN_METRES = 0.5;
export const MAX_METRES = 14;

export const pounds = (n: number) => `£${String(n).replace(/\B(?=(\d{3})+$)/g, ",")}`;
export const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

export function sums(piece: Piece, fabric: Fabric, metres: number, filling: Filling) {
  const cloth = metres * fabric.price;
  const stuffing = filling === "keep" ? 0 : piece[filling];
  return { cloth, stuffing, total: cloth + piece.work + stuffing + VAN };
}

/** Van days, by the first Monday-to-Friday morning in each district, then every second week. */
export const DISTRICTS = [
  { id: "averley", name: "Averley", near: "Town and harbour side", first: [2027, 1, 11], full: 0 },
  {
    id: "coldbrook",
    name: "Coldbrook",
    near: "With Little Coldbrook",
    first: [2027, 1, 12],
    full: -1,
  },
  { id: "stanmoor", name: "Stanmoor", near: "To the reservoir", first: [2027, 1, 13], full: -1 },
  { id: "holt", name: "Holt Cross", near: "With the mill cottages", first: [2027, 1, 14], full: 1 },
  {
    id: "sallow",
    name: "Long Sallow",
    near: "Both sides of the river",
    first: [2027, 1, 15],
    full: -1,
  },
  {
    id: "nether",
    name: "Nether Averley",
    near: "Up to the ring road",
    first: [2027, 1, 18],
    full: -1,
  },
];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May"];

export type Day = { stamp: number; weekday: string; short: string; long: string };

const DAY = 86400000;
export const LEAD_WEEKS = 7;

export function dayAt(stamp: number): Day {
  const d = new Date(stamp);
  const weekday = DAYS[d.getUTCDay()];
  const month = MONTHS[d.getUTCMonth()];
  const date = d.getUTCDate();
  return {
    stamp,
    weekday,
    short: `${date} ${month.slice(0, 3)}`,
    long: `${weekday} ${date} ${month}`,
  };
}

export const vanDays = (first: number[]) =>
  [0, 14, 28, 42].map((n) => dayAt(Date.UTC(first[0], first[1] - 1, first[2]) + n * DAY));

export const weeksAfter = (stamp: number, weeks: number) => dayAt(stamp + weeks * 7 * DAY);

export const WEEKS = [
  "Strip it to the frame",
  "Glue and brace the joints",
  "New webbing, springs tied",
  "Build up the filling",
  "Cut and sew the cloth",
  "Cover, pipe and button",
  "Last look, then the van",
];
