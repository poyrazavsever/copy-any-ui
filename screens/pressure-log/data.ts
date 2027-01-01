export type Part = "morning" | "evening";
export type Arm = "left arm" | "right arm";
export type Seat = "sitting" | "lying down";
export type Reading = {
  day: number;
  part: Part;
  high: number;
  low: number;
  pulse: number;
  arm: Arm;
  seat: Seat;
};
export type Band = { low: number; high: number };

/** Everything here is sample data: put the person's own readings in its place. */
export const MONTH = "May";
export const TODAY = 19;
/** What the doctor told this person to stay within. It is a setting, never a judgement. */
export const BAND: Band = { low: 80, high: 130 };
/** What the wheels show when the page opens. */
export const NEXT: Reading = {
  day: TODAY,
  part: "evening",
  high: 126,
  low: 81,
  pulse: 67,
  arm: "left arm",
  seat: "sitting",
};

const read = (day: number, part: Part, high: number, low: number, pulse: number): Reading => ({
  day,
  part,
  high,
  low,
  pulse,
  arm: "left arm",
  seat: "sitting",
});
export const READINGS: Reading[] = [
  read(1, "morning", 138, 88, 72),
  read(1, "evening", 131, 84, 70),
  read(2, "morning", 141, 90, 74),
  read(3, "morning", 136, 87, 71),
  read(3, "evening", 129, 83, 69),
  read(5, "morning", 139, 89, 73),
  read(5, "evening", 133, 85, 70),
  read(6, "morning", 135, 86, 71),
  read(7, "evening", 127, 82, 68),
  read(8, "morning", 134, 86, 70),
  read(9, "morning", 132, 85, 69),
  read(9, "evening", 126, 80, 66),
  read(11, "morning", 133, 84, 70),
  read(11, "evening", 128, 82, 67),
  read(12, "morning", 130, 84, 68),
  read(13, "evening", 124, 79, 65),
  read(14, "morning", 131, 83, 69),
  read(15, "morning", 129, 82, 68),
  read(15, "evening", 123, 78, 66),
  read(17, "morning", 130, 83, 67),
  read(17, "evening", 125, 80, 65),
  read(18, "morning", 128, 82, 68),
  read(18, "evening", 122, 78, 64),
  read(19, "morning", 127, 81, 66),
];

const NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** The first of the sample month is a Friday. */
export const dayName = (day: number) => NAMES[(day + 4) % 7] ?? "";

export type Mean = { high: number; low: number; pulse: number; count: number };
/** Averages in whole numbers, the way a monitor shows them. */
export function mean(list: Reading[]): Mean | null {
  const count = list.length;
  if (count === 0) return null;
  const of = (key: "high" | "low" | "pulse") =>
    Math.round(list.reduce((sum, one) => sum + one[key], 0) / count);
  return { high: of("high"), low: of("low"), pulse: of("pulse"), count };
}

/** The summary as plain text, for a message or a mail. */
export function asText(list: Reading[], note: string) {
  const all = mean(list);
  const row = (name: string, one: Mean | null) =>
    one
      ? `${name}: ${one.high}/${one.low}, pulse ${one.pulse} (${one.count} readings)`
      : `${name}: none`;
  return [
    `Blood pressure, 1 to ${TODAY} ${MONTH}`,
    row("Average", all),
    row("Mornings", mean(list.filter((one) => one.part === "morning"))),
    row("Evenings", mean(list.filter((one) => one.part === "evening"))),
    ...(note.trim() ? [`Note: ${note.trim()}`] : []),
    "",
    ...list.map(
      (one) =>
        `${one.day} ${MONTH} ${one.part}: ${one.high}/${one.low}, pulse ${one.pulse}, ${one.arm}, ${one.seat}`,
    ),
  ].join("\n");
}
