export const PHONE = "01632 960294";

export type Cloth = {
  id: string;
  name: string;
  kind: "linen" | "cotton" | "wool" | "velvet";
  /** Pounds a metre, cloth 137 cm wide. */
  price: number;
  colour: string;
};

export const CLOTHS: Cloth[] = [
  { id: "saffron", name: "Saffron linen", kind: "linen", price: 29, colour: "#eea41b" },
  { id: "chalk", name: "Chalk cotton", kind: "cotton", price: 22, colour: "#efebe3" },
  { id: "oat", name: "Oat linen", kind: "linen", price: 27, colour: "#cdb48a" },
  { id: "rosehip", name: "Rosehip cotton", kind: "cotton", price: 24, colour: "#c5452f" },
  { id: "plum", name: "Plum wool", kind: "wool", price: 42, colour: "#6b2c58" },
  { id: "moss", name: "Moss velvet", kind: "velvet", price: 46, colour: "#66713a" },
  { id: "rain", name: "Rain linen", kind: "linen", price: 29, colour: "#5d86a6" },
  { id: "slate", name: "Slate wool", kind: "wool", price: 39, colour: "#625d69" },
];

export type LiningId = "sheer" | "dim" | "blackout";
/** `through` is the share of daylight the closed cloth lets into the room. */
export const LININGS: Record<
  LiningId,
  { name: string; price: number; through: number; note: string }
> = {
  sheer: { name: "Sheer", price: 0, through: 0.5, note: "Woven open, no lining" },
  dim: { name: "Dim", price: 6.5, through: 0.14, note: "Cotton lining" },
  blackout: { name: "Blackout", price: 9.8, through: 0.01, note: "Coated lining" },
};

export type PleatId = "pencil" | "pinch" | "wave";
/** `full` is how many times the pole width goes into the cloth; `make` is the sewing for one width. */
export const PLEATS: Record<PleatId, { name: string; full: number; make: number }> = {
  pencil: { name: "Pencil", full: 2, make: 26 },
  pinch: { name: "Pinch", full: 2.2, make: 38 },
  wave: { name: "Wave", full: 2, make: 34 },
};

export type Order = {
  width: number;
  drop: number;
  cloth: string;
  lining: LiningId;
  pleat: PleatId;
};

export const START: Order = {
  width: 220,
  drop: 210,
  cloth: "saffron",
  lining: "dim",
  pleat: "pinch",
};

export const clothOf = (id: string) => CLOTHS.find((c) => c.id === id) ?? CLOTHS[0];
export const canBeSheer = (cloth: Cloth) => cloth.kind === "linen" || cloth.kind === "cotton";

const ROLL = 137;
const SIDES = 40;
const HEMS = 30;

export function quote(order: Order) {
  const cloth = clothOf(order.cloth);
  const pleat = PLEATS[order.pleat];
  const lining = LININGS[order.lining];
  const widths = Math.ceil((order.width * pleat.full + SIDES) / ROLL);
  const cut = (order.drop + HEMS) / 100;
  const metres = Math.round(widths * cut * 100) / 100;
  const clothSum = Math.round(metres * cloth.price * 100) / 100;
  const liningSum = Math.round(metres * lining.price * 100) / 100;
  const makeSum = widths * pleat.make;
  return {
    widths,
    cut,
    metres,
    clothSum,
    liningSum,
    makeSum,
    total: Math.round((clothSum + liningSum + makeSum) * 100) / 100,
  };
}

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
export const metresText = (n: number) => `${Number(n.toFixed(2))} m`;
export const clock = (t: number) =>
  `${String(Math.floor(t)).padStart(2, "0")}:${String(Math.round((t % 1) * 60)).padStart(2, "0")}`;

/* Light: a south window in the middle of April, clock on summer time. */

const RISE = 6.25;
const SET = 20;
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

export function sun(t: number) {
  const height = Math.sin(clamp((t - RISE) / (SET - RISE)) * Math.PI);
  return {
    /** 0 at night, 1 at midday. */
    day: clamp(0.05 + 0.95 * height ** 0.55),
    /** Radians above the horizon. */
    up: (height * 47 * Math.PI) / 180,
    /** Radians away from south, morning is negative. */
    side: (((t - 13.125) / 6.875) * 95 * Math.PI) / 180,
  };
}

const parts = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

export function mix(a: string, b: string, k: number) {
  const from = parts(a);
  const to = parts(b);
  return `#${from
    .map((v, i) =>
      Math.round(v + (to[i] - v) * clamp(k))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export function luminance(hex: string) {
  const [r, g, b] = parts(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const SKY: [number, string, string][] = [
  [6, "#8b8db6", "#f2c1a0"],
  [8, "#9cc4e4", "#f8e7cf"],
  [13, "#84bae4", "#e4f1f8"],
  [17.5, "#94b6de", "#f8e2b8"],
  [19.75, "#6d6299", "#f2986c"],
  [21, "#241c3d", "#5a3d68"],
];

export function sky(t: number): [string, string] {
  const i = Math.max(
    1,
    SKY.findIndex(([at]) => at >= t),
  );
  const [t0, a0, b0] = SKY[i - 1];
  const [t1, a1, b1] = SKY[i];
  const k = (t - t0) / (t1 - t0);
  return [mix(a0, a1, k), mix(b0, b1, k)];
}
