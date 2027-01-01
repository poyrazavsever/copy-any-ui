/** The only table on the page. Every sentence, bar and drawing is made from it. */
export type Laptop = {
  id: string;
  name: string;
  /** Closed size in millimetres. The drawings use these too. */
  width: number;
  depth: number;
  thick: number;
  /** Screen diagonal in inches, always 16 by 10. */
  screen: number;
  grams: number;
  /** Hours of reading and writing on one charge. */
  battery: number;
  /** Seconds to export a ten-minute film. */
  exportTime: number;
  /** Decibels under load, half a metre away. */
  noise: number;
  nits: number;
  price: number;
  memory: Option[];
  storage: Option[];
  facts: Record<FactId, string>;
  look: { body: string; edge: string; wall: [string, string, string] };
};
export type Option = { name: string; extra: number };
export type FactId = "usb" | "card" | "touch" | "keys" | "camera" | "jack" | "wifi" | "guarantee";

export const FACTS: Record<FactId, string> = {
  usb: "USB-C",
  card: "Card reader",
  touch: "Touch screen",
  keys: "Lit keyboard",
  camera: "Camera",
  jack: "Headphone socket",
  wifi: "Wi-Fi",
  guarantee: "Guarantee",
};

const common = { keys: "Yes", camera: "1080p", jack: "Yes", guarantee: "3 years" };
const GB16 = { name: "16 GB", extra: 0 };
const GB32 = { name: "32 GB", extra: 180 };
const GB64 = { name: "64 GB", extra: 420 };
const HALF = { name: "512 GB", extra: 0 };
const TB1 = { name: "1 TB", extra: 110 };
const TB2 = { name: "2 TB", extra: 290 };

export const LAPTOPS: Laptop[] = [
  {
    id: "nib",
    name: "Nib 13",
    width: 297,
    depth: 210,
    thick: 12,
    screen: 13.3,
    grams: 980,
    battery: 14,
    exportTime: 570,
    noise: 24,
    nits: 400,
    price: 1049,
    memory: [GB16],
    storage: [HALF, TB1],
    facts: { ...common, usb: "2 ports", card: "No", touch: "No", wifi: "6E" },
    look: { body: "#f3f4f6", edge: "#c3c8d0", wall: ["#ff7a59", "#ffc9a8", "#c93a2b"] },
  },
  {
    id: "fathom",
    name: "Fathom 14",
    width: 312,
    depth: 221,
    thick: 15,
    screen: 14,
    grams: 1240,
    battery: 21,
    exportTime: 420,
    noise: 28,
    nits: 500,
    price: 1299,
    memory: [GB16, GB32],
    storage: [HALF, TB1, TB2],
    facts: { ...common, usb: "3 ports", card: "No", touch: "No", wifi: "7" },
    look: { body: "#353b46", edge: "#1e222a", wall: ["#0f7f8c", "#8fd8cf", "#0a4954"] },
  },
  {
    id: "brisk",
    name: "Brisk 14",
    width: 314,
    depth: 226,
    thick: 18,
    screen: 14.2,
    grams: 1620,
    battery: 12,
    exportTime: 215,
    noise: 41,
    nits: 600,
    price: 1549,
    memory: [GB16, GB32, GB64],
    storage: [HALF, TB1, TB2],
    facts: { ...common, usb: "3 ports", card: "Yes", touch: "No", wifi: "7" },
    look: { body: "#9fa6b2", edge: "#747c8a", wall: ["#2b2f86", "#b9a7f5", "#16184f"] },
  },
  {
    id: "meadow",
    name: "Meadow 15",
    width: 344,
    depth: 238,
    thick: 16,
    screen: 15.3,
    grams: 1480,
    battery: 18,
    exportTime: 480,
    noise: 26,
    nits: 400,
    price: 899,
    memory: [GB16, GB32],
    storage: [HALF, TB1],
    facts: { ...common, usb: "2 ports", card: "No", touch: "Yes", wifi: "6E" },
    look: { body: "#dfe3e0", edge: "#aeb6b0", wall: ["#3f8f4f", "#d6ec9a", "#1f5636"] },
  },
  {
    id: "plateau",
    name: "Plateau 15",
    width: 357,
    depth: 239,
    thick: 17,
    screen: 15.6,
    grams: 1690,
    battery: 16,
    exportTime: 390,
    noise: 32,
    nits: 350,
    price: 1149,
    memory: [GB16, GB32],
    storage: [HALF, TB1, TB2],
    facts: { ...common, usb: "2 ports", card: "Yes", touch: "Yes", wifi: "6E" },
    look: { body: "#4a5060", edge: "#2d323e", wall: ["#e5a81e", "#fbe6a2", "#a8650f"] },
  },
  {
    id: "anvil",
    name: "Anvil 16",
    width: 362,
    depth: 255,
    thick: 21,
    screen: 16.1,
    grams: 2310,
    battery: 9,
    exportTime: 145,
    noise: 46,
    nits: 650,
    price: 1999,
    memory: [GB16, GB32, GB64],
    storage: [HALF, TB1, TB2],
    facts: { ...common, usb: "3 ports", card: "Yes", touch: "No", wifi: "7" },
    look: { body: "#23262d", edge: "#101217", wall: ["#b3123e", "#ff9fb0", "#5e0a2a"] },
  },
];

export type Matter = "light" | "long" | "fast" | "big" | "quiet";

export const MATTERS: { id: Matter; name: string }[] = [
  { id: "light", name: "Light to carry" },
  { id: "long", name: "A long day without a plug" },
  { id: "fast", name: "Fast at heavy work" },
  { id: "big", name: "A big screen" },
  { id: "quiet", name: "Quiet" },
];

const clock = (t: number) => {
  const m = Math.floor(t / 60);
  const r = Math.round(t % 60);
  return [m ? `${m} min` : "", r ? `${r} s` : ""].filter(Boolean).join(" ") || "0 s";
};
const inch = (n: number) => `${Number(n.toFixed(1))}″`;

export type Measure = {
  id: string;
  name: string;
  note?: string;
  matter?: Matter;
  better: "low" | "high";
  of: (l: Laptop) => number;
  show: (n: number) => string;
  /** The word for the best one and for the distance to it. */
  best: string;
  worse: (d: number) => string;
  /** The same distance seen from the better side, for the suggestion. */
  gain: (d: number) => string;
};

export const MEASURES: Measure[] = [
  {
    id: "weight",
    name: "Weight",
    matter: "light",
    better: "low",
    of: (l) => l.grams,
    show: (n) => `${(n / 1000).toFixed(2)} kg`,
    best: "Lightest",
    worse: (d) => `${d.toLocaleString("en-GB")} g heavier`,
    gain: (d) => `weighs ${d.toLocaleString("en-GB")} g less`,
  },
  {
    id: "battery",
    name: "Battery",
    note: "Reading and writing",
    matter: "long",
    better: "high",
    of: (l) => l.battery,
    show: (n) => `${n} hours`,
    best: "Lasts longest",
    worse: (d) => `${d} ${d === 1 ? "hour" : "hours"} less`,
    gain: (d) => `lasts ${d} ${d === 1 ? "hour" : "hours"} longer`,
  },
  {
    id: "speed",
    name: "Exporting a film",
    note: "Ten minutes long, in 4K",
    matter: "fast",
    better: "low",
    of: (l) => l.exportTime,
    show: clock,
    best: "Fastest",
    worse: (d) => `${clock(d)} slower`,
    gain: (d) => `exports a film ${clock(d)} sooner`,
  },
  {
    id: "screen",
    name: "Screen",
    matter: "big",
    better: "high",
    of: (l) => l.screen,
    show: inch,
    best: "Biggest",
    worse: (d) => `${inch(d)} smaller`,
    gain: (d) => `has a screen ${inch(d)} bigger`,
  },
  {
    id: "noise",
    name: "Fan noise",
    note: "Working hard, at half a metre",
    matter: "quiet",
    better: "low",
    of: (l) => l.noise,
    show: (n) => `${n} dB`,
    best: "Quietest",
    worse: (d) => `${d} dB louder`,
    gain: (d) => `is ${d} dB quieter`,
  },
  {
    id: "thick",
    name: "Thickness",
    note: "Closed",
    better: "low",
    of: (l) => l.thick,
    show: (n) => `${n} mm`,
    best: "Thinnest",
    worse: (d) => `${d} mm thicker`,
    gain: (d) => `is ${d} mm thinner`,
  },
  {
    id: "nits",
    name: "Screen brightness",
    note: "Above 500 is good outdoors",
    better: "high",
    of: (l) => l.nits,
    show: (n) => `${n} nits`,
    best: "Brightest",
    worse: (d) => `${d} nits less`,
    gain: (d) => `is ${d} nits brighter`,
  },
];

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
