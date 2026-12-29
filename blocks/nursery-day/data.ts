/** The seven stops. `light` is the wall colour at that hour, `to` is where it has got to by the next one. */
export const STOPS = [
  { id: "coats", time: "7:30", name: "Coat peg", light: "#ffbd98", to: "#ffc8a7" },
  { id: "breakfast", time: "8:15", name: "Breakfast", light: "#ffcdae", to: "#ffdcc6" },
  { id: "garden", time: "9:45", name: "Garden", light: "#fde4d6", to: "#efe6ee" },
  { id: "nap", time: "11:15", name: "Nap", light: "#c5d1ec", to: "#cddaf2" },
  { id: "lunch", time: "12:30", name: "Lunch", light: "#d9e8fb", to: "#cce0f9" },
  { id: "story", time: "15:30", name: "Story", light: "#b7cff2", to: "#a9c3ee" },
  { id: "goodbye", time: "17:30", name: "Goodbye", light: "#98b3e6", to: "#88a5de" },
] as const;

export const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
export const OPEN_WEEKS = 50;
export const MIN_DAYS = 2;

export const ROOMS = [
  { id: "low", name: "Low Room", age: "Ones", children: 9, adults: 3, each: "three", day: 78 },
  {
    id: "middle",
    name: "Middle Room",
    age: "Twos",
    children: 12,
    adults: 3,
    each: "four",
    day: 72,
  },
  {
    id: "tall",
    name: "Tall Room",
    age: "Threes and fours",
    children: 14,
    adults: 2,
    each: "seven",
    day: 66,
  },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];

export const roomOf = (id: RoomId) => ROOMS.find((r) => r.id === id) ?? ROOMS[0];
export const monthly = (day: number, days: number) => Math.round((day * days * OPEN_WEEKS) / 12);
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

/** Full-week places still free for a start in that month, in the order of ROOMS. */
export const PLACES = [
  { month: "January", free: [0, 1, 0] },
  { month: "February", free: [0, 1, 2] },
  { month: "March", free: [1, 1, 2] },
  { month: "April", free: [1, 2, 3] },
  { month: "May", free: [2, 2, 3] },
  { month: "June", free: [2, 4, 5] },
] as const;

/** Settling in. Hours as decimals; `stay` is how long a parent is in the room. */
export const SETTLING = [
  { day: "Monday", from: 10, to: 11, stay: 1, note: "You both play" },
  { day: "Tuesday", from: 10, to: 11, stay: 1, note: "Same again" },
  { day: "Wednesday", from: 10, to: 11.5, stay: 1, note: "You go for half an hour" },
  { day: "Thursday", from: 9.5, to: 11.25, stay: 0.5, note: "You go for longer" },
  { day: "Friday", from: 9.5, to: 12.25, stay: 0.25, note: "First nap here" },
  { day: "Monday", from: 9.5, to: 13.25, stay: 0.25, note: "First lunch" },
  { day: "Tuesday", from: 9, to: 13.25, stay: 0, note: "Goodbye at the door" },
  { day: "Wednesday", from: 8.25, to: 15.5, stay: 0, note: "Breakfast too" },
  { day: "Thursday", from: 8.25, to: 16, stay: 0, note: "Stays for the story" },
  { day: "Friday", from: 7.5, to: 17.5, stay: 0, note: "A whole day" },
] as const;

export const clock = (h: number) =>
  `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

export const MENU = [
  { day: "Monday", lunch: "Red lentil dal, rice and cucumber", snack: "Pear and oatcakes" },
  { day: "Tuesday", lunch: "Chicken and leek pie with peas", snack: "Banana and yoghurt" },
  { day: "Wednesday", lunch: "Pasta with tomato and white beans", snack: "Hummus on toast" },
  { day: "Thursday", lunch: "Fish pie and broccoli", snack: "Soft plums and cheese" },
  { day: "Friday", lunch: "Jollof rice with roast squash", snack: "Rice pudding" },
] as const;
