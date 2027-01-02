import { type Sun, sunAt } from "./sun";

/** All lengths are in metres. In plan, y 0 is the courtyard wall and y grows towards the street. */

export type Rect = { x: number; y: number; w: number; h: number };
/** `label` is where the name goes, clear of the furniture. */
export type Room = Rect & { name: string; label: [number, number] };
/** A window: the wall it sits in, where it starts on that wall, its width, sill and head. */
export type Opening = {
  wall: "street" | "yard" | "end";
  at: number;
  w: number;
  sill: number;
  room: number;
};
export type KindId = "one" | "two" | "three";

export type Kind = {
  id: KindId;
  name: string;
  width: number;
  depth: number;
  rooms: Room[];
  openings: Opening[];
  /** The outdoor space on the street side. */
  outside: { name: string; x: number; w: number; d: number };
  /** The stair, where it cuts into the flat. */
  notch?: Rect;
};

export const HEAD = 2.4;
export const BALCONY_DEPTH = 1.4;
/** Underside of the balcony above, measured from the floor. */
const SOFFIT = 2.9;

export const kinds: Record<KindId, Kind> = {
  one: {
    id: "one",
    name: "One bedroom",
    width: 4.6,
    depth: 10.9,
    rooms: [
      { name: "Living and kitchen", x: 0, y: 5.5, w: 4.6, h: 5.4, label: [2.7, 9.3] },
      { name: "Bedroom", x: 0, y: 0, w: 4.6, h: 3.3, label: [1.35, 1.5] },
      { name: "Bath", x: 2.4, y: 3.3, w: 2.2, h: 2.2, label: [3.85, 3.95] },
      { name: "Hall", x: 0, y: 3.3, w: 2.4, h: 2.2, label: [1.5, 4.5] },
    ],
    openings: [
      { wall: "street", at: 1.1, w: 2.4, sill: 0, room: 0 },
      { wall: "yard", at: 1.4, w: 1.8, sill: 0.9, room: 1 },
    ],
    outside: { name: "Balcony", x: 0.9, w: 2.8, d: BALCONY_DEPTH },
  },
  two: {
    id: "two",
    name: "Two bedrooms",
    width: 6.4,
    depth: 10.9,
    rooms: [
      { name: "Living and kitchen", x: 0, y: 5.9, w: 6.4, h: 5, label: [3, 9.2] },
      { name: "Bedroom", x: 0, y: 0, w: 3.4, h: 3.9, label: [1.1, 3.05] },
      { name: "Bedroom", x: 3.4, y: 0, w: 3, h: 3.9, label: [5.35, 2.95] },
      { name: "Bath", x: 0, y: 3.9, w: 2.5, h: 2, label: [0.9, 4.5] },
      { name: "Hall", x: 2.5, y: 3.9, w: 3.9, h: 2, label: [4.2, 5] },
    ],
    openings: [
      { wall: "street", at: 1, w: 2.4, sill: 0, room: 0 },
      { wall: "street", at: 4.5, w: 1.2, sill: 0.9, room: 0 },
      { wall: "yard", at: 0.9, w: 1.6, sill: 0.9, room: 1 },
      { wall: "yard", at: 4.1, w: 1.6, sill: 0.9, room: 2 },
    ],
    outside: { name: "Balcony", x: 0.5, w: 3.4, d: BALCONY_DEPTH },
  },
  three: {
    id: "three",
    name: "Three bedrooms",
    width: 11.9,
    depth: 9,
    rooms: [
      { name: "Living and kitchen", x: 0, y: 5, w: 8.5, h: 4, label: [4.3, 7.9] },
      { name: "Bedroom", x: 0, y: 0, w: 4.9, h: 3.2, label: [1.4, 1.5] },
      { name: "Bedroom", x: 7.3, y: 0, w: 4.6, h: 3, label: [8.7, 1.4] },
      { name: "Bedroom", x: 8.5, y: 5, w: 3.4, h: 4, label: [10.2, 8.45] },
      { name: "Bath", x: 0, y: 3.2, w: 2.6, h: 1.8, label: [0.95, 3.72] },
      { name: "Hall", x: 2.6, y: 3.2, w: 2.3, h: 1.8, label: [3.5, 4.1] },
      { name: "Hall", x: 7.3, y: 3, w: 2.2, h: 2, label: [8.3, 4.05] },
      { name: "Bath", x: 9.5, y: 3, w: 2.4, h: 2, label: [11, 3.65] },
    ],
    openings: [
      { wall: "street", at: 0.8, w: 3.2, sill: 0, room: 0 },
      { wall: "street", at: 4.8, w: 3, sill: 0, room: 0 },
      { wall: "street", at: 9.3, w: 1.8, sill: 0, room: 3 },
      { wall: "end", at: 6, w: 1.8, sill: 0.9, room: 0 },
      { wall: "yard", at: 1.6, w: 1.8, sill: 0.9, room: 1 },
      { wall: "yard", at: 8.7, w: 1.8, sill: 0.9, room: 2 },
    ],
    outside: { name: "Terrace", x: 0, w: 11.9, d: 1.9 },
    notch: { x: 4.9, y: 0, w: 2.4, h: 5 },
  },
};

export const areaOf = (r: { w: number; h: number }) => r.w * r.h;
export const sizeOf = (kind: Kind) =>
  Math.round(kind.width * kind.depth - (kind.notch ? areaOf(kind.notch) : 0));
export const bedroomsOf = (kind: Kind) => kind.rooms.filter((r) => r.name === "Bedroom").length;

export type Status = "free" | "reserved" | "sold";
export type Flat = {
  id: number;
  floor: number;
  kind: Kind;
  status: Status;
  price: number;
  /** Where the flat starts on the front, from the left end of the house. */
  x: number;
  /** Flats right of the middle are mirrored. */
  mirrored: boolean;
};

const flat = (
  id: number,
  floor: number,
  kind: KindId,
  status: Status,
  price: number,
  x: number,
  mirrored = false,
): Flat => ({ id, floor, kind: kinds[kind], status, price, x, mirrored });

export const flats: Flat[] = [
  flat(1, 1, "two", "sold", 312000, 0),
  flat(2, 1, "one", "free", 238000, 8.8),
  flat(3, 1, "one", "sold", 238000, 13.4, true),
  flat(4, 1, "two", "free", 312000, 20.4, true),
  flat(5, 2, "two", "free", 324000, 0),
  flat(6, 2, "one", "sold", 246000, 8.8),
  flat(7, 2, "one", "free", 246000, 13.4, true),
  flat(8, 2, "two", "sold", 324000, 20.4, true),
  flat(9, 3, "two", "sold", 338000, 0),
  flat(10, 3, "one", "free", 255000, 8.8),
  flat(11, 3, "one", "reserved", 255000, 13.4, true),
  flat(12, 3, "two", "free", 338000, 20.4, true),
  flat(13, 4, "three", "sold", 468000, 1.5),
  flat(14, 4, "three", "free", 475000, 13.4, true),
];

export const freeFlats = flats.filter((f) => f.status === "free");
export const flatById = (id: number) => flats.find((f) => f.id === id) ?? flats[0];

export const floorNames = ["Ground", "First", "Second", "Third", "Top"];
export const statusWords: Record<Status, string> = {
  free: "Free",
  reserved: "Reserved",
  sold: "Sold",
};

export const pounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

/** From the left end of the flat as seen from the street. */
export const placed = (f: Flat, x: number, w: number) => (f.mirrored ? f.kind.width - x - w : x);

/* Money */

export const LOAN_YEARS = 30;
export const LOAN_RATE = 4.8;
export const SERVICE_PER_M2 = 2.4;
export const RESERVATION = 1000;

export function monthly(f: Flat, deposit: number) {
  const loan = f.price * (1 - deposit / 100);
  const rate = LOAN_RATE / 1200;
  const mortgage = Math.round((loan * rate) / (1 - (1 + rate) ** (-LOAN_YEARS * 12)));
  const service = Math.round(sizeOf(f.kind) * SERVICE_PER_M2);
  return { loan, mortgage, service, total: mortgage + service };
}

/* Sun */

export type Point = [number, number];

/** The houses over the street hide a low sun from the lower floors. */
function hidden(f: Flat, sun: Sun) {
  const eye = 3.9 + 3.1 * (f.floor - 1) + 1.2;
  return sun.altitude < (Math.atan2(10.5 - eye, 15) * 180) / Math.PI;
}

/** The patch of sun one window throws on the floor, as four corners, or nothing. */
export function patch(f: Flat, o: Opening, sun: Sun): Point[] | null {
  if (sun.altitude < 2) return null;
  const { width, depth } = f.kind;
  const endIsLeft = !f.mirrored;
  const facing =
    o.wall === "street" ? sun.y : o.wall === "yard" ? -sun.y : endIsLeft ? -sun.x : sun.x;
  if (facing < 0.06) return null;
  let head = HEAD;
  if (o.wall === "street") {
    if (hidden(f, sun)) return null;
    if (o.sill === 0 && f.floor < 3)
      head = Math.min(head, SOFFIT - (BALCONY_DEPTH * sun.slope) / facing);
  }
  if (head - o.sill < 0.1) return null;
  const at = o.wall === "end" ? o.at : placed(f, o.at, o.w);
  const wall = o.wall === "street" ? depth : o.wall === "yard" ? 0 : endIsLeft ? 0 : width;
  const ends: [Point, Point] =
    o.wall === "end"
      ? [
          [wall, at],
          [wall, at + o.w],
        ]
      : [
          [at, wall],
          [at + o.w, wall],
        ];
  const move = ([x, y]: Point, height: number): Point => [
    x - (sun.x * height) / sun.slope,
    y - (sun.y * height) / sun.slope,
  ];
  return [move(ends[0], o.sill), move(ends[1], o.sill), move(ends[1], head), move(ends[0], head)];
}

/** Stretches of the day with direct sun in the living room or in any bedroom. */
export function sunHours(f: Flat, living: boolean): [number, number][] {
  const openings = f.kind.openings.filter(
    (o) => (f.kind.rooms[o.room].name !== "Bedroom") === living,
  );
  const spans: [number, number][] = [];
  for (let h = 6; h < 22; h += 0.25) {
    const sun = sunAt(h + 0.125);
    if (!openings.some((o) => patch(f, o, sun))) continue;
    const last = spans.at(-1);
    if (last && last[1] === h) last[1] = h + 0.25;
    else spans.push([h, h + 0.25]);
  }
  return spans;
}
