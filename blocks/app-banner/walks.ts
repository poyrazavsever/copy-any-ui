export type Day = {
  id: string;
  photo: string;
  alt: string;
  name: string;
  detail: string;
  km: number;
  hours: string;
  climb: number;
  /** Where the subject of the picture sits, from -0.13 (left) to 0.13 (right of its middle). */
  focus: number;
};

export type Walk = { name: string; days: Day[] };

/** Every day has one picture. The band shows them in this order and the phone follows it. */
export const WALKS: Walk[] = [
  {
    name: "Two Waters Way",
    days: [
      {
        id: "barn",
        photo: "/blocks/app-banner/barn.webp",
        alt: "A wooden hay barn on a green slope above dark forest",
        name: "Past the hay barn",
        detail: "Forest track, bed at a farm",
        km: 12,
        hours: "4 h",
        climb: 380,
        focus: 0.12,
      },
      {
        id: "lake",
        photo: "/blocks/app-banner/lake.webp",
        alt: "Two spruces in front of a bright blue mountain lake",
        name: "Along the blue lake",
        detail: "Shore path, bed in a lodge",
        km: 15,
        hours: "5 h",
        climb: 210,
        focus: -0.13,
      },
      {
        id: "tarn",
        photo: "/blocks/app-banner/tarn.webp",
        alt: "Turquoise water under grey limestone peaks",
        name: "Under the grey peaks",
        detail: "High path, bus home",
        km: 11,
        hours: "4 h",
        climb: 460,
        focus: 0,
      },
    ],
  },
  {
    name: "Lighthouse Way",
    days: [
      {
        id: "cliffs",
        photo: "/blocks/app-banner/cliffs.webp",
        alt: "High dark cliffs with white surf at their feet",
        name: "Over the high cliffs",
        detail: "Clifftop path, bed at an inn",
        km: 13,
        hours: "5 h",
        climb: 340,
        focus: 0.06,
      },
      {
        id: "head",
        photo: "/blocks/app-banner/head.webp",
        alt: "A broken rocky coast with a green field on top",
        name: "Round the headland",
        detail: "Grass path, bed at a farm",
        km: 16,
        hours: "5 h",
        climb: 190,
        focus: 0.12,
      },
      {
        id: "light",
        photo: "/blocks/app-banner/light.webp",
        alt: "A white lighthouse on black rocks at dusk",
        name: "Out to the lighthouse",
        detail: "Rocky shore, train home",
        km: 10,
        hours: "3 h",
        climb: 60,
        focus: 0.13,
      },
    ],
  },
];

export const DAYS = WALKS.flatMap((walk) => walk.days);

/** From a place in the band to the walk it belongs to and the day in that walk. */
export function locate(index: number) {
  let first = 0;
  for (const walk of WALKS) {
    if (index < first + walk.days.length) return { walk, first, day: index - first };
    first += walk.days.length;
  }
  return { walk: WALKS[0], first: 0, day: 0 };
}

export const distance = (walk: Walk) => walk.days.reduce((sum, day) => sum + day.km, 0);
