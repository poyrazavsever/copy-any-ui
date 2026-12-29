/** Everything the shop knows: walls, loads, drawers, paint and hire. All lengths in mm, all prices in pence. */

export const PHONE = "01632 960219";
export const TEL = "tel:+441632960219";

export function money(pence: number) {
  if (pence < 100) return `${pence}p`;
  return pence % 100 ? `£${(pence / 100).toFixed(2)}` : `£${pence / 100}`;
}

/* ---------- the wall adviser ---------- */

export type WallId = "brick" | "board" | "wood" | "concrete";
export type ThingId = "picture" | "mirror" | "shelf" | "pegs" | "cupboard" | "rail";

type Size = {
  kind: "plug" | "knot" | "anchor" | "none";
  /** Hole and plug diameter, plug length, screw diameter. */
  hole: number;
  plug: number;
  screw: number;
  /** Cautious load for one fixing, in kg, hung flat against the wall. */
  load: number;
  plugPence: number;
  screwPence: number;
};

export const WALLS: { id: WallId; name: string; skin: number; bit: string; sizes: Size[] }[] = [
  {
    id: "brick",
    name: "Brick",
    skin: 12,
    bit: "masonry",
    sizes: [
      { kind: "plug", hole: 6, plug: 30, screw: 4.5, load: 5, plugPence: 3, screwPence: 5 },
      { kind: "plug", hole: 8, plug: 40, screw: 5, load: 12, plugPence: 5, screwPence: 7 },
    ],
  },
  {
    id: "board",
    name: "Plasterboard",
    skin: 0,
    bit: "wood or multi",
    sizes: [
      { kind: "knot", hole: 6, plug: 35, screw: 4, load: 2, plugPence: 6, screwPence: 4 },
      { kind: "anchor", hole: 10, plug: 52, screw: 5, load: 6, plugPence: 45, screwPence: 0 },
    ],
  },
  {
    id: "wood",
    name: "Wood",
    skin: 0,
    bit: "wood",
    sizes: [
      { kind: "none", hole: 2.5, plug: 35, screw: 4, load: 8, plugPence: 0, screwPence: 4 },
      { kind: "none", hole: 3, plug: 45, screw: 5, load: 15, plugPence: 0, screwPence: 7 },
    ],
  },
  {
    id: "concrete",
    name: "Concrete",
    skin: 3,
    bit: "masonry, hammer drill",
    sizes: [
      { kind: "plug", hole: 6, plug: 30, screw: 4.5, load: 8, plugPence: 3, screwPence: 5 },
      { kind: "plug", hole: 8, plug: 40, screw: 5, load: 18, plugPence: 5, screwPence: 7 },
    ],
  },
];

/** `pull` raises the load for things that stick out or get tugged. `counts` are sensible numbers of fixings. */
export const THINGS: {
  id: ThingId;
  name: string;
  thick: number;
  pull: number;
  counts: number[];
}[] = [
  { id: "picture", name: "Picture", thick: 2, pull: 1, counts: [1, 2] },
  { id: "mirror", name: "Mirror", thick: 2, pull: 1, counts: [2, 4] },
  { id: "shelf", name: "Shelf", thick: 3, pull: 2, counts: [4, 6] },
  { id: "pegs", name: "Coat pegs", thick: 18, pull: 2, counts: [2, 4] },
  { id: "cupboard", name: "Cupboard", thick: 18, pull: 1.5, counts: [4] },
  { id: "rail", name: "Curtain rail", thick: 3, pull: 2, counts: [4, 6] },
];

const LENGTHS = [30, 35, 40, 45, 50, 60, 70, 80, 90, 100];

export type Fixing = Size & {
  wall: WallId;
  thing: ThingId;
  skin: number;
  thick: number;
  length: number;
  depth: number;
};

export type Advice = {
  /** False: too heavy or too risky, the drawing shows the hole we would not trust. */
  ok: boolean;
  fixing: Fixing;
  count: number;
  limit: number;
  bit: string;
  pence: number;
};

function fit(wallId: WallId, thingId: ThingId, size: Size): Fixing {
  const wall = WALLS.find((w) => w.id === wallId) ?? WALLS[0];
  const thing = THINGS.find((t) => t.id === thingId) ?? THINGS[0];
  const reach = thing.thick + wall.skin + size.plug + (size.kind === "none" ? 0 : size.screw);
  const length = size.kind === "anchor" ? 60 : (LENGTHS.find((l) => l >= reach) ?? 100);
  const tip = length - thing.thick;
  const depth = Math.ceil(Math.max(wall.skin + size.plug, tip) / 5) * 5 + 5;
  return {
    ...size,
    wall: wallId,
    thing: thingId,
    skin: wall.skin,
    thick: thing.thick,
    length,
    depth,
  };
}

export function advise(wallId: WallId, thingId: ThingId, kg: number): Advice {
  const wall = WALLS.find((w) => w.id === wallId) ?? WALLS[0];
  const thing = THINGS.find((t) => t.id === thingId) ?? THINGS[0];
  const big = wall.sizes[wall.sizes.length - 1];
  // A full cupboard never hangs on board alone.
  const banned = wallId === "board" && thingId === "cupboard";
  const most = banned
    ? 0
    : Math.floor((thing.counts[thing.counts.length - 1] * big.load) / thing.pull);
  if (!banned) {
    for (const count of thing.counts) {
      for (const size of wall.sizes) {
        if (count * size.load >= kg * thing.pull) {
          return {
            ok: true,
            fixing: fit(wallId, thingId, size),
            count,
            limit: Math.floor((count * size.load) / thing.pull),
            bit: wall.bit,
            pence: count * (size.plugPence + size.screwPence),
          };
        }
      }
    }
  }
  return {
    ok: false,
    fixing: fit(wallId, thingId, big),
    count: 0,
    limit: most,
    bit: wall.bit,
    pence: 0,
  };
}

export function plugName(f: Fixing) {
  if (f.kind === "none") return "No plug";
  if (f.kind === "anchor") return `Metal anchor M5 x ${f.plug}`;
  return `${f.kind === "knot" ? "Knot plug" : "Nylon plug"} ${f.hole} x ${f.plug}`;
}

export function screwName(f: Fixing) {
  return f.kind === "anchor" ? `M5 x ${f.length}` : `${f.screw} x ${f.length}`;
}

/* ---------- forty drawers ---------- */

export type Shape =
  | "screw"
  | "nail"
  | "bolt"
  | "nut"
  | "washer"
  | "hook"
  | "hinge"
  | "plug"
  | "disc"
  | "ring"
  | "clip"
  | "anchor"
  | "knob"
  | "spring";

export type Drawer = { name: string; size: string; pence: number; shape: Shape; use: string };

const d = (name: string, size: string, pence: number, shape: Shape, use: string): Drawer => ({
  name,
  size,
  pence,
  shape,
  use,
});

export const DRAWERS: Drawer[] = [
  d("Wood screw", "4 x 40", 4, "screw", "Brackets, battens and most small jobs in timber."),
  d("Wood screw", "4.5 x 50", 5, "screw", "Goes with the 6 mm nylon plug."),
  d("Wood screw", "5 x 60", 7, "screw", "Goes with the 8 mm nylon plug."),
  d("Wood screw", "5 x 80", 7, "screw", "For fixing through an 18 mm rail."),
  d("Brass screw", "3 x 16", 9, "screw", "Small hinges and anything that will be seen."),
  d("Drywall screw", "3.5 x 35", 3, "screw", "Holds plasterboard to a timber stud."),
  d("Nylon plug", "6 x 30", 3, "plug", "Brick and concrete. Drill 6 mm."),
  d("Nylon plug", "8 x 40", 5, "plug", "Brick and concrete. Drill 8 mm."),
  d("Knot plug", "6 x 35", 6, "plug", "Ties itself in a knot behind plasterboard."),
  d(
    "Metal anchor",
    "M5 x 52",
    45,
    "anchor",
    "Opens like an umbrella behind plasterboard. Screw included.",
  ),
  d("Round nail", "50 mm", 2, "nail", "Rough carpentry, where the head may show."),
  d("Oval nail", "40 mm", 2, "nail", "Less likely to split the wood near an end."),
  d("Panel pin", "20 mm", 1, "nail", "Thin sheet, beading and the backs of frames."),
  d("Clout nail", "30 mm", 3, "nail", "Galvanised, with a wide head for roofing felt."),
  d("Hex bolt", "M6 x 40", 14, "bolt", "Bed frames, gates and garden benches."),
  d("Hex bolt", "M8 x 60", 24, "bolt", "Heavier joints. Take two washers with it."),
  d("Coach bolt", "M8 x 90", 38, "bolt", "Smooth dome outside, nut on the inside."),
  d("Nut", "M6", 4, "nut", "Fits the M6 hex bolt."),
  d("Nut", "M8", 6, "nut", "Fits both of the M8 bolts."),
  d("Locking nut", "M6", 9, "nut", "Nylon ring inside, so it does not shake loose."),
  d("Washer", "M6", 2, "washer", "Spreads the load under a nut."),
  d("Washer", "M8", 3, "washer", "Spreads the load under a nut."),
  d("Penny washer", "M6 x 25", 8, "washer", "Extra wide, for soft or worn holes."),
  d("Tap washer", "1/2 inch", 25, "washer", "Often all a dripping tap needs."),
  d("Cup hook", "25 mm", 18, "hook", "Mugs, fairy lights and keys."),
  d("Square hook", "30 mm", 22, "hook", "Curtain wire and tools in the shed."),
  d("Picture hook", "Single pin", 30, "hook", "Small frames on sound plaster."),
  d("Screw eye", "20 mm", 12, "ring", "For picture cord on the back of a frame."),
  d("Split ring", "25 mm", 10, "ring", "The ring your keys live on."),
  d("Butt hinge", "50 mm", 95, "hinge", "One hinge. A small door takes two."),
  d("Butt hinge", "75 mm", 160, "hinge", "One hinge. An inside door takes three."),
  d("Cabinet knob", "30 mm", 240, "knob", "Zinc, with its own machine screw."),
  d("Felt pad", "22 mm", 8, "disc", "Under a chair leg. Take four."),
  d("Rubber foot", "20 mm", 20, "disc", "Stops a chopping board from walking."),
  d("Bumper dot", "10 mm", 5, "disc", "Cupboard doors that shut quietly."),
  d("Cable clip", "7 mm", 4, "clip", "Round cable along a skirting board."),
  d("Pipe clip", "15 mm", 28, "clip", "For 15 mm copper pipe."),
  d("Spring", "40 mm", 65, "spring", "Pulls a gate shut."),
  d("Hose washer", "3/4 inch", 15, "washer", "For the leak where hose meets tap."),
  d("Shelf stud", "5 mm", 12, "knob", "Four of these hold a cupboard shelf."),
];

/* ---------- keys ---------- */

export const KEYS = [
  ["Front door, cylinder", "Three minutes", 450],
  ["Mortice, the long old kind", "Six minutes", 750],
  ["Padlock, locker or shed", "Three minutes", 400],
  ["Security key", "Next day, bring the card", 1400],
] as const;

/* ---------- paint ---------- */

export const PAINTS = [
  { name: "Boiler Suit", hex: "#27476b", dark: true },
  { name: "Dust Sheet", hex: "#e4dfd3", dark: false },
  { name: "Allotment", hex: "#40604a", dark: true },
  { name: "Pencil Tin", hex: "#f2bf3d", dark: false },
  { name: "Wet Slate", hex: "#4d565c", dark: true },
  { name: "Plaster Pink", hex: "#e3b3a2", dark: false },
];

export const TINS = [
  { litres: 5, pence: 4200 },
  { litres: 2.5, pence: 2400 },
  { litres: 1, pence: 1200 },
];
export const COVER = 12;

/** Cheapest set of tins that holds enough. */
export function tinsFor(area: number, coats: number) {
  const need = (area * coats) / COVER;
  let best = { counts: [0, 0, 0], pence: Number.POSITIVE_INFINITY, litres: 0 };
  for (let a = 0; a <= 4; a++) {
    for (let b = 0; b <= 3; b++) {
      for (let c = 0; c <= 3; c++) {
        const litres = a * 5 + b * 2.5 + c;
        const pence = a * TINS[0].pence + b * TINS[1].pence + c * TINS[2].pence;
        if (litres + 1e-9 >= need && pence < best.pence)
          best = { counts: [a, b, c], pence, litres };
      }
    }
  }
  return { ...best, need };
}

/* ---------- hire ---------- */

export const TOOLS = [
  { name: "Hammer drill", note: "Two bits included", day: 1400, deposit: 5000 },
  { name: "Floor sander", note: "Sanding sheets sold singly", day: 3200, deposit: 12000 },
  { name: "Wallpaper steamer", note: "Bring rubber gloves", day: 1100, deposit: 3000 },
  { name: "Tile cutter", note: "Tiles up to 600 mm", day: 1200, deposit: 4000 },
  { name: "Step ladder, 8 tread", note: "Fits in a hatchback, just", day: 800, deposit: 3000 },
  { name: "Carpet cleaner", note: "Shampoo is £6 a bottle", day: 2200, deposit: 8000 },
];

/** Day five, six and seven are free. */
export const hirePence = (day: number, days: number) => day * Math.min(days, 4);

/* ---------- hours ---------- */

export const HOURS = [
  { day: "Monday to Friday", from: 7, to: 17.5, text: "7:00 to 17:30" },
  { day: "Saturday", from: 8, to: 16, text: "8:00 to 16:00" },
  { day: "Sunday", from: 10, to: 13, text: "10:00 to 13:00" },
];
