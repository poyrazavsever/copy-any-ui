export type Kind = "strength" | "cardio" | "core";
export type Exercise = {
  id: string;
  name: string;
  sets: number;
  /** Repetitions, or a time such as "45 s". */
  reps: number | string;
  /** Zero for work without a weight. */
  kg: number;
  kcal: number;
  kind: Kind;
  photo: "barbell" | "kettlebell" | "plate" | "mat";
};
export type Day = { name: string; date: number; title: string; minutes: number; list: Exercise[] };

const ex = (
  name: string,
  sets: number,
  reps: number | string,
  kg: number,
  kcal: number,
  kind: Kind,
  photo: Exercise["photo"],
): Exercise => ({ id: name, name, sets, reps, kg, kcal, kind, photo });

export const week: Day[] = [
  {
    name: "Monday",
    date: 12,
    title: "Push day",
    minutes: 48,
    list: [
      ex("Bench press", 5, 5, 60, 105, "strength", "barbell"),
      ex("Overhead press", 4, 8, 35, 85, "strength", "barbell"),
      ex("Kettlebell clean", 4, 10, 20, 90, "cardio", "kettlebell"),
      ex("Plate raise", 3, 12, 10, 45, "strength", "plate"),
      ex("Plank", 3, "45 s", 0, 40, "core", "mat"),
    ],
  },
  {
    name: "Tuesday",
    date: 13,
    title: "Engine day",
    minutes: 40,
    list: [
      ex("Kettlebell swing", 6, 15, 20, 150, "cardio", "kettlebell"),
      ex("Plate step-up", 5, 12, 10, 90, "cardio", "plate"),
      ex("Side plank", 4, "30 s", 0, 45, "core", "mat"),
      ex("Dead bug", 3, 10, 0, 30, "core", "mat"),
    ],
  },
  {
    name: "Wednesday",
    date: 14,
    title: "Leg day",
    minutes: 52,
    list: [
      ex("Back squat", 5, 5, 80, 120, "strength", "barbell"),
      ex("Romanian deadlift", 4, 8, 60, 95, "strength", "barbell"),
      ex("Kettlebell swing", 4, 15, 20, 105, "cardio", "kettlebell"),
      ex("Plate step-up", 4, 12, 10, 70, "cardio", "plate"),
      ex("Plank", 3, "45 s", 0, 40, "core", "mat"),
    ],
  },
  {
    name: "Thursday",
    date: 15,
    title: "Pull day",
    minutes: 46,
    list: [
      ex("Deadlift", 5, 3, 100, 115, "strength", "barbell"),
      ex("Bent-over row", 4, 8, 50, 90, "strength", "barbell"),
      ex("Kettlebell row", 4, 10, 20, 70, "strength", "kettlebell"),
      ex("Side plank", 4, "30 s", 0, 45, "core", "mat"),
    ],
  },
  {
    name: "Friday",
    date: 16,
    title: "Carry day",
    minutes: 44,
    list: [
      ex("Kettlebell carry", 5, "40 m", 0, 110, "cardio", "kettlebell"),
      ex("Goblet squat", 4, 10, 20, 85, "strength", "kettlebell"),
      ex("Plate press", 4, 12, 10, 60, "strength", "plate"),
      ex("Dead bug", 3, 10, 0, 30, "core", "mat"),
    ],
  },
  {
    name: "Saturday",
    date: 17,
    title: "Long circuit",
    minutes: 60,
    list: [
      ex("Kettlebell swing", 6, 15, 20, 150, "cardio", "kettlebell"),
      ex("Front squat", 5, 6, 60, 125, "strength", "barbell"),
      ex("Plate step-up", 5, 12, 10, 90, "cardio", "plate"),
      ex("Plank", 4, "45 s", 0, 55, "core", "mat"),
    ],
  },
  {
    name: "Sunday",
    date: 18,
    title: "Easy day",
    minutes: 20,
    list: [
      ex("Hip stretch", 3, "2 min", 0, 25, "core", "mat"),
      ex("Back stretch", 3, "2 min", 0, 25, "core", "mat"),
      ex("Dead bug", 3, 10, 0, 30, "core", "mat"),
    ],
  },
];

export const extras: Exercise[] = [
  ex("Hollow hold", 3, "30 s", 0, 30, "core", "mat"),
  ex("Kettlebell halo", 3, 10, 20, 35, "strength", "kettlebell"),
  ex("Plate twist", 3, 20, 10, 40, "core", "plate"),
  ex("Hip thrust", 3, 10, 60, 65, "strength", "barbell"),
];

export const TODAY = 2;

export const kinds: { id: Kind; label: string }[] = [
  { id: "strength", label: "Strength" },
  { id: "cardio", label: "Cardio" },
  { id: "core", label: "Core" },
];

export const lifted = (e: Exercise) => (typeof e.reps === "number" ? e.sets * e.reps * e.kg : 0);

export const recipe = (e: Exercise) => `${e.sets} sets of ${e.reps}${e.kg ? `, ${e.kg} kg` : ""}`;
