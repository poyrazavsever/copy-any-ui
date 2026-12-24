import type { routes } from "./city";

export type Parcel = {
  id: keyof typeof routes;
  code: string;
  from: string;
  to: string;
  street: string;
  sender: string;
  weight: string;
  courier: string;
  /** Minutes for the whole route, with the stops on it. */
  minutes: number;
  /** Where the van is now, and the doors before yours, as shares of the route. */
  at: number;
  stops: number[];
  leaves?: string;
  done?: string;
  left?: string;
};

/** Ten past two in the afternoon, in minutes. Every arrival counts from here. */
export const NOW = 14 * 60 + 9;

export const parcels: Parcel[] = [
  {
    id: "ghent",
    code: "VH 4410 27",
    from: "Ghent",
    to: "Lindring",
    street: "Lindring 8",
    sender: "Atelier Maes",
    weight: "0.8 kg",
    courier: "Tomas Rehn",
    minutes: 34,
    at: 0.8,
    stops: [0.22, 0.41, 0.63],
  },
  {
    id: "turin",
    code: "VH 2968 98",
    from: "Turin",
    to: "Osterby",
    street: "Garvargatan 14",
    sender: "Moka Conti",
    weight: "5.2 kg",
    courier: "Ines Halvar",
    minutes: 56,
    at: 0.71,
    stops: [0.17, 0.34, 0.52, 0.83, 0.93],
  },
  {
    id: "aarhus",
    code: "VH 1839 18",
    from: "Aarhus",
    to: "Nordstrand",
    street: "Fyrvagen 3",
    sender: "Lys & Lampe",
    weight: "2.4 kg",
    courier: "Bo Aldin",
    minutes: 36,
    at: 0.31,
    stops: [0.2, 0.47, 0.58, 0.8],
  },
  {
    id: "porto",
    code: "VH 0948 36",
    from: "Porto",
    to: "Kvarnby",
    street: "Molnstigen 21",
    sender: "Casa Azul Tiles",
    weight: "18 kg",
    courier: "Tomas Rehn",
    minutes: 44,
    at: 0.36,
    stops: [0.14, 0.29, 0.55, 0.72],
  },
  {
    id: "leeds",
    code: "VH 5571 02",
    from: "Leeds",
    to: "Tegelby",
    street: "Lergatan 40",
    sender: "Harrow Books",
    weight: "1.6 kg",
    courier: "Ines Halvar",
    minutes: 41,
    at: 0,
    stops: [0.3, 0.5, 0.74],
    leaves: "15:30",
  },
  {
    id: "lyon",
    code: "VH 7702 51",
    from: "Lyon",
    to: "Mollberg",
    street: "Parkallen 2",
    sender: "Papeterie Vau",
    weight: "0.4 kg",
    courier: "Bo Aldin",
    minutes: 33,
    at: 1,
    stops: [0.35, 0.6],
    done: "11:42",
    left: "In your hands",
  },
  {
    id: "graz",
    code: "VH 6120 77",
    from: "Graz",
    to: "Sandvall",
    street: "Dyngatan 9",
    sender: "Radwerk Eder",
    weight: "7.1 kg",
    courier: "Ines Halvar",
    minutes: 25,
    at: 1,
    stops: [0.4, 0.75],
    done: "10:05",
    left: "At number 11",
  },
  {
    id: "bergen",
    code: "VH 3387 40",
    from: "Bergen",
    to: "Fagerlid",
    street: "Bjorkvagen 17",
    sender: "Ull og Tre",
    weight: "1.1 kg",
    courier: "Tomas Rehn",
    minutes: 28,
    at: 1,
    stops: [0.31, 0.66],
    done: "09:20",
    left: "In the parcel box",
  },
];

/** Names on the map; `kind` sets the lettering. */
export const places: { name: string; x: number; y: number; kind?: "small" | "water" }[] = [
  { name: "Osterby", x: 1412, y: 330 },
  { name: "Lindring", x: 1960, y: 1420 },
  { name: "Nordstrand", x: 2320, y: 300 },
  { name: "Kvarnby", x: 1252, y: 198 },
  { name: "Tegelby", x: 1434, y: 1900 },
  { name: "Mollberg", x: 1148, y: 984 },
  { name: "Sandvall", x: 2130, y: 1934 },
  { name: "Fagerlid", x: 558, y: 960 },
  { name: "Varna", x: 700, y: 610, kind: "water" },
  { name: "Ostersund", x: 2230, y: 960, kind: "water" },
  { name: "Farjeholm", x: 2740, y: 1236, kind: "small" },
  { name: "Holmen", x: 1880, y: 1010, kind: "small" },
  { name: "Bastion", x: 2330, y: 1084, kind: "small" },
  { name: "Kyrkby", x: 1960, y: 640 },
  { name: "Almgarden", x: 2860, y: 1560, kind: "small" },
  { name: "Brinken", x: 1755, y: 1735, kind: "small" },
  { name: "Lugnet", x: 2960, y: 560 },
  { name: "Slotten", x: 1700, y: 1180, kind: "small" },
  { name: "Ekdal", x: 960, y: 1390, kind: "small" },
  { name: "Vastmalm", x: 300, y: 1230 },
  { name: "Hagen", x: 1190, y: 350, kind: "small" },
  { name: "Strandvik", x: 2680, y: 640, kind: "small" },
  { name: "Torp", x: 330, y: 300 },
  { name: "Godsbron", x: 1060, y: 1700, kind: "small" },
  { name: "Varvet", x: 2360, y: 1600, kind: "small" },
  { name: "Sodra Lund", x: 880, y: 2060, kind: "small" },
];

export const clock = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.round(m) % 60).padStart(2, "0")}`;

export const arrival = (p: Parcel) => clock(NOW + Math.round((1 - p.at) * p.minutes));
