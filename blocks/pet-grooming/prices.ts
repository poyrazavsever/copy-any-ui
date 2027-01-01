export const SIZES = [
  {
    name: "Small",
    upTo: "up to 7 kg",
    like: "a terrier or a dachshund",
    wash: 26,
    trim: 14,
    washMin: 40,
    trimMin: 25,
  },
  {
    name: "Medium",
    upTo: "7 to 15 kg",
    like: "a cocker spaniel",
    wash: 32,
    trim: 18,
    washMin: 55,
    trimMin: 30,
  },
  {
    name: "Large",
    upTo: "15 to 28 kg",
    like: "a collie or a labrador",
    wash: 40,
    trim: 22,
    washMin: 65,
    trimMin: 35,
  },
  {
    name: "Extra large",
    upTo: "28 to 45 kg",
    like: "a shepherd",
    wash: 50,
    trim: 28,
    washMin: 80,
    trimMin: 40,
  },
  {
    name: "Giant",
    upTo: "over 45 kg",
    like: "a Newfoundland",
    wash: 62,
    trim: 34,
    washMin: 95,
    trimMin: 45,
  },
] as const;

export const COATS = [
  { id: "smooth", name: "Smooth", note: "Short and flat, dries fast", price: 0, min: 0 },
  { id: "wire", name: "Wiry", note: "Rough on top, soft below", price: 6, min: 10 },
  { id: "double", name: "Double", note: "Thick undercoat that sheds", price: 8, min: 15 },
  { id: "curly", name: "Curly", note: "Keeps growing, knots easily", price: 10, min: 20 },
] as const;

export const EXTRAS = [
  { id: "nails", name: "Nails", price: 6, min: 10 },
  { id: "ears", name: "Ears", price: 5, min: 5 },
  { id: "teeth", name: "Teeth", price: 8, min: 10 },
] as const;

export const SERVICES = [
  { id: "trim", name: "Wash and trim" },
  { id: "wash", name: "Just a wash" },
  { id: "nails", name: "Nails only" },
] as const;

export type Service = (typeof SERVICES)[number]["id"];
export type Coat = (typeof COATS)[number]["id"];
export type Extra = (typeof EXTRAS)[number]["id"];

export const NAILS_ONLY = { price: 12, min: 15 };

export type Choice = { service: Service; size: number; coat: Coat; extras: Extra[] };

export function quote({ service, size, coat, extras }: Choice) {
  if (service === "nails") return { ...NAILS_ONLY };
  const dog = SIZES[size];
  const hair = COATS.find((c) => c.id === coat) ?? COATS[0];
  let price = dog.wash + hair.price;
  let min = dog.washMin + hair.min;
  if (service === "trim") {
    price += dog.trim;
    min += dog.trimMin;
  }
  for (const e of EXTRAS) {
    if (!extras.includes(e.id)) continue;
    price += e.price;
    min += e.min;
  }
  return { price, min };
}

/* Free stretches of the week, in minutes after midnight. */
export const WEEK = [
  {
    day: "Tuesday",
    date: "9 March",
    free: [
      [510, 720],
      [840, 960],
    ],
  },
  {
    day: "Wednesday",
    date: "10 March",
    free: [
      [600, 720],
      [780, 990],
    ],
  },
  { day: "Thursday", date: "11 March", free: [[510, 630]] },
  {
    day: "Friday",
    date: "12 March",
    free: [
      [510, 720],
      [810, 990],
    ],
  },
  { day: "Saturday", date: "13 March", free: [[570, 780]] },
] as const;

/* A start is offered only when the whole visit fits before the next dog. */
export function starts(day: number, min: number) {
  const out: number[] = [];
  for (const [from, to] of WEEK[day].free) for (let t = from; t + min <= to; t += 60) out.push(t);
  return out;
}

export const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

export function long(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
