import type { ImageSource } from "expo-image";

export type BrokenId = "door" | "heater" | "tap" | "lamp";
export type Part = { name: string; price: number };

export type Broken = {
  id: BrokenId;
  name: string;
  /** What can be wrong with it. The first one is picked for you. */
  faults: string[];
  tools: string[];
  /** What was done on the day, in order. */
  done: string[];
  /** What was used, in cents. */
  parts: Part[];
};

export const BROKEN: Broken[] = [
  {
    id: "door",
    name: "Door",
    faults: ["Sticks", "Will not lock", "Squeaks"],
    tools: ["Plane and sandpaper", "Spare hinges", "Oil"],
    done: ["Take the door down", "Plane the lower edge", "Oil the hinges"],
    parts: [{ name: "Two hinges", price: 740 }],
  },
  {
    id: "heater",
    name: "Heater",
    faults: ["Stays cold", "Leaks", "Knocks"],
    tools: ["Radiator key", "Valves in two sizes", "Sealing rings"],
    done: ["Let the air out", "Change the valve", "Warm the room to 21°"],
    parts: [{ name: "Valve", price: 1450 }],
  },
  {
    id: "tap",
    name: "Tap",
    faults: ["Drips", "No hot water", "Is loose"],
    tools: ["Pipe wrench", "Washers in all sizes", "Sealing tape"],
    done: ["Turn the water off", "Change the washer", "Run it for ten minutes"],
    parts: [{ name: "Washer and tape", price: 420 }],
  },
  {
    id: "lamp",
    name: "Lamp",
    faults: ["Stays dark", "Flickers", "Hums"],
    tools: ["Voltage tester", "Lamp holders", "Ladder"],
    done: ["Take the fuse out", "Change the lamp holder", "Leave it on for a while"],
    parts: [{ name: "Lamp holder", price: 690 }],
  },
];

export type Helper = {
  id: string;
  name: string;
  trade: string;
  picture: ImageSource;
  day: string;
  hour: string;
  /** In cents. */
  firstHour: number;
  nextHour: number;
};

export const HELPERS: Helper[] = [
  {
    id: "ada",
    name: "Ada",
    trade: "Plumber, eleven years",
    picture: require("./pictures/ada.webp"),
    day: "Today",
    hour: "16:00",
    firstHour: 5200,
    nextHour: 3800,
  },
  {
    id: "sam",
    name: "Sam",
    trade: "Handyman, six years",
    picture: require("./pictures/sam.webp"),
    day: "Tomorrow",
    hour: "9:00",
    firstHour: 4400,
    nextHour: 3400,
  },
];

export const euros = (cents: number) =>
  `€${cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100)}`;
export const bill = (cents: number) => `€${(cents / 100).toFixed(2)}`;
