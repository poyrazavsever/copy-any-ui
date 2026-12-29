/** Kürek: the menu, the two ovens and the sums. Change the shop here. */

export type Filling = "kiymali" | "kasarli" | "yumurtali" | "ispanakli" | "sucuklu" | "karisik";
export type BranchId = "ferry" | "kiln";

export type Pide = {
  id: Filling;
  name: string;
  plain: string;
  inside: string;
  pence: number;
  pieces: number;
};

export const PIDES: Pide[] = [
  {
    id: "kiymali",
    name: "Kıymalı",
    plain: "Minced meat",
    inside: "Beef and lamb mince, tomato, green pepper, parsley.",
    pence: 950,
    pieces: 8,
  },
  {
    id: "kasarli",
    name: "Kaşarlı",
    plain: "Cheese",
    inside: "Kaşar cheese, nothing else, baked until it blisters.",
    pence: 850,
    pieces: 8,
  },
  {
    id: "yumurtali",
    name: "Yumurtalı",
    plain: "Egg",
    inside: "Two eggs cracked over cheese in the last two minutes.",
    pence: 900,
    pieces: 6,
  },
  {
    id: "ispanakli",
    name: "Ispanaklı",
    plain: "Spinach",
    inside: "Spinach, onion and crumbled white cheese.",
    pence: 880,
    pieces: 8,
  },
  {
    id: "sucuklu",
    name: "Sucuklu",
    plain: "Spiced sausage",
    inside: "Garlicky beef sausage in slices, over cheese.",
    pence: 980,
    pieces: 8,
  },
  {
    id: "karisik",
    name: "Karışık",
    plain: "Mixed",
    inside: "Mince, sausage, cheese and peppers, with an egg in the middle.",
    pence: 1080,
    pieces: 10,
  },
];

export const LAHMACUN = { id: "lahmacun", name: "Lahmacun", pence: 450 };

export type Side = { id: string; name: string; note: string; pence: number };

export const DRINKS: Side[] = [
  { id: "ayran", name: "Ayran", note: "Yoghurt, water and salt, whisked to a foam", pence: 280 },
  { id: "salgam", name: "Şalgam", note: "Sour purple carrot juice, mild or hot", pence: 260 },
  { id: "soda", name: "Mineral water", note: "Cold, with a slice of lemon", pence: 180 },
];

export const SALADS: Side[] = [
  { id: "coban", name: "Shepherd’s salad", note: "Tomato, cucumber, onion, parsley", pence: 480 },
  {
    id: "walnut",
    name: "Walnut salad",
    note: "Chopped tomato, walnuts, pomegranate syrup",
    pence: 580,
  },
  { id: "pickles", name: "Pickled peppers", note: "Long, green and sharp", pence: 250 },
];

export type Branch = {
  id: BranchId;
  name: string;
  address: string;
  phone: string;
  tel: string;
  seats: string;
  parking: string;
  /** Full oven rounds already waiting. */
  ahead: number;
};

export const BRANCHES: Branch[] = [
  {
    id: "ferry",
    name: "Ferry Steps",
    address: "12 Ferry Steps, Brackwater",
    phone: "01632 960648",
    tel: "+441632960648",
    seats: "38 inside, 16 on the quay",
    parking: "None. Park at the harbour, 3 minutes on foot",
    ahead: 1,
  },
  {
    id: "kiln",
    name: "Kiln Yard",
    address: "3 Kiln Yard, Brackwater",
    phone: "01632 960649",
    tel: "+441632960649",
    seats: "A bench and a shelf, mostly pickup",
    parking: "Four bays at the door, 15 minutes free",
    ahead: 0,
  },
];

export const HOURS = "11:30 to 22:00";
export const BAKE = 6;
export const SHAPE = 4;
export const OVEN_PLACES = 6;

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const pideOf = (id: Filling) => PIDES.find((p) => p.id === id) ?? PIDES[0];
export const halfPence = (a: Filling, b: Filling) => Math.max(pideOf(a).pence, pideOf(b).pence);

export function minutesFor(places: number, branch: Branch) {
  const rounds = Math.ceil(places / OVEN_PLACES);
  const wait = rounds ? branch.ahead * BAKE : 0;
  const shape = rounds ? SHAPE : 0;
  const fire = rounds * BAKE;
  return { wait, shape, fire, total: wait + shape + fire };
}

/* ---------- football tray ---------- */

export const TRAY_BOAT = 900;
export const TRAY_PIECES = 8;
export const KICK_OFFS = ["17:30", "19:45", "20:00"] as const;
export type KickOff = (typeof KICK_OFFS)[number];
export type Tray = { people: number; meat: boolean; kick: KickOff };

export const trayBoats = (people: number) => Math.ceil((people * 6) / TRAY_PIECES);

const shift = (time: string, by: number) => {
  const [h, m] = time.split(":").map(Number);
  const t = h * 60 + m + by;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export function trayTimes({ people, kick }: Tray) {
  const pickup = shift(kick, -20);
  const rounds = Math.ceil(trayBoats(people) / OVEN_PLACES);
  return { fire: shift(pickup, -rounds * BAKE), pickup, kick };
}

/* ---------- the oven line ---------- */

export const LINE: { name: string; who: string }[] = [
  { name: "Kaşarlı", who: "Table 4" },
  { name: "Kıymalı", who: "Pickup, Ines" },
  { name: "Karışık", who: "Table 9" },
  { name: "Ispanaklı", who: "Pickup, Tom" },
  { name: "Sucuklu", who: "Table 2" },
  { name: "Kıymalı", who: "Table 2" },
  { name: "Yumurtalı", who: "Pickup, Dilek" },
];
export const FIRST_OUT = 48;
export const LINE_GAP = 87;
