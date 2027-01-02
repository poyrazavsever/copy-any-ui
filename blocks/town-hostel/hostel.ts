/** Everything the Moorhen page knows: rooms, beds, prices, evenings, extras and routes. Money in whole pounds. */

export const pounds = (value: number) => `£${value.toLocaleString("en-GB")}`;

/* The week on the page is 3 to 9 May. Day 0 is the Monday. */
const SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const WEEK = [0, 1, 2, 3, 4, 5, 6];
export const dayName = (day: number) => SHORT[day % 7];
export const dayDate = (day: number) => 3 + day;
export const dayLabel = (day: number) => `${dayName(day)} ${dayDate(day)} May`;
export const isBusy = (day: number) => day % 7 === 4 || day % 7 === 5;
export const MAX_NIGHTS = 7;

/* The house */

export type RoomId = "roof" | "twin" | "six" | "eight" | "kitchen" | "desk" | "bikes";

export interface HouseRoom {
  id: RoomId;
  name: string;
  title: string;
  text: string;
  facts: string[];
  /** Box in the drawing, in its own units. */
  box: [x: number, y: number, width: number, height: number];
  link?: [href: string, label: string];
}

export const HOUSE: HouseRoom[] = [
  {
    id: "roof",
    name: "Roof",
    title: "The roof",
    text: "Flat, sunny until about seven and the best seat for watching the rowers. Bring a jumper.",
    facts: ["Open 8:00 to 22:00", "Seats 20", "No smoking up here"],
    box: [250, 510, 510, 140],
  },
  {
    id: "bikes",
    name: "Bikes",
    title: "The bike room",
    text: "Roll straight in from the quay. There is a stand, a pump and a box of tools that mostly come back.",
    facts: ["Free for your own bike", "Room for 18", "Hire from £12 a day"],
    box: [250, 650, 160, 150],
  },
  {
    id: "kitchen",
    name: "Kitchen",
    title: "The kitchen",
    text: "Cook for yourself whenever you like, or sit down at half past seven and eat what somebody else made.",
    facts: ["Six hobs, two ovens", "One table for 22", "Tea and coffee are free"],
    box: [410, 650, 350, 150],
    link: ["#week", "See who cooks when"],
  },
  {
    id: "desk",
    name: "Front desk",
    title: "The front desk",
    text: "Keys, maps, a sofa and someone who knows when the last bus goes. Bags can wait here before and after your stay.",
    facts: ["Staffed 8:00 to 23:00", "Check in from 15:00", "Out by 10:30"],
    box: [760, 650, 450, 150],
    link: ["#way", "Find the front door"],
  },
  {
    id: "eight",
    name: "Eight-bed",
    title: "An eight-bed room",
    text: "Four bunks and a window over the river. Every bed has a lamp, a socket and a locker underneath.",
    facts: ["Three of these", "From £24 a night", "Shower room next door"],
    box: [760, 500, 450, 150],
    link: ["#bunks", "Choose a bunk in it"],
  },
  {
    id: "six",
    name: "Six-bed",
    title: "A six-bed room",
    text: "Three bunks, a small desk and more floor to spread a rucksack over. It looks out on Oar Street.",
    facts: ["Three of these", "From £27 a night", "One is women only"],
    box: [760, 350, 450, 150],
    link: ["#bunks", "Choose a bunk in it"],
  },
  {
    id: "twin",
    name: "Twin",
    title: "A twin in the attic",
    text: "Two proper beds under the roof and a door that is only yours. Mind your head on the left.",
    facts: ["Two of these", "£74 for the room", "Own shower"],
    box: [880, 210, 330, 140],
    link: ["#bunks", "See the twin"],
  },
];

/* Beds to book */

export type PlanId = "eight" | "six" | "twin";

export interface Bed {
  id: string;
  level: "upper" | "lower" | "single";
  window: boolean;
  taken?: boolean;
}

export interface Plan {
  id: PlanId;
  name: string;
  outside: string;
  /** A twin is let as one room for two people. */
  whole?: boolean;
  busyExtra: number;
  /** Each frame holds its beds from top to bottom. */
  frames: { place: "a" | "b" | "c" | "d"; beds: Bed[] }[];
}

const bunk = (upper: number, window: boolean, taken: "" | "upper" | "lower" | "both" = "") => [
  {
    id: `${upper}`,
    level: "upper" as const,
    window,
    taken: taken === "upper" || taken === "both",
  },
  {
    id: `${upper + 1}`,
    level: "lower" as const,
    window,
    taken: taken === "lower" || taken === "both",
  },
];

export const PLANS: Plan[] = [
  {
    id: "eight",
    name: "Eight-bed",
    outside: "River",
    busyExtra: 4,
    frames: [
      { place: "a", beds: bunk(1, true, "lower") },
      { place: "b", beds: bunk(3, true) },
      { place: "c", beds: bunk(5, false) },
      { place: "d", beds: bunk(7, false, "both") },
    ],
  },
  {
    id: "six",
    name: "Six-bed",
    outside: "Oar Street",
    busyExtra: 4,
    frames: [
      { place: "a", beds: bunk(1, true, "upper") },
      { place: "b", beds: bunk(3, true) },
      { place: "c", beds: bunk(5, false, "lower") },
    ],
  },
  {
    id: "twin",
    name: "Twin",
    outside: "River",
    whole: true,
    busyExtra: 10,
    frames: [
      { place: "a", beds: [{ id: "1", level: "single", window: true }] },
      { place: "b", beds: [{ id: "2", level: "single", window: true }] },
    ],
  },
];

const BASE = { eight: { upper: 24, lower: 27 }, six: { upper: 27, lower: 30 } };
const WINDOW = 3;
const TWIN = 74;

/** Price of one quiet night: the bed, or the whole room for a twin. */
export function nightly(plan: Plan, bed: Bed) {
  if (plan.id === "twin" || bed.level === "single") return TWIN;
  return BASE[plan.id][bed.level] + (bed.window ? WINDOW : 0);
}

/* What costs extra */

export type ExtraId = "towel" | "breakfast" | "late" | "wash" | "bike";

export interface Extra {
  id: ExtraId;
  name: string;
  note: string;
  price: number;
  per: string;
  perNight?: boolean;
  perGuest?: boolean;
}

export const EXTRAS: Extra[] = [
  {
    id: "breakfast",
    name: "Breakfast",
    note: "Porridge, eggs, toast and fruit",
    price: 6,
    per: "a morning",
    perNight: true,
    perGuest: true,
  },
  {
    id: "towel",
    name: "A towel",
    note: "Yours for the whole stay",
    price: 3,
    per: "a stay",
    perGuest: true,
  },
  { id: "wash", name: "Laundry", note: "One load, washed and dried", price: 5, per: "a load" },
  { id: "bike", name: "Hire a bike", note: "With lock and lights", price: 12, per: "a day" },
  {
    id: "late",
    name: "Late check-out",
    note: "Keep the bed until 14:00",
    price: 8,
    per: "once",
  },
];

/** Adds up a stay. All sums on the page come from here. */
export function reckon(plan: Plan, bed: Bed, arrive: number, nights: number, extras: ExtraId[]) {
  const quiet = nightly(plan, bed);
  const busy = quiet + plan.busyExtra;
  const list = Array.from({ length: nights }, (_, index) => arrive + index);
  const busyNights = list.filter(isBusy).length;
  const quietNights = nights - busyNights;
  const guests = plan.whole ? 2 : 1;
  const added = EXTRAS.filter((extra) => extras.includes(extra.id)).map((extra) => {
    const times = (extra.perNight ? nights : 1) * (extra.perGuest ? guests : 1);
    return { id: extra.id, name: extra.name, times, sum: times * extra.price };
  });
  const sleep = quietNights * quiet + busyNights * busy;
  const total = sleep + added.reduce((sum, item) => sum + item.sum, 0);
  return { quiet, busy, quietNights, busyNights, added, sleep, total };
}

/* This week's evenings */

export type Dish = "soup" | "pierogi" | "toast" | "curry" | "sandwich" | "pizza" | "roast";

export const EVENINGS: {
  cook: string;
  dish: Dish;
  line: string;
  price: number;
  detail: string;
  after: string;
}[] = [
  {
    cook: "Leila",
    dish: "soup",
    line: "Leila makes red lentil soup",
    price: 4,
    detail: "With flatbread. No meat, no dairy.",
    after: "Map night: plan tomorrow's walk with Bram",
  },
  {
    cook: "Bartek",
    dish: "pierogi",
    line: "Bartek folds potato and cheese pierogi",
    price: 5,
    detail: "Vegetarian. Folding starts at five, join in.",
    after: "Cards at the long table",
  },
  {
    cook: "Nobody",
    dish: "toast",
    line: "Nobody cooks, so it is toast",
    price: 0,
    detail: "Free bread, butter and whatever is in the jar.",
    after: "Evening swim from the slipway, if the river is calm",
  },
  {
    cook: "Nurul",
    dish: "curry",
    line: "Nurul cooks chickpea curry and rice",
    price: 5,
    detail: "No meat, no dairy. Mild, with chilli on the side.",
    after: "Quiz on the roof, teams of strangers",
  },
  {
    cook: "Hamish",
    dish: "sandwich",
    line: "Hamish does fish finger sandwiches",
    price: 4,
    detail: "Contains fish and gluten. Bean version on request.",
    after: "Borrowed guitars, open to anybody",
  },
  {
    cook: "Everyone",
    dish: "pizza",
    line: "Everyone makes pizza",
    price: 3,
    detail: "We bring the dough, you bring a topping.",
    after: "Rooftop, string lights, home by ten",
  },
  {
    cook: "Yusra",
    dish: "roast",
    line: "Yusra roasts a tray of vegetables",
    price: 5,
    detail: "With couscous. No meat, no dairy.",
    after: "A film in the lounge, house vote",
  },
];

/* The kitchen: hobs in use at each hour from 7 to 22 */

export const HOBS = 6;
export const FIRST_HOUR = 7;
export const HOBS_IN_USE = [2, 5, 4, 1, 0, 2, 3, 1, 0, 1, 2, 4, 6, 4, 2, 1];

/* From the station */

export type WayId = "walk" | "bus" | "taxi";

export const WAYS: {
  id: WayId;
  name: string;
  minutes: number;
  cost: string;
  steps: string[];
}[] = [
  {
    id: "walk",
    name: "Walk",
    minutes: 14,
    cost: "Free",
    steps: [
      "Leave by the clock side and go down Station Hill.",
      "Cross Market Place, keeping the church on your left.",
      "Take the footbridge. We are the house with the red roof.",
    ],
  },
  {
    id: "bus",
    name: "Bus 6",
    minutes: 8,
    cost: "£2",
    steps: [
      "Stop B is outside the ticket hall, every 20 minutes.",
      "Get off at Oar Street, the second stop after the bridge.",
      "Walk back towards the water for one minute.",
    ],
  },
  {
    id: "taxi",
    name: "Taxi",
    minutes: 5,
    cost: "About £7",
    steps: [
      "The rank is to the right of the station door.",
      "Ask for the Moorhen on Oar Street.",
      "After 23:00, use the door code we send you.",
    ],
  },
];
