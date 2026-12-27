/** One source for opening hours: the busy chart and the visit section both read it. */

export const DAYS = [
  { name: "Monday", short: "Mon", open: 12, close: 23 },
  { name: "Tuesday", short: "Tue", open: 14, close: 23 },
  { name: "Wednesday", short: "Wed", open: 7, close: 23 },
  { name: "Thursday", short: "Thu", open: 7, close: 23 },
  { name: "Friday", short: "Fri", open: 7, close: 23 },
  { name: "Saturday", short: "Sat", open: 9, close: 20 },
  { name: "Sunday", short: "Sun", open: 9, close: 20 },
] as const;

export const FIRST_HOUR = 7;
export const HOURS = 16;
/** People allowed in the hall at the same time. */
export const ROOM = 90;

/** People in the hall on an ordinary week, from the opening hour on. */
export const PEOPLE: readonly (readonly number[])[] = [
  [14, 16, 15, 18, 27, 41, 58, 69, 66, 48, 21],
  [22, 26, 34, 52, 74, 86, 82, 61, 28],
  [9, 12, 10, 8, 11, 17, 15, 14, 22, 36, 49, 67, 78, 71, 46, 19],
  [8, 11, 9, 9, 12, 16, 14, 13, 19, 31, 44, 62, 73, 68, 43, 18],
  [10, 12, 9, 8, 13, 19, 18, 20, 28, 37, 42, 45, 40, 31, 22, 12],
  [24, 43, 61, 72, 76, 70, 63, 52, 38, 25, 13],
  [19, 38, 57, 70, 79, 77, 68, 55, 39, 24, 11],
];

export const peopleAt = (day: number, hour: number) =>
  hour < DAYS[day].open || hour >= DAYS[day].close ? null : PEOPLE[day][hour - DAYS[day].open];

export const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
