import type { ImageSource } from "expo-image";

export type Exercise = {
  id: string;
  name: string;
  photo: ImageSource;
  sets: number;
  weight: number;
  unit: string;
  reps: number;
};

/** The plan of the day. Replace it with your own; the weights are where the steppers start. */
export const PLAN: Exercise[] = [
  {
    id: "swing",
    name: "Kettlebell swing",
    photo: require("./pictures/kettlebell.webp"),
    sets: 3,
    weight: 35,
    unit: "lb",
    reps: 12,
  },
  {
    id: "row",
    name: "Dumbbell row",
    photo: require("./pictures/dumbbells.webp"),
    sets: 3,
    weight: 40,
    unit: "lb",
    reps: 10,
  },
  {
    id: "ring",
    name: "Ring row",
    photo: require("./pictures/ring.webp"),
    sets: 3,
    weight: 0,
    unit: "lb added",
    reps: 8,
  },
  {
    id: "press",
    name: "Plate press",
    photo: require("./pictures/plates.webp"),
    sets: 3,
    weight: 45,
    unit: "lb",
    reps: 10,
  },
];
export const PLAN_NAME = "Full body";
export const PLAN_TEXT = "About 40 minutes";
/** Sets already done when the app opens: one kettlebell set. */
export const DONE = [1, 0, 0, 0];

export const REST_SECONDS = 75;
export const WEIGHT_STEP = 5;
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
