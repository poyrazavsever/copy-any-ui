/** What the setup knows. Always kept in centimetres and kilograms, whatever is on the ruler. */
export type Body = { cm: number; kg: number; goal: GoalId };
export type HeightUnit = "cm" | "ft";
export type WeightUnit = "kg" | "lb";
export type GoalId = "less" | "same" | "strong";

export const START: Body = { cm: 172, kg: 68, goal: "same" };

export const GOALS: { id: GoalId; name: string; text: string }[] = [
  { id: "less", name: "Lose a little", text: "Small changes, no rush" },
  { id: "same", name: "Stay as I am", text: "Hold this weight" },
  { id: "strong", name: "Get stronger", text: "Train more, eat enough" },
];

/** One kind of ruler: its marks, its numbers and how they turn into the kept unit. */
export type Scale = {
  min: number;
  max: number;
  /** Value of one mark, and how many marks belong to one number on the ruler. */
  mark: number;
  group: number;
  label: (value: number) => string;
  show: (value: number) => string;
  unit: string;
  from: (kept: number) => number;
  to: (value: number) => number;
};

const plain = (value: number) => `${value}`;

export const HEIGHT: Record<HeightUnit, Scale> = {
  cm: {
    min: 120,
    max: 220,
    mark: 1,
    group: 10,
    label: plain,
    show: plain,
    unit: "cm",
    from: (cm) => cm,
    to: (cm) => cm,
  },
  ft: {
    min: 48,
    max: 86,
    mark: 1,
    group: 12,
    label: (inches) => `${inches / 12}′`,
    show: (inches) => `${Math.floor(inches / 12)}′${inches % 12}″`,
    unit: "",
    from: (cm) => cm / 2.54,
    to: (inches) => inches * 2.54,
  },
};

export const WEIGHT: Record<WeightUnit, Scale> = {
  kg: {
    min: 35,
    max: 180,
    mark: 0.5,
    group: 10,
    label: plain,
    show: plain,
    unit: "kg",
    from: (kg) => kg,
    to: (kg) => kg,
  },
  lb: {
    min: 80,
    max: 400,
    mark: 1,
    group: 10,
    label: plain,
    show: plain,
    unit: "lb",
    from: (kg) => kg / 0.45359237,
    to: (lb) => lb * 0.45359237,
  },
};

export const marksIn = (scale: Scale) => Math.round((scale.max - scale.min) / scale.mark);
export const indexOf = (scale: Scale, kept: number) =>
  Math.min(marksIn(scale), Math.max(0, Math.round((scale.from(kept) - scale.min) / scale.mark)));
export const valueAt = (scale: Scale, index: number) => scale.min + index * scale.mark;
/** A kept value in words, for example "172 cm". */
export const inWords = (scale: Scale, kept: number) =>
  `${scale.show(valueAt(scale, indexOf(scale, kept)))} ${scale.unit}`.trim();
