/** Opening hours, who works when, and which chairs are already taken. Times are minutes after midnight. */

export type DayId = "tue" | "wed" | "thu" | "fri" | "sat";
export type BarberId = "ines" | "dov" | "marnie";

const at = (hour: number, minute = 0) => hour * 60 + minute;

export const DAYS: { id: DayId; name: string; weekday: number; open: number; close: number }[] = [
  { id: "tue", name: "Tuesday", weekday: 2, open: at(9), close: at(18) },
  { id: "wed", name: "Wednesday", weekday: 3, open: at(9), close: at(18) },
  { id: "thu", name: "Thursday", weekday: 4, open: at(9), close: at(18) },
  { id: "fri", name: "Friday", weekday: 5, open: at(9), close: at(19) },
  { id: "sat", name: "Saturday", weekday: 6, open: at(8), close: at(16) },
];

type Taken = [from: number, to: number][];

export const BARBERS: {
  id: BarberId;
  name: string;
  works: string;
  taken: Partial<Record<DayId, Taken>>;
}[] = [
  {
    id: "ines",
    name: "Ines",
    works: "Every day",
    taken: {
      tue: [
        [at(9), at(10)],
        [at(11, 30), at(14)],
        [at(16), at(17)],
      ],
      wed: [
        [at(9, 30), at(11)],
        [at(12), at(13)],
        [at(15), at(18)],
      ],
      thu: [
        [at(9), at(12)],
        [at(13), at(14, 30)],
        [at(17), at(18)],
      ],
      fri: [
        [at(9), at(13)],
        [at(14), at(16)],
        [at(17), at(18, 30)],
      ],
      sat: [
        [at(8), at(11, 30)],
        [at(12), at(14)],
      ],
    },
  },
  {
    id: "dov",
    name: "Dov",
    works: "Wed to Sat",
    taken: {
      wed: [
        [at(9), at(9, 30)],
        [at(12), at(13)],
        [at(14), at(15, 30)],
      ],
      thu: [
        [at(10), at(11)],
        [at(12), at(13)],
        [at(15), at(17)],
      ],
      fri: [
        [at(9, 30), at(12)],
        [at(13), at(15)],
        [at(16), at(19)],
      ],
      sat: [
        [at(8), at(10)],
        [at(10, 30), at(13)],
        [at(14, 30), at(16)],
      ],
    },
  },
  {
    id: "marnie",
    name: "Marnie",
    works: "Tue, Fri, Sat",
    taken: {
      tue: [
        [at(10, 30), at(11, 30)],
        [at(13), at(14)],
        [at(15), at(16, 30)],
      ],
      fri: [
        [at(9), at(10, 30)],
        [at(12), at(13, 30)],
        [at(15, 30), at(17)],
      ],
      sat: [
        [at(8, 30), at(12)],
        [at(13), at(15)],
      ],
    },
  },
];

export const worksOn = (barber: BarberId | "any", day: DayId) =>
  BARBERS.some((b) => (barber === "any" || b.id === barber) && b.taken[day]);

/** Every half hour with enough room for the whole visit before the next customer or closing. */
export function freeTimes(barber: BarberId | "any", dayId: DayId, minutes: number) {
  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0];
  const need = Math.max(minutes, 5);
  const list: { start: number; barber: string }[] = [];
  for (let start = day.open; start + need <= day.close; start += 30) {
    const who = BARBERS.find(
      (b) =>
        (barber === "any" || b.id === barber) &&
        b.taken[dayId]?.every(([from, to]) => start + need <= from || start >= to),
    );
    if (who) list.push({ start, barber: who.name });
  }
  return list;
}

export const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

/** Cheaper mornings: money off any adult haircut that starts before noon. */
export const MORNING_OFF = 4;
export const MORNINGS: Partial<Record<DayId, { who: string; claim: string }>> = {
  tue: { who: "65 and over", claim: "I am 65 or over" },
  wed: { who: "Students", claim: "I have a student card" },
};
export const isMorning = (t: number) => t < at(12);
