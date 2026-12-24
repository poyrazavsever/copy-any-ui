import type { ShapeName } from "./shapes";

export type Patient = {
  id: string;
  name: string;
  age: number;
  reason: string;
  video?: boolean;
  tags: string[];
  last: string;
  note: string;
  /** Upper blood pressure on the last fourteen mornings. */
  pressure: number[];
  /** Beats a minute, every hour from 6:00 to 22:00 yesterday. */
  heart: number[];
  weight: number;
  /** Kilos since the last visit. */
  change: number;
  /** Minutes asleep, last seven nights. */
  sleep: number[];
  shapes: [ShapeName, ShapeName, ShapeName, ShapeName];
};

export const patients: Patient[] = [
  {
    id: "wim",
    name: "Wim Aerts",
    age: 71,
    reason: "Blood pressure check",
    tags: ["Dizzy in the mornings"],
    last: "Started on 5 mg amlodipine in November.",
    note: "Pressure is coming down. Dizziness gone since he takes the tablet at night.",
    pressure: [152, 149, 151, 144, 146, 140, 143, 138, 139, 134, 136, 131, 133, 129],
    heart: [58, 61, 70, 74, 72, 69, 73, 78, 71, 66, 64, 69, 75, 71, 66, 62, 59],
    weight: 83.6,
    change: -1.8,
    sleep: [395, 410, 380, 425, 430, 415, 408],
    shapes: ["star", "flower", "triangle", "plus"],
  },
  {
    id: "lotte",
    name: "Lotte Brink",
    age: 34,
    reason: "Migraine follow-up",
    video: true,
    tags: ["Light hurts", "Two attacks"],
    last: "Asked to keep a diary for six weeks.",
    note: "Attacks follow short nights. Diary shows both came after late shifts.",
    pressure: [114, 118, 112, 116, 121, 115, 113, 119, 117, 112, 115, 120, 116, 114],
    heart: [62, 78, 92, 81, 70, 68, 74, 88, 97, 84, 72, 70, 82, 95, 86, 71, 64],
    weight: 61.2,
    change: 0.4,
    sleep: [310, 455, 290, 440, 335, 300, 390],
    shapes: ["burst", "clover", "square", "flower"],
  },
  {
    id: "samir",
    name: "Samir Haddad",
    age: 46,
    reason: "Knee after surgery",
    tags: ["Week five", "Stairs"],
    last: "Stitches out on 17 December, wound dry.",
    note: "",
    pressure: [128, 131, 126, 133, 137, 129, 127, 138, 130, 128, 126, 131, 129, 127],
    heart: [64, 66, 71, 98, 118, 104, 82, 74, 72, 76, 108, 121, 96, 78, 71, 67, 65],
    weight: 88.1,
    change: 2.3,
    sleep: [402, 388, 415, 420, 398, 431, 416],
    shapes: ["plus", "heart", "flower", "star"],
  },
  {
    id: "noor",
    name: "Noor de Wit",
    age: 29,
    reason: "Pregnancy, week 24",
    tags: ["First child"],
    last: "Heartbeat strong, all blood values normal.",
    note: "",
    pressure: [108, 111, 109, 113, 110, 112, 115, 111, 114, 112, 116, 113, 115, 114],
    heart: [72, 76, 81, 85, 88, 86, 84, 89, 92, 90, 87, 85, 88, 84, 80, 77, 74],
    weight: 68.9,
    change: 3.1,
    sleep: [445, 460, 420, 438, 452, 470, 430],
    shapes: ["clover", "circle", "star", "heart"],
  },
  {
    id: "elias",
    name: "Elias Vogt",
    age: 58,
    reason: "Results of blood test",
    video: true,
    tags: ["Sugar", "Family history"],
    last: "Fasting sugar slightly raised, tested again.",
    note: "",
    pressure: [136, 139, 134, 141, 138, 142, 137, 133, 140, 136, 135, 139, 134, 132],
    heart: [66, 69, 74, 72, 70, 84, 79, 73, 71, 70, 76, 82, 77, 73, 70, 68, 66],
    weight: 94.7,
    change: -0.9,
    sleep: [365, 372, 350, 381, 377, 360, 385],
    shapes: ["triangle", "burst", "circle", "flower"],
  },
  {
    id: "greta",
    name: "Greta Lind",
    age: 63,
    reason: "Shortness of breath",
    tags: ["New", "Ex-smoker"],
    last: "First visit.",
    note: "",
    pressure: [131, 134, 137, 133, 139, 136, 141, 138, 135, 140, 137, 142, 139, 141],
    heart: [74, 82, 96, 89, 85, 93, 101, 88, 84, 91, 99, 94, 86, 83, 80, 78, 75],
    weight: 72.5,
    change: 0,
    sleep: [340, 325, 355, 330, 348, 336, 332],
    shapes: ["flower", "star", "plus", "circle"],
  },
];

export type Visit = { id: string; from: number; to: number };

/** Minutes after midnight. */
const slots: [number, number][] = [
  [540, 570],
  [585, 630],
  [640, 685],
  [705, 735],
  [810, 855],
  [870, 930],
];

/** The practice's "today" and "now", fixed so the page always looks the same. */
export const today = { year: 2027, month: 0, day: 14 };
export const now = 632;

/** Thursday has everyone. Other weekdays get four or five of them, in another order. */
export function visitsOn(year: number, month: number, day: number): Visit[] {
  const weekday = new Date(Date.UTC(year, month, day)).getUTCDay();
  if (weekday === 0 || weekday === 6) return [];
  if (year === today.year && month === today.month && day === today.day)
    return slots.map(([from, to], i) => ({ id: patients[i].id, from, to }));
  const seed = day + month * 5;
  return slots
    .filter((_, i) => i !== seed % 6 && (seed % 2 || i !== 4))
    .map(([from, to], i) => ({ id: patients[(i * 5 + seed) % 6].id, from, to }));
}

export const clock = (m: number) =>
  `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, "0")}`;
