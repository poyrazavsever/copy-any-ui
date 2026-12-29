/**
 * Everything that can be counted: furniture, vans, the packing and the price.
 * One drawing unit is one centimetre. A bay is 2 m deep, so a piece is drawn smaller
 * until its area times 2 m equals its real volume. A full picture is a full van.
 */

export const BAY_DEPTH = 200;

export type RoomId = "living" | "bedroom" | "kitchen" | "study";

export type KindId =
  | "sofa"
  | "armchair"
  | "bookcase"
  | "tv"
  | "coffee"
  | "sideboard"
  | "double"
  | "single"
  | "wardrobe"
  | "chest"
  | "bedside"
  | "mirror"
  | "fridge"
  | "washer"
  | "table"
  | "chair"
  | "cupboards"
  | "plant"
  | "desk"
  | "officechair"
  | "bike"
  | "suitcase"
  | "books"
  | "box";

export type Kind = {
  room: RoomId;
  name: string;
  many: string;
  /** Width, height and depth in cm. Missing when only the contents travel. */
  size?: [number, number, number];
  /** Boxes that its contents fill. */
  boxes: number;
};

export const ROOMS: { id: RoomId; name: string }[] = [
  { id: "living", name: "Living room" },
  { id: "bedroom", name: "Bedroom" },
  { id: "kitchen", name: "Kitchen" },
  { id: "study", name: "Study and hall" },
];

export const KINDS: Record<KindId, Kind> = {
  sofa: { room: "living", name: "Sofa", many: "sofas", size: [200, 82, 90], boxes: 0 },
  armchair: { room: "living", name: "Armchair", many: "armchairs", size: [85, 88, 85], boxes: 0 },
  bookcase: { room: "living", name: "Bookcase", many: "bookcases", size: [80, 190, 30], boxes: 5 },
  sideboard: {
    room: "living",
    name: "Sideboard",
    many: "sideboards",
    size: [150, 78, 45],
    boxes: 3,
  },
  tv: { room: "living", name: "TV and stand", many: "TVs", size: [130, 100, 40], boxes: 0 },
  coffee: {
    room: "living",
    name: "Coffee table",
    many: "coffee tables",
    size: [100, 42, 60],
    boxes: 0,
  },
  double: {
    room: "bedroom",
    name: "Double bed",
    many: "double beds",
    size: [200, 95, 65],
    boxes: 0,
  },
  single: {
    room: "bedroom",
    name: "Single bed",
    many: "single beds",
    size: [200, 90, 40],
    boxes: 0,
  },
  wardrobe: {
    room: "bedroom",
    name: "Wardrobe",
    many: "wardrobes",
    size: [120, 200, 60],
    boxes: 3,
  },
  chest: {
    room: "bedroom",
    name: "Chest of drawers",
    many: "chests of drawers",
    size: [90, 95, 48],
    boxes: 2,
  },
  bedside: {
    room: "bedroom",
    name: "Bedside table",
    many: "bedside tables",
    size: [45, 55, 40],
    boxes: 0,
  },
  mirror: {
    room: "bedroom",
    name: "Tall mirror",
    many: "tall mirrors",
    size: [60, 160, 15],
    boxes: 0,
  },
  fridge: {
    room: "kitchen",
    name: "Fridge freezer",
    many: "fridge freezers",
    size: [60, 180, 65],
    boxes: 0,
  },
  washer: {
    room: "kitchen",
    name: "Washing machine",
    many: "washing machines",
    size: [60, 85, 60],
    boxes: 0,
  },
  table: {
    room: "kitchen",
    name: "Dining table",
    many: "dining tables",
    size: [140, 75, 35],
    boxes: 0,
  },
  chair: {
    room: "kitchen",
    name: "Dining chair",
    many: "dining chairs",
    size: [45, 90, 50],
    boxes: 0,
  },
  cupboards: { room: "kitchen", name: "Full cupboards", many: "sets of full cupboards", boxes: 8 },
  plant: { room: "kitchen", name: "Big plant", many: "big plants", size: [60, 120, 60], boxes: 0 },
  desk: { room: "study", name: "Desk", many: "desks", size: [140, 75, 65], boxes: 2 },
  officechair: {
    room: "study",
    name: "Office chair",
    many: "office chairs",
    size: [65, 105, 65],
    boxes: 0,
  },
  bike: { room: "study", name: "Bicycle", many: "bicycles", size: [170, 100, 50], boxes: 0 },
  suitcase: { room: "study", name: "Suitcase", many: "suitcases", size: [50, 75, 28], boxes: 0 },
  books: { room: "study", name: "Shelf of books", many: "shelves of books", boxes: 2 },
  box: { room: "study", name: "One more box", many: "extra boxes", boxes: 1 },
};

export const KIND_IDS = Object.keys(KINDS) as KindId[];

/** Our everyday box, in cm. */
export const BOX_SIZE: [number, number, number] = [46, 46, 47];

export type Van = {
  id: "short" | "long" | "lorry";
  name: string;
  /** Cubic metres of the empty bay. */
  holds: number;
  /** What we plan for: furniture has legs, so nobody fills a van to the last litre. */
  plan: number;
  length: number;
  height: number;
  crew: number;
  /** Pounds an hour for the van and its crew. */
  rate: number;
};

export const VANS: Van[] = [
  {
    id: "short",
    name: "Short van",
    holds: 10,
    plan: 7.5,
    length: 286,
    height: 175,
    crew: 2,
    rate: 72,
  },
  {
    id: "long",
    name: "Long van",
    holds: 20,
    plan: 16,
    length: 435,
    height: 230,
    crew: 2,
    rate: 84,
  },
  { id: "lorry", name: "Lorry", holds: 35, plan: 28, length: 648, height: 270, crew: 3, rate: 118 },
];

export type Entry = { id: string; kind: KindId };
export type Piece = { id: string; entry: string; kind: KindId; w: number; h: number };
export type Placed = Piece & { x: number; y: number };
export type Load = { van: Van; pieces: Placed[]; volume: number; boxes: number };

const cubic = ([w, h, d]: [number, number, number]) => (w * h * d) / 1e6;

export function drawnSize(size: [number, number, number]) {
  const k = Math.sqrt(size[2] / BAY_DEPTH);
  return { w: size[0] * k, h: size[1] * k, k };
}

export function kindVolume(id: KindId) {
  const kind = KINDS[id];
  return (kind.size ? cubic(kind.size) : 0) + kind.boxes * cubic(BOX_SIZE);
}

function piecesOf(entries: Entry[]): Piece[] {
  const box = drawnSize(BOX_SIZE);
  return entries.flatMap(({ id, kind }) => {
    const { size, boxes } = KINDS[kind];
    const list: Piece[] = [];
    if (size) {
      const { w, h } = drawnSize(size);
      list.push({ id, entry: id, kind, w, h });
    }
    for (let i = 0; i < boxes; i++) {
      list.push({ id: `${id}-${i}`, entry: id, kind: "box", w: box.w, h: box.h });
    }
    return list;
  });
}

const EPS = 0.01;

/**
 * Each piece takes the lowest spot that carries it, a little closer to the cab when in doubt.
 * A piece that already stood somewhere (`old`) stays close to that place.
 */
export function pack(
  pieces: Piece[],
  length: number,
  height: number,
  old?: Map<string, Placed>,
): Placed[] | null {
  const placed: Placed[] = [];
  for (const p of pieces) {
    const home = old?.get(p.id)?.x;
    const xs = new Set([0, length - p.w]);
    if (home !== undefined) xs.add(home);
    for (const q of placed) {
      xs.add(q.x + q.w);
      xs.add(q.x - p.w);
    }
    let best: { x: number; y: number; score: number } | null = null;
    for (const x of xs) {
      if (x < -EPS || x > length - p.w + EPS) continue;
      const column = placed.filter((q) => q.x < x + p.w - EPS && q.x + q.w > x + EPS);
      const levels = [0, ...column.map((q) => q.y + q.h)].sort((a, b) => a - b);
      for (const y of levels) {
        if (y + p.h > height + EPS) break;
        if (column.some((q) => q.y < y + p.h - EPS && q.y + q.h > y + EPS)) continue;
        if (y > 0) {
          let carried = 0;
          for (const q of column) {
            if (Math.abs(q.y + q.h - y) < 1) {
              carried += Math.min(q.x + q.w, x + p.w) - Math.max(q.x, x);
            }
          }
          if (carried < p.w * 0.62) continue;
        }
        const score = y + (home === undefined ? x * 0.1 : Math.abs(x - home) * 1.2);
        if (!best || score < best.score) best = { x, y, score };
        break;
      }
    }
    if (!best) return null;
    placed.push({ ...p, x: Math.max(0, best.x), y: best.y });
  }
  return placed;
}

/**
 * The smallest van that takes the list, or null when even the lorry is too small.
 * With the load of a moment ago, what stays only slides into the gaps, from the floor upwards.
 */
export function planLoad(entries: Entry[], before?: Load): Load | null {
  const pieces = piecesOf(entries);
  const old = new Map(before?.pieces.map((p) => [p.id, p]));
  const stays = pieces
    .filter((p) => old.has(p.id))
    .sort((a, b) => {
      const p = old.get(a.id) as Placed;
      const q = old.get(b.id) as Placed;
      return p.y - q.y || p.x - q.x;
    });
  const settled = [...stays, ...pieces.filter((p) => !old.has(p.id))];
  const volume = entries.reduce((sum, e) => sum + kindVolume(e.kind), 0);
  const boxes = entries.reduce((sum, e) => sum + KINDS[e.kind].boxes, 0);
  for (const van of VANS) {
    if (volume > van.plan) continue;
    const placed =
      (stays.length ? pack(settled, van.length, van.height, old) : null) ??
      pack(pieces, van.length, van.height) ??
      pack(
        [...pieces].sort((a, b) => b.w * b.h - a.w * a.h),
        van.length,
        van.height,
      );
    if (placed) return { van, pieces: placed, volume, boxes };
  }
  return null;
}

/* ---------- presets ---------- */

const times = (kind: KindId, n: number) => Array.from({ length: n }, () => kind);

export const PRESETS: { id: string; name: string; kinds: KindId[] }[] = [
  {
    id: "studio",
    name: "Studio",
    kinds: [
      "double",
      "wardrobe",
      "armchair",
      "table",
      ...times("chair", 2),
      "tv",
      "cupboards",
      "suitcase",
      "plant",
    ],
  },
  {
    id: "one",
    name: "One bedroom",
    kinds: [
      "wardrobe",
      "sofa",
      "fridge",
      "double",
      "bookcase",
      "armchair",
      "washer",
      "sideboard",
      "desk",
      "chest",
      "tv",
      "table",
      "bike",
      "coffee",
      ...times("chair", 4),
      "officechair",
      "cupboards",
      ...times("bedside", 2),
      "plant",
      "suitcase",
    ],
  },
  {
    id: "two",
    name: "Two bedrooms",
    kinds: [
      ...times("wardrobe", 2),
      "sofa",
      "fridge",
      "double",
      "single",
      ...times("bookcase", 2),
      ...times("armchair", 2),
      "washer",
      "sideboard",
      "desk",
      ...times("chest", 2),
      "tv",
      "table",
      ...times("bike", 2),
      "coffee",
      ...times("chair", 6),
      "officechair",
      ...times("cupboards", 2),
      ...times("bedside", 3),
      "mirror",
      ...times("plant", 2),
      ...times("suitcase", 3),
      ...times("books", 2),
    ],
  },
];

export const START: Entry[] = PRESETS[1].kinds.map((kind, i) => ({ id: `s${i}`, kind }));

/* ---------- price ---------- */

export type End = { floor: number; lift: boolean };

export const PRICE = {
  /** Person-minutes to load and unload one cubic metre. */
  handling: 26,
  /** Person-minutes to wrap and pack one box. */
  packing: 10,
  drive: 45,
  stairs: 18,
  lift: 15,
  drag: 0.2,
  storage: 2.4,
};

const five = (minutes: number) => Math.ceil(minutes / 5) * 5;

export function endPrice({ floor, lift }: End) {
  if (floor === 0) return 0;
  return lift ? PRICE.lift : floor * PRICE.stairs;
}

export type Quote = {
  pack: number;
  load: number;
  drive: number;
  unload: number;
  cost: { pack: number; handling: number; drive: number; from: number; to: number; drag: number };
  low: number;
  high: number;
  storageWeek: number;
};

export function quoteFor(load: Load, wePack: boolean, from: End, to: End): Quote {
  const { van, volume, boxes } = load;
  const some = volume > 0;
  const pack = wePack ? five((boxes * PRICE.packing) / van.crew) : 0;
  const handling = (volume * PRICE.handling) / van.crew;
  const loadTime = five(handling * 0.55);
  const unload = five(handling * 0.45);
  const drive = some ? PRICE.drive : 0;
  const money = (minutes: number) => Math.round((minutes / 60) * van.rate);
  const cost = {
    pack: money(pack),
    handling: money(loadTime + unload),
    drive: money(drive),
    from: some ? endPrice(from) : 0,
    to: some ? endPrice(to) : 0,
    drag: 0,
  };
  const clock = cost.pack + cost.handling + cost.drive;
  cost.drag = Math.round(clock * PRICE.drag);
  const low = clock + cost.from + cost.to;
  return {
    pack,
    load: loadTime,
    drive,
    unload,
    cost,
    low,
    high: low + cost.drag,
    storageWeek: Math.round(Math.ceil(volume) * PRICE.storage),
  };
}

/* ---------- box shop ---------- */

export type ProductId = "everyday" | "book" | "robe" | "paper" | "tape";
export type Basket = Record<ProductId, number>;

export const PRODUCTS: { id: ProductId; name: string; note: string; price: number }[] = [
  { id: "robe", name: "Wardrobe box", note: "50 × 46 × 100 cm, with a rail", price: 9.5 },
  { id: "everyday", name: "Everyday box", note: "46 × 46 × 47 cm, for most things", price: 2.8 },
  { id: "book", name: "Book box", note: "35 × 35 × 33 cm, so you can lift it", price: 2.1 },
  { id: "paper", name: "Wrapping paper", note: "5 kg, wraps about 25 boxes", price: 8 },
  { id: "tape", name: "Tape", note: "66 m, closes about 12 boxes", price: 2.4 },
];

export const EMPTY_BASKET: Basket = { robe: 0, everyday: 0, book: 0, paper: 0, tape: 0 };
export const BUNDLE_FROM = 10;
export const BUNDLE_OFF = 0.15;

export function bundleFor(boxes: number): Basket {
  const everyday = Math.ceil(boxes * 0.6);
  return {
    robe: 0,
    everyday,
    book: boxes - everyday,
    paper: Math.ceil(boxes / 25),
    tape: Math.ceil(boxes / 12),
  };
}

export function basketSums(basket: Basket) {
  const pence = PRODUCTS.reduce((sum, p) => sum + basket[p.id] * Math.round(p.price * 100), 0);
  const boxes = basket.everyday + basket.book + basket.robe;
  const off = boxes >= BUNDLE_FROM ? Math.round(pence * BUNDLE_OFF) : 0;
  return { full: pence / 100, off: off / 100, total: (pence - off) / 100, boxes };
}

/* ---------- words ---------- */

export const pounds = (n: number) =>
  `£${Number.isInteger(n) ? n.toLocaleString("en-GB") : n.toFixed(2)}`;

export const metres = (n: number) => n.toFixed(1);

export function clock(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function hours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h} h` : "", m || !h ? `${m} min` : ""].filter(Boolean).join(" ");
}

export function floorName(floor: number) {
  return ["Ground", "1st", "2nd", "3rd", "4th", "5th"][floor];
}

export function countKinds(entries: Entry[]) {
  const counts = {} as Record<KindId, number>;
  for (const id of KIND_IDS) counts[id] = 0;
  for (const e of entries) counts[e.kind]++;
  return counts;
}

export function inWords(kind: KindId, n: number) {
  const { name, many } = KINDS[kind];
  if (kind === "box") return n === 1 ? "1 extra box" : `${n} extra boxes`;
  if (n > 1) return `${n} ${many}`;
  if (kind === "cupboards") return "1 set of full cupboards";
  return `1 ${name.startsWith("TV") ? name : name.toLowerCase()}`;
}
