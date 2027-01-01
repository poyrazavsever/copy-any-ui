/** The five honeys, the boxes and the market days. Prices in whole pence. */

export type Honey = {
  id: string;
  month: string;
  name: string;
  flowers: string;
  taste: string;
  /** Jars taken off last year, 340 g each. */
  jars: number;
  pence: number;
  light: string;
  base: string;
  deep: string;
};

export const HONEYS: Honey[] = [
  {
    id: "may",
    month: "May",
    name: "Blossom",
    flowers: "Apple, dandelion and hawthorn",
    taste: "Mild and milky, with a little green apple at the end.",
    jars: 380,
    pence: 800,
    light: "#fbeebc",
    base: "#f3d67c",
    deep: "#d9ac40",
  },
  {
    id: "june",
    month: "June",
    name: "Clover",
    flowers: "White clover and bramble",
    taste: "Clean and round. The one that goes on toast.",
    jars: 720,
    pence: 750,
    light: "#fbdc82",
    base: "#efb437",
    deep: "#cb8416",
  },
  {
    id: "july",
    month: "July",
    name: "Lime",
    flowers: "The lime trees along the church road",
    taste: "Fresh, close to mint. Lovely with a sharp cheese.",
    jars: 540,
    pence: 900,
    light: "#f8c355",
    base: "#dd921a",
    deep: "#a9620b",
  },
  {
    id: "august",
    month: "August",
    name: "Chestnut",
    flowers: "Sweet chestnut, two fields of it",
    taste: "Toasted, with a bitter edge. Good in black coffee.",
    jars: 260,
    pence: 950,
    light: "#e99a35",
    base: "#b25a0e",
    deep: "#783206",
  },
  {
    id: "september",
    month: "September",
    name: "Heather",
    flowers: "Ling heather, up on the moor",
    taste: "Smoke and toffee. So thick that it sets like jelly.",
    jars: 300,
    pence: 1200,
    light: "#d06a22",
    base: "#86330a",
    deep: "#511a04",
  },
];

export const TOTAL_JARS = HONEYS.reduce((sum, h) => sum + h.jars, 0);

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const SIZES = [3, 6] as const;
export type Size = (typeof SIZES)[number];
/** Ten per cent off a full box of six. */
export const SIX_OFF = 0.1;
export const POST = 450;
export const POST_FREE_FROM = 5000;

export function total(box: number[], size: Size, post: boolean) {
  const jars = box.reduce((sum, i) => sum + HONEYS[i].pence, 0);
  const off = size === 6 && box.length === 6 ? Math.round(jars * SIX_OFF) : 0;
  const goods = jars - off;
  const delivery = post && goods > 0 && goods < POST_FREE_FROM ? POST : 0;
  return { jars, off, delivery, sum: goods + delivery };
}

export const MARKETS = [
  {
    place: "Farm gate",
    when: "Every day, daylight hours",
    note: "A shelf, a tin for the money and a bell",
  },
  {
    place: "Orrindale, Chapel Square",
    when: "Fridays, 8.00 to 13.00",
    note: "Between the bread and the eggs",
  },
  {
    place: "Stanghope, the covered market",
    when: "First Saturday of the month, 9.00 to 14.00",
    note: "Bring your empty jars, 50p back for each",
  },
];
