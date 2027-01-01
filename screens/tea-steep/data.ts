/** Everything here is sample data: put your own tins in its place. */
export type Tea = {
  id: string;
  name: string;
  /** Water, in degrees. */
  heat: number;
  /** Seconds for the first, second and third time the same leaves are used. */
  draws: number[];
  /** Colour of the tea in the glass, and of the wet leaves below it. */
  color: string;
  leaf: string;
  /** A dark tea needs white words on it. */
  dark?: boolean;
  /** Grams for one pot, and grams left in the tin. */
  dose: number;
  left: number;
};

/** From the coolest water to boiling. */
export const TEAS: Tea[] = [
  {
    id: "gyokuro",
    name: "Gyokuro",
    heat: 60,
    draws: [120, 30, 60],
    color: "#B4C65C",
    leaf: "#2F5A33",
    dose: 5,
    left: 40,
  },
  {
    id: "sencha",
    name: "Sencha",
    heat: 70,
    draws: [90, 20, 60],
    color: "#CCC94E",
    leaf: "#3C6B34",
    dose: 4,
    left: 12,
  },
  {
    id: "dragon-well",
    name: "Dragon Well",
    heat: 80,
    draws: [180, 120, 180],
    color: "#E3D16B",
    leaf: "#5B7A36",
    dose: 4,
    left: 64,
  },
  {
    id: "white-peony",
    name: "White Peony",
    heat: 85,
    draws: [240, 240, 300],
    color: "#EDC883",
    leaf: "#6E7A4E",
    dose: 5,
    left: 45,
  },
  {
    id: "oolong",
    name: "Oolong",
    heat: 90,
    draws: [180, 180, 240],
    color: "#E0A03F",
    leaf: "#4F4B26",
    dose: 5,
    left: 70,
  },
  {
    id: "darjeeling",
    name: "Darjeeling",
    heat: 95,
    draws: [180, 240],
    color: "#D98436",
    leaf: "#5E3219",
    dose: 4,
    left: 52,
  },
  {
    id: "assam",
    name: "Assam",
    heat: 100,
    draws: [240],
    color: "#8F3313",
    leaf: "#3F1608",
    dark: true,
    dose: 5,
    left: 10,
  },
  {
    id: "rooibos",
    name: "Rooibos",
    heat: 100,
    draws: [360],
    color: "#A52C17",
    leaf: "#4D1209",
    dark: true,
    dose: 5,
    left: 90,
  },
];

export const TEA = "sencha";
/** Seconds already gone when the steep page is opened on its own. */
export const HALFWAY = 48;
/** Fewer pots than this and the tin is running low. */
const LOW = 4;

export const find = (teas: Tea[], id: string) => teas.find((tea) => tea.id === id) ?? teas[0];
export const pots = (tea: Tea) => Math.floor(tea.left / tea.dose);
export const isLow = (tea: Tea) => pots(tea) < LOW;

/** -1 was too strong, 0 was right, 1 was too light. */
export type Liking = -1 | 0 | 1;
/** An eighth longer or shorter next time, to the nearest five seconds. */
export const nextFirst = (tea: Tea, liking: Liking) =>
  Math.round(((tea.draws[0] ?? 0) * (1 + liking / 8)) / 5) * 5;

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
export const ORDER = ["First", "Second", "Third"];
