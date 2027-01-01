/** Sample numbers. Replace them with the official table of your place. Minutes count from Thursday 0:00. */
export const PLACE = {
  island: "Holm Sand",
  /** The lowest part of the path, in metres on the tide table. */
  path: 1.8,
  /** One way over the sand, in minutes. */
  cross: 30,
  today: 1,
  now: 11 * 60 + 10,
};

export const DAYS = [
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
] as const;
export const DATES = DAYS.map((_, index) => `${8 + index} April`);
export const DAY = 24 * 60;

/** Every high and low water of the week: minute, metres. One more at each end closes the curve. */
export const TIDES: [number, number][] = [
  [-36, 0.8],
  [337, 5.8],
  [709, 0.7],
  [1076, 5.6],
  [1443, 0.7],
  [1815, 5.8],
  [2186, 0.7],
  [2553, 5.6],
  [2920, 0.7],
  [3292, 5.8],
  [3664, 0.7],
  [4031, 5.6],
  [4398, 0.8],
  [4770, 5.7],
  [5143, 0.9],
  [5510, 5.4],
  [5877, 0.9],
  [6251, 5.5],
  [6624, 1.1],
  [6991, 5.2],
  [7360, 1.2],
  [7734, 5.3],
  [8109, 1.3],
  [8477, 4.9],
  [8847, 1.4],
  [9224, 5],
  [9601, 1.6],
  [9971, 4.7],
  [10350, 1.6],
];

/** Between a high and a low the sea follows half a cosine, as the tide tables teach. */
export function levelAt(minute: number, tides: [number, number][]) {
  "worklet";
  for (let i = 1; i < tides.length; i++) {
    const [from, a] = tides[i - 1] ?? [0, 0];
    const [to, b] = tides[i] ?? [0, 0];
    if (minute > to && i < tides.length - 1) continue;
    return a + ((b - a) * (1 - Math.cos((Math.PI * (minute - from)) / (to - from)))) / 2;
  }
  return 0;
}

export type Opening = { from: number; to: number };

/** When the sea is lower than the path: one opening around every low water that goes deep enough. */
export const OPENINGS: Opening[] = (() => {
  const found: Opening[] = [];
  const last = TIDES[TIDES.length - 1]?.[0] ?? 0;
  for (let minute = 0, from = -1; minute <= last; minute++) {
    const dry = levelAt(minute, TIDES) < PLACE.path;
    if (dry && from < 0) from = minute;
    if (!dry && from >= 0) {
      // Open from the first dry minute, closed again on the last.
      if (from > 0) found.push({ from, to: minute - 1 });
      from = -1;
    }
  }
  return found;
})();

/** The opening in daylight, the one people walk in. */
export const walkOn = (day: number) =>
  OPENINGS.find(({ from }) => from > day * DAY + 8 * 60 && from < day * DAY + 18 * 60);

export const clock = (minute: number) => {
  const inDay = ((Math.round(minute) % DAY) + DAY) % DAY;
  return `${Math.floor(inDay / 60)}:${String(inDay % 60).padStart(2, "0")}`;
};
export const long = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ") || "0 min";
};
