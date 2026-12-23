/** Photos: Unsplash 1451337516015-6b6e9a44a8a3 (skye), 1581180810571-ffea85f10809 (fells),
 * 1772080393375-9697f573e206 (cliffs), 1719456490989-acd23c816cf8 (head), 1574681366672-266160df263c (red),
 * 1568323993228-2e26982287a0 (wadi), 1779279307459-d6df7aecc388 (cabins), 1792698315148-163a6955af30 (barn),
 * 1536522615366-2e2899b59348 (tarn), 1513969003778-41135bb6713d (lake). Graded to one overcast day. */
export type Trip = {
  id: string;
  name: string;
  kind: string;
  days: number;
  price: number;
  line: string;
  alt: string;
  size: [number, number];
};

const big: [number, number] = [1700, 1050];
const small: [number, number] = [1100, 700];

export const trips: Trip[] = [
  {
    id: "skye",
    name: "Skye in the Rain",
    kind: "Highlands",
    days: 5,
    price: 890,
    line: "Five days round the Trotternish loop, with a drying room every night.",
    alt: "A single track road bending under green cliffs on Skye",
    size: big,
  },
  {
    id: "red",
    name: "Valley of Sand",
    kind: "Desert",
    days: 8,
    price: 1480,
    line: "Eight days through Wadi Rum, sleeping where the wind drops.",
    alt: "Footprints in red sand between two dark walls of rock",
    size: big,
  },
  {
    id: "cliffs",
    name: "The Clare Road",
    kind: "Coast",
    days: 6,
    price: 980,
    line: "Six days along the edge of Ireland, on roads two cars cannot share.",
    alt: "High black cliffs with white surf at their feet",
    size: big,
  },
  {
    id: "cabins",
    name: "Three Log Cabins",
    kind: "Forest",
    days: 7,
    price: 1340,
    line: "A week of spruce, stoves and cold lakes, with three beds in seven nights.",
    alt: "Red log cabins between tall spruces, mirrored in a green lake",
    size: [1300, 803],
  },
  {
    id: "tarn",
    name: "Above the Tarn",
    kind: "Alpine",
    days: 6,
    price: 1090,
    line: "Six days over the high passes, once the snow gates open in June.",
    alt: "A turquoise reservoir under grey limestone peaks",
    size: big,
  },
  {
    id: "wadi",
    name: "Rum by Jeep",
    kind: "Desert",
    days: 4,
    price: 760,
    line: "Four days, two jeeps and one very old map.",
    alt: "A wind-carved outcrop on pink sand with mesas behind",
    size: [1300, 860],
  },
  {
    id: "fells",
    name: "Down to Wasdale",
    kind: "Highlands",
    days: 4,
    price: 640,
    line: "Four days on the steepest lanes in England, ending at the lake.",
    alt: "A wet lane winding through brown fells towards a round mountain",
    size: big,
  },
  {
    id: "barn",
    name: "Hay Barn Week",
    kind: "Forest",
    days: 5,
    price: 720,
    line: "Five days in the Carpathians from one farmhouse table to the next.",
    alt: "A wooden hay barn on a green slope above dark forest",
    size: small,
  },
  {
    id: "lake",
    name: "Ten Peaks, Slowly",
    kind: "Alpine",
    days: 9,
    price: 1760,
    line: "Nine days in the Rockies at the pace of the road crew.",
    alt: "Two spruces in front of a bright blue mountain lake",
    size: small,
  },
  {
    id: "head",
    name: "The Ragged Coast",
    kind: "Coast",
    days: 5,
    price: 860,
    line: "Five days of headlands, with a swim before every lunch.",
    alt: "A broken sandstone coast with a green field on top",
    size: small,
  },
];

export const trip = (id: string) => trips.find((t) => t.id === id) ?? trips[0];
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const kinds = ["All", "Highlands", "Desert", "Coast", "Forest", "Alpine"];
