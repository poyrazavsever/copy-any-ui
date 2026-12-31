export type Season = "low" | "mid" | "high";

export type Car = {
  id: "city" | "electric" | "estate" | "seven" | "van";
  name: string;
  seats: string;
  boot: string;
  /** pounds a day in winter, spring and autumn, summer */
  rate: Record<Season, number>;
  paint: string;
  /** centimetres, one for one with the drawing */
  wheel: number;
  axles: [number, number];
  body: string;
  glass: string[];
  seams: string;
  handles: [number, number][];
  lights: { front: string; back: string };
  rails?: string;
};

/** Side views on one 600 x 260 sheet, ground at 250, one unit is a centimetre. */
export const cars: Car[] = [
  {
    id: "city",
    name: "City car",
    seats: "4 seats",
    boot: "two small cases",
    rate: { low: 29, mid: 34, high: 44 },
    paint: "#2f83b7",
    wheel: 29,
    axles: [178, 420],
    body: "M128 226Q119 224 119 210L121 172Q123 158 132 146L146 116Q152 103 170 101Q235 95 290 101Q308 103 322 114L366 152Q420 157 452 170Q474 179 478 200L480 214Q480 226 470 227Z",
    glass: [
      "M149 150L163 122Q167 114 177 113L229 110V150Z",
      "M239 110L286 112Q299 113 309 121L345 150H239Z",
    ],
    seams: "M234 108V214M356 152Q364 186 350 214H234",
    handles: [[250, 163]],
    lights: {
      front: "M440 176Q462 177 474 194Q452 196 440 176Z",
      back: "M120 168H132L129 192H120Z",
    },
  },
  {
    id: "electric",
    name: "Small electric",
    seats: "5 seats",
    boot: "three cases",
    rate: { low: 35, mid: 41, high: 52 },
    paint: "#f2ba2c",
    wheel: 33,
    axles: [165, 435],
    body: "M108 226Q99 224 99 208L101 172Q104 142 128 123L152 104Q164 95 184 94Q250 88 306 96Q326 99 344 111L392 144Q450 150 478 168Q496 180 499 204V214Q499 226 489 227Z",
    glass: [
      "M138 144L165 114Q171 107 183 106L239 104V144Z",
      "M249 104L300 107Q317 109 331 119L365 144H249Z",
    ],
    seams: "M244 102V214M376 146Q384 184 370 214H212Q204 176 176 170",
    handles: [
      [260, 157],
      [212, 157],
    ],
    lights: { front: "M462 170Q484 176 493 192H470Z", back: "M101 164H122L119 176H100Z" },
  },
  {
    id: "estate",
    name: "Estate",
    seats: "5 seats",
    boot: "five cases or one dog",
    rate: { low: 41, mid: 48, high: 62 },
    paint: "#ff6a1a",
    wheel: 32,
    axles: [165, 445],
    body: "M74 226Q64 224 64 208L66 178Q67 162 76 149L100 114Q106 105 120 103Q210 95 300 102Q322 104 342 116L398 150Q466 156 508 172Q530 181 534 204L535 214Q535 226 524 227Z",
    glass: [
      "M94 150L114 121Q118 115 128 114L162 112V150Z",
      "M171 111L241 109V150H171Z",
      "M251 109L296 111Q315 113 331 123L374 150H251Z",
    ],
    seams: "M246 107V214M386 152Q394 188 380 214H214Q206 178 170 168V152",
    handles: [
      [262, 163],
      [186, 163],
    ],
    lights: { front: "M488 176Q516 180 528 198H500Z", back: "M66 166H90L86 184H65Z" },
    rails: "M126 99Q210 91 296 98",
  },
  {
    id: "seven",
    name: "Seven seater",
    seats: "7 seats",
    boot: "two cases, or six with five seats",
    rate: { low: 56, mid: 66, high: 86 },
    paint: "#3c7566",
    wheel: 33,
    axles: [158, 443],
    body: "M72 226Q62 224 62 208V152Q63 133 70 118L84 91Q90 79 106 78Q210 72 310 79Q332 81 350 94L408 138Q474 146 512 164Q532 174 536 200V214Q536 226 526 227Z",
    glass: [
      "M86 136L101 101Q105 91 115 91L152 89V136Z",
      "M162 89H244V136H162Z",
      "M254 89L304 91Q322 92 336 102L380 136H254Z",
    ],
    seams: "M249 86V214M394 140Q402 184 384 214H212Q204 176 166 168V86",
    handles: [
      [266, 150],
      [180, 150],
    ],
    lights: { front: "M492 166Q518 172 530 192H502Z", back: "M62 134H78V172H62Z" },
    rails: "M112 73Q210 66 304 73",
  },
  {
    id: "van",
    name: "Van",
    seats: "3 seats",
    boot: "a sofa and its two chairs",
    rate: { low: 52, mid: 59, high: 68 },
    paint: "#fbfcfd",
    wheel: 34,
    axles: [135, 465],
    body: "M44 226Q36 225 36 214V44Q36 26 54 25H372Q400 25 418 44L478 118Q540 128 556 156Q565 172 565 200V214Q565 226 553 227Z",
    glass: ["M391 56Q401 56 409 66L459 124H379V68Q379 56 391 56Z"],
    seams: "M368 26V214H462M472 120Q428 160 424 214M212 40V214M212 122H360M212 40H368",
    handles: [
      [384, 140],
      [342, 140],
    ],
    lights: { front: "M522 142Q548 150 558 176H534Z", back: "M36 120H46V166H36Z" },
  },
];

export const places = [
  { id: "station", name: "Inverness station", fee: 0 },
  { id: "airport", name: "Inverness airport", fee: 15 },
] as const;
export type PlaceId = (typeof places)[number]["id"];

export type Extras = { second: boolean; low: boolean; seat: boolean };
export const extraPrice = { insurance: 8, low: 6, second: 5, secondMax: 25, seat: 12 };

const DAY = 86400000;
export const seasonOf = (month: number): Season =>
  month >= 6 && month <= 7
    ? "high"
    : (month >= 3 && month <= 5) || month === 8 || month === 9
      ? "mid"
      : "low";

const parse = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const addDays = (d: string, n: number) =>
  new Date(parse(d) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((parse(b) - parse(a)) / DAY);

const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekday = (d: string) => names[new Date(parse(d)).getUTCDay()] ?? "";

export type Row = { label: string; detail: string; sum: number };

/** The whole receipt. Each hire day is paid at the rate of its own season. */
export function receipt(car: Car, from: string, days: number, place: PlaceId, extras: Extras) {
  const count: Record<Season, number> = { low: 0, mid: 0, high: 0 };
  for (let i = 0; i < days; i++) count[seasonOf(new Date(parse(addDays(from, i))).getUTCMonth())]++;
  const rows: Row[] = [];
  for (const [id, name] of [
    ["low", "winter"],
    ["mid", "spring or autumn"],
    ["high", "summer"],
  ] as const)
    if (count[id])
      rows.push({
        label: `${car.name}, ${name} rate`,
        detail: `${count[id]} x £${car.rate[id]}`,
        sum: count[id] * car.rate[id],
      });
  rows.push({
    label: "Insurance",
    detail: `${days} x £${extraPrice.insurance}`,
    sum: days * extraPrice.insurance,
  });
  if (extras.low)
    rows.push({
      label: "Lower excess, £100",
      detail: `${days} x £${extraPrice.low}`,
      sum: days * extraPrice.low,
    });
  if (extras.second) {
    const sum = Math.min(days * extraPrice.second, extraPrice.secondMax);
    rows.push({
      label: "Second driver",
      detail:
        days * extraPrice.second > sum ? "never more than £25" : `${days} x £${extraPrice.second}`,
      sum,
    });
  }
  if (extras.seat) rows.push({ label: "Child seat", detail: "once", sum: extraPrice.seat });
  const fee = places.find((p) => p.id === place)?.fee ?? 0;
  if (fee) rows.push({ label: "Airport parking", detail: "once", sum: fee });
  return { rows, total: rows.reduce((a, r) => a + r.sum, 0) };
}
