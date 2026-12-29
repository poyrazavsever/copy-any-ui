/** Shades, prices and the rules that turn "from" and "to" into visits. One place, no React. */

export type Shade = {
  id: string;
  /** Reads after "From" or "to" in the headline. */
  name: string;
  level: number;
  /** Four tones: deep, base, warm, light. */
  tones: [string, string, string, string];
};

export type FromId = "dyed-black" | "dark-brown" | "brown" | "dark-blonde" | "blonde" | "grey";
export type ToId = "espresso" | "chestnut" | "auburn" | "copper" | "honey" | "platinum";

/** Levels follow the usual salon scale: 1 is black, 10 is the palest blonde. */
export const FROM: (Shade & { id: FromId })[] = [
  {
    id: "dyed-black",
    name: "dyed black",
    level: 1,
    tones: ["#120e13", "#1f191f", "#2c242c", "#4a3f49"],
  },
  {
    id: "dark-brown",
    name: "dark brown",
    level: 3,
    tones: ["#271510", "#3a2119", "#4a2c21", "#6b4433"],
  },
  { id: "brown", name: "brown", level: 4, tones: ["#442619", "#613b29", "#754a34", "#9a6a4c"] },
  {
    id: "dark-blonde",
    name: "dark blonde",
    level: 6,
    tones: ["#6f5031", "#957046", "#a88254", "#c9a777"],
  },
  { id: "blonde", name: "blonde", level: 8, tones: ["#a57c42", "#cda363", "#dcb679", "#f0d6a3"] },
  { id: "grey", name: "grey", level: 9, tones: ["#7f7b7e", "#a5a1a4", "#b9b5b7", "#dedbdc"] },
];

export const TO: (Shade & { id: ToId })[] = [
  {
    id: "espresso",
    name: "espresso",
    level: 3,
    tones: ["#1d110f", "#2f1d19", "#3d2721", "#5f4035"],
  },
  {
    id: "chestnut",
    name: "chestnut",
    level: 5,
    tones: ["#4d2015", "#713322", "#87412c", "#b06a4a"],
  },
  { id: "auburn", name: "auburn", level: 5, tones: ["#4a0f12", "#74201c", "#8c2d23", "#b95540"] },
  { id: "copper", name: "copper", level: 7, tones: ["#8a330e", "#b94e1a", "#cf6327", "#ef9450"] },
  { id: "honey", name: "honey", level: 8, tones: ["#99682a", "#c48c40", "#d6a255", "#f0cb87"] },
  {
    id: "platinum",
    name: "platinum",
    level: 10,
    tones: ["#c2b08c", "#dfd1b2", "#ebe0c8", "#fbf6ea"],
  },
];

export const fromShade = (id: FromId) => FROM.find((x) => x.id === id) ?? FROM[2];
export const toShade = (id: ToId) => TO.find((x) => x.id === id) ?? TO[3];

export type ServiceId = "roots" | "colour" | "gloss" | "lighten" | "remove" | "base";
export type Service = {
  id: ServiceId;
  name: string;
  note: string;
  minutes: number;
  /** Short, medium, long. */
  price: [number, number, number];
};

export const SERVICES: Service[] = [
  {
    id: "colour",
    name: "Full colour",
    note: "One shade, roots to ends",
    minutes: 120,
    price: [82, 98, 118],
  },
  { id: "roots", name: "Roots", note: "Up to 3 cm of regrowth", minutes: 90, price: [58, 62, 66] },
  {
    id: "gloss",
    name: "Gloss or toner",
    note: "Tunes the shade, adds shine",
    minutes: 45,
    price: [45, 55, 65],
  },
  {
    id: "lighten",
    name: "Lightening",
    note: "Whole head, one visit",
    minutes: 180,
    price: [120, 145, 175],
  },
  {
    id: "remove",
    name: "Old dye removal",
    note: "Before you can go lighter",
    minutes: 120,
    price: [90, 110, 135],
  },
  {
    id: "base",
    name: "Warm base",
    note: "Before a big step darker",
    minutes: 45,
    price: [40, 50, 60],
  },
];

const service = (id: ServiceId) => SERVICES.find((x) => x.id === id) as Service;

export type Plan = { possible: boolean; visits: ServiceId[][]; note: string };

const one = (visit: ServiceId[], note: string): Plan => ({ possible: true, visits: [visit], note });

/** A first estimate, not a promise: the salon confirms every plan after a strand test. */
export function planFor(fromId: FromId, toId: ToId): Plan {
  const lift = toShade(toId).level - fromShade(fromId).level;
  const dyed = fromId === "dyed-black";

  if (dyed && lift >= 7) return { possible: false, visits: [], note: "" };

  if (fromId === "grey") {
    return toId === "platinum"
      ? one(["gloss"], "Grey is already most of the way there. It only needs toning.")
      : one(["colour"], "Grey is stubborn, so the colour stays on a little longer.");
  }
  if (lift === 0)
    return one(["gloss"], "You are nearly there. A gloss changes the tone, not the depth.");
  if (lift <= -4) {
    return one(
      ["base", "colour"],
      "We put warmth back first. Without it, dark over blonde turns flat and muddy.",
    );
  }
  if (lift < 0) return one(["colour"], "Going darker is the easy direction.");

  const lightening = lift <= 2 ? 0 : lift <= 4 ? 1 : lift <= 6 ? 2 : 3;
  const visits: ServiceId[][] = [];
  if (dyed) visits.push(["remove", "gloss"]);
  for (let i = 0; i < lightening; i++) visits.push(["lighten", "gloss"]);
  visits.push(toId === "platinum" ? ["lighten", "gloss"] : ["colour"]);

  let note = "A small step up. Colour alone can do it.";
  if (visits.length > 1) note = "We lighten in steps, so your hair can rest in between.";
  else if (toId === "platinum")
    note = "You are close. One careful round of lightening, then a toner.";
  if (dyed) note = "New dye cannot lighten old dye. The black has to come out first.";
  return { possible: true, visits, note };
}

export const planMinutes = (p: Plan) =>
  p.visits.flat().reduce((n, id) => n + service(id).minutes, 0);
export const planPrice = (p: Plan, length: 0 | 1 | 2) =>
  p.visits.flat().reduce((n, id) => n + service(id).price[length], 0);
export const planCount = (p: Plan, id: ServiceId) => p.visits.flat().filter((x) => x === id).length;

export function hours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ");
}

/* ---------- upkeep ---------- */
export const WEEKS = 24;

export const UPKEEP: Record<ToId, { roots: number; gloss: number[]; care: string }> = {
  espresso: { roots: 8, gloss: [], care: "Roots every 8 weeks. The least work of the six." },
  chestnut: { roots: 8, gloss: [12], care: "Roots every 8 weeks, one gloss at week 12." },
  auburn: {
    roots: 8,
    gloss: [4, 12, 20],
    care: "Roots every 8 weeks, a gloss halfway. Wash cool.",
  },
  copper: {
    roots: 8,
    gloss: [4, 12, 20],
    care: "Roots every 8 weeks, a gloss halfway. Wash cool, reds fade first.",
  },
  honey: { roots: 12, gloss: [6, 18], care: "Roots every 12 weeks, a gloss halfway." },
  platinum: { roots: 6, gloss: [], care: "Roots every 6 weeks, and a rich mask once a week." },
};

export function upkeep(id: ToId) {
  const { roots, gloss } = UPKEEP[id];
  const rootWeeks: number[] = [];
  for (let w = roots; w <= WEEKS; w += roots) rootWeeks.push(w);
  const cost =
    rootWeeks.length * service("roots").price[0] + gloss.length * service("gloss").price[0];
  return { rootWeeks, glossWeeks: gloss, cost };
}

/* ---------- the team ---------- */
export type Day = "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
export type StylistId = "ines" | "tomasz" | "priya" | "hal";
export type Stylist = {
  id: StylistId;
  name: string;
  best: string;
  about: string;
  tones: Shade["tones"];
  days: Day[];
};

export const TEAM: Stylist[] = [
  {
    id: "ines",
    name: "Ines",
    best: "Reds and coppers",
    about: "Mixes copper by eye, then writes it down so the next one matches.",
    tones: toShade("copper").tones,
    days: ["Tuesday", "Thursday", "Friday", "Saturday"],
  },
  {
    id: "tomasz",
    name: "Tomasz",
    best: "Undoing old dye",
    about: "Box black, green ends, orange bands. Bring him the difficult ones.",
    tones: fromShade("dyed-black").tones,
    days: ["Wednesday", "Thursday", "Friday", "Saturday"],
  },
  {
    id: "priya",
    name: "Priya",
    best: "Blondes, slowly",
    about: "Would rather see you three times than hurt your hair once.",
    tones: toShade("platinum").tones,
    days: ["Tuesday", "Wednesday", "Thursday", "Friday"],
  },
  {
    id: "hal",
    name: "Hal",
    best: "Browns and grey",
    about: "Covers grey, or blends it so well that you stop covering it.",
    tones: fromShade("grey").tones,
    days: ["Tuesday", "Wednesday", "Saturday"],
  },
];

export function bestFor(from: FromId, to: ToId): Stylist {
  let id: StylistId = "hal";
  if (from === "dyed-black") id = "tomasz";
  else if (to === "copper" || to === "auburn") id = "ines";
  else if (to === "honey" || to === "platinum") id = "priya";
  return TEAM.find((x) => x.id === id) as Stylist;
}

const COLOUR_FROM: Record<Day, string> = {
  Tuesday: "Thursday",
  Wednesday: "Friday",
  Thursday: "Saturday",
  Friday: "the Tuesday after",
  Saturday: "the Tuesday after",
};

/** First open day at least 48 hours after a patch test. Closed on Sunday and Monday. */
export const colourFrom = (day: Day) => COLOUR_FROM[day];
