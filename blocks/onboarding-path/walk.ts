/** Every drawing is one unbroken stroke on a 64 grid, so the line can run straight through it. */
export const icons = {
  hills: "M3 54 22 20C23 18 25 18 26 20L37 40 43 30C44 28 46 28 47 30L61 54H16",
  coast:
    "M2 46C14 46 13 18 32 16C46 15 53 26 46 33C41 38 33 34 36 28C30 34 34 48 48 48C54 48 58 47 62 44",
  forest:
    "M4 56H28V45C16 48 8 38 15 29C9 20 18 10 26 13C31 4 45 6 45 16C56 17 58 32 49 36C48 44 41 47 36 45V56H60",
  cafe: "M4 56H40C46 52 49 46 49 39C62 41 62 23 49 25V20H12V38C12 46 15 52 21 56",
  swim: "M3 26Q10.5 12 18 26T33 26 48 26C52 33 62 31 62 40C62 51 53 57 48 48Q40.5 34 33 48T18 48 3 48",
  ruin: "M3 56H12V12H20V20H28V12H36V20H44V30H52V56H39V45C39 34 25 34 25 45V56H61",
  view: "M3 56 27 28C28 26 30 27 30 24V6L50 13 30 21V24C31 27 32 26 33 28L61 56",
  picnic: "M12 28C14 0 50 0 52 28H60L53 55H11L4 28H46",
  birds:
    "M2 27 13 23C15 12 30 11 33 23C43 24 54 19 61 10C61 32 50 47 34 47V57H27V47C19 45 13 36 13 23",
  adults: "M8 58C8 42 18 38 28 36C14 30 17 7 32 7C47 7 50 30 36 36C46 38 56 42 56 58",
  children:
    "M14 58C14 48 21 44 29 42C17 36 19 20 32 20C30 12 38 10 39 15C39 18 35 19 32 20C45 20 47 36 35 42C43 44 50 48 50 58",
  dogs: "M4 20C5 29 9 32 15 32H38C41 27 41 20 44 13L49 20C55 20 61 22 61 27C61 33 55 34 50 34C50 41 49 44 49 57H43V45H22V57H16V42C12 40 12 36 15 32",
};

export type Land = "hills" | "coast" | "forest";
export type Stop = "cafe" | "swim" | "ruin" | "view" | "picnic" | "birds";
export type Guest = "adults" | "children" | "dogs";
export type Answers = {
  land: Land;
  hours: number;
  stops: Stop[];
  party: Record<Guest, number>;
  name: string;
};

export const lands: Record<
  Land,
  {
    label: string;
    where: string;
    name: string;
    pace: number;
    climb: number;
    pack: string;
    shape: number[];
  }
> = {
  hills: {
    label: "Hills",
    where: "in the hills",
    name: "Over the top",
    pace: 3.5,
    climb: 55,
    pack: "a rain jacket",
    shape: [0.72, 0.4, 0.94, 0.52, 0.84, 0.34],
  },
  coast: {
    label: "Coast",
    where: "on the coast",
    name: "Salt and back",
    pace: 4,
    climb: 20,
    pack: "the tide times",
    shape: [0.36, 0.22, 0.52, 0.3, 0.42, 0.18],
  },
  forest: {
    label: "Forest",
    where: "in the forest",
    name: "Under the leaves",
    pace: 4.2,
    climb: 12,
    pack: "a paper map",
    shape: [0.24, 0.34, 0.27, 0.46, 0.38, 0.26],
  },
};

export const places: Record<Stop, { label: string; aim: string; minutes: number; pack?: string }> =
  {
    cafe: { label: "Café", aim: "coffee", minutes: 40 },
    swim: { label: "Swim", aim: "a swim", minutes: 40, pack: "a towel" },
    ruin: { label: "Ruin", aim: "the ruin", minutes: 20 },
    view: { label: "Viewpoint", aim: "the view", minutes: 15 },
    picnic: { label: "Picnic", aim: "a picnic", minutes: 40, pack: "a blanket" },
    birds: { label: "Birds", aim: "the birds", minutes: 25, pack: "binoculars" },
  };

export const guests: Record<
  Guest,
  { label: string; one: string; many: string; min: number; max: number }
> = {
  adults: { label: "Adults", one: "an adult", many: "adults", min: 1, max: 6 },
  children: { label: "Children", one: "a child", many: "children", min: 0, max: 4 },
  dogs: { label: "Dogs", one: "a dog", many: "dogs", min: 0, max: 3 },
};

export const START = 9.5 * 60;
const words = ["no", "one", "two", "three", "four", "five", "six"];
const list = (all: string[]) =>
  all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
export const clock = (minutes: number) => {
  const m = Math.round(minutes / 5) * 5;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const spell = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h} h${m ? ` ${m} min` : ""}`;
};

/** The walk runs from edge to edge of the window; start and home stand a little inside. */
export const inset = (at: number) => 0.08 + at * 0.84;

/** The view goes to the highest place there is and the swim to the lowest. */
function order({ land, hours, stops }: Answers) {
  const open = stops.map((_, i) => i);
  const height = (i: number) => ground(land, hours, inset((i + 1) / (stops.length + 1)));
  const take = (better: (a: number, b: number) => boolean) => {
    const slot = open.reduce((a, b) => (better(height(b), height(a)) ? b : a));
    open.splice(open.indexOf(slot), 1);
    return slot;
  };
  const placed: Stop[] = [];
  if (stops.includes("view")) placed[take((a, b) => a > b)] = "view";
  if (stops.includes("swim")) placed[take((a, b) => a < b)] = "swim";
  for (const id of stops) if (id !== "view" && id !== "swim") placed[open.shift() ?? 0] = id;
  return placed;
}

export function plan(answers: Answers) {
  const { land, hours, party } = answers;
  const stops = order(answers);
  const area = lands[land];
  const rest = stops.reduce((sum, id) => sum + places[id].minutes, 0);
  const walking = hours * 60 - rest;
  const pace = area.pace * (party.children ? 0.75 : 1);
  const km = Math.round((walking / 60) * pace * 2) / 2;
  let spent = 0;
  const marks = [
    { name: "Start", at: 0, time: START },
    ...stops.map((id, i) => {
      const at = (i + 1) / (stops.length + 1);
      const time = START + walking * at + spent;
      spent += places[id].minutes;
      return { name: places[id].label, at, time };
    }),
    { name: "Home", at: 1, time: START + hours * 60 },
  ];
  const who = (Object.keys(guests) as Guest[])
    .filter((g) => party[g])
    .map((g) => (party[g] === 1 ? guests[g].one : `${words[party[g]]} ${guests[g].many}`));
  const pack = [
    area.pack,
    ...stops.flatMap((id) => places[id].pack ?? []),
    ...(party.dogs ? ["a lead"] : []),
    ...(party.children ? ["plasters"] : []),
  ];
  const outing = `${hours % 1 ? `${Math.floor(hours)} and a half` : hours} hours`;
  return {
    marks,
    walking,
    km,
    climb: Math.round((km * area.climb) / 10) * 10,
    pack: list(pack).replace(/^./, (c) => c.toUpperCase()),
    line: `${outing} ${area.where} for ${list(who)}${
      stops.length ? `, with time for ${list(stops.map((id) => places[id].aim))}` : ""
    }.`,
  };
}

/** Height of the walk, 0 to 1, at any point between the two edges of the window. */
export function ground(land: Land, hours: number, x: number) {
  const { shape } = lands[land];
  const count = 4 + Math.round(hours);
  const at = (i: number) => (i <= 0 || i >= count ? 0.08 : shape[(i - 1) % shape.length]);
  const pos = x * count;
  const i = Math.min(count - 1, Math.floor(pos));
  const f = pos - i;
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  // A soft curve through all the heights.
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
