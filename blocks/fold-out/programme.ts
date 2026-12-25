export type Day = {
  short: string;
  name: string;
  date: number;
  low: string;
  events: { time: string; title: string; place: string }[];
};

/** Everything happens in the three hours before and after the midday low tide. */
export const days: Day[] = [
  {
    short: "Wed",
    name: "Wednesday",
    date: 16,
    low: "11:02",
    events: [
      { time: "08:30", title: "Barefoot walk out", place: "Slipway" },
      { time: "10:00", title: "Choir for forty buckets", place: "North Bar" },
      { time: "12:30", title: "Bread, butter, cockles", place: "The Wreck" },
    ],
  },
  {
    short: "Thu",
    name: "Thursday",
    date: 17,
    low: "11:52",
    events: [
      { time: "09:15", title: "Drums under the pier", place: "Old Pier" },
      { time: "11:00", title: "A dance for wet sand", place: "North Bar" },
      { time: "13:30", title: "Who owns the sea floor?", place: "The Wreck" },
    ],
  },
  {
    short: "Fri",
    name: "Friday",
    date: 18,
    low: "12:42",
    events: [
      { time: "10:00", title: "Orchestra of kites", place: "Long Gut" },
      { time: "12:00", title: "Piano, slowly sinking", place: "The Wreck" },
      { time: "14:30", title: "Dam contest, under tens", place: "Mirror Pool" },
    ],
  },
  {
    short: "Sat",
    name: "Saturday",
    date: 19,
    low: "13:32",
    events: [
      { time: "10:45", title: "Brass band and its echo", place: "Old Pier" },
      { time: "13:00", title: "Lunch at the long table", place: "North Bar" },
      { time: "15:30", title: "Swim in the last pool", place: "Mirror Pool" },
    ],
  },
  {
    short: "Sun",
    name: "Sunday",
    date: 20,
    low: "14:22",
    events: [
      { time: "11:45", title: "Quiet hour, phones off", place: "Long Gut" },
      { time: "13:30", title: "Everybody sings", place: "North Bar" },
      { time: "17:00", title: "Home ahead of the water", place: "Slipway" },
    ],
  },
];

/** One place on each panel of the back, from west to east. */
export const places = [
  { name: "Slipway", x: 150, y: 176 },
  { name: "Old Pier", x: 440, y: 236 },
  { name: "The Wreck", x: 742, y: 392 },
  { name: "North Bar", x: 1052, y: 292 },
  { name: "Mirror Pool", x: 1352, y: 408 },
  { name: "Long Gut", x: 1640, y: 262 },
].map((p) => ({
  ...p,
  days: days.filter((d) => d.events.some((e) => e.place === p.name)).map((d) => d.short),
}));
