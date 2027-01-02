/** The weeks that have a length to show. */
export const FIRST = 8;
export const LAST = 40;

/** Usual length in centimetres from week 8 on. Averages: healthy babies are shorter and longer. */
const LENGTHS = [
  [1.6, 2.3, 3.1, 4.1, 5.4, 7.4, 8.7, 10.1, 11.6, 13, 14.2, 15.3],
  [25.6, 26.7, 27.8, 28.9, 30, 34.6, 35.6, 36.6, 37.6, 38.6],
  [39.9, 41.1, 42.4, 43.7, 45, 46.2, 47.4, 48.6, 49.8, 50.7, 51.2],
].flat();

/** Until week 20 the legs are folded up, so the length is taken without them. */
const WITH_LEGS = 20;

export type Thing = "clip" | "peg" | "pencil" | "spoon" | "pin" | "ukulele";

/** Everyday things and their real length in centimetres; each serves up to and including a week. */
export const THINGS: { id: Thing; name: string; long: number; until: number }[] = [
  { id: "clip", name: "large paper clip", long: 5, until: 11 },
  { id: "peg", name: "clothes peg", long: 7.5, until: 13 },
  { id: "pencil", name: "new pencil", long: 17.5, until: 19 },
  { id: "spoon", name: "wooden spoon", long: 30, until: 24 },
  { id: "pin", name: "rolling pin", long: 40, until: 30 },
  { id: "ukulele", name: "small ukulele", long: 53, until: LAST },
];

export const inRange = (week: number) => Math.min(Math.max(week, FIRST), LAST);

export function sizeIn(week: number) {
  const at = inRange(week);
  const long = LENGTHS[at - FIRST] ?? 0;
  const thing = THINGS.find((one) => at <= one.until) ?? THINGS[THINGS.length - 1];
  return {
    thing,
    /** Share of the thing's length. */
    part: long / (thing?.long ?? long),
    label: `${long < 10 ? long.toFixed(1) : Math.round(long)} cm`,
    way: at < WITH_LEGS ? "head to bottom" : "head to heel",
  };
}
