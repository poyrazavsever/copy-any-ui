import type { RoomId } from "./house";

export interface Lamp {
  /** Matches a bulb of the same room in house.ts. */
  id: string;
  name: string;
  on: boolean;
  /** Per cent. */
  level: number;
  watts: number;
}

export interface Room {
  id: RoomId;
  name: string;
  note: string;
  /** Degrees now, and what the heating aims for. The garden has no heating. */
  now: number;
  target: number | null;
  lamps: Lamp[];
  device: { name: string; on: boolean; busy: string; idle: string; watts: number };
}

export const LOWEST = 15;
export const HIGHEST = 25;

const lamp = (id: string, name: string, on: boolean, level: number, watts: number): Lamp => ({
  id,
  name,
  on,
  level,
  watts,
});

export const ROOMS: Room[] = [
  {
    id: "living",
    name: "Living room",
    note: "25 m², door to the deck",
    now: 21.5,
    target: 21.5,
    lamps: [
      lamp("floor", "Floor lamp", true, 80, 12),
      lamp("table", "Side table", true, 65, 7),
      lamp("shelf", "Bookshelf", false, 50, 6),
    ],
    device: { name: "Record player", on: true, busy: "Playing side B", idle: "Off", watts: 28 },
  },
  {
    id: "kitchen",
    name: "Kitchen",
    note: "20 m², seats four",
    now: 20.5,
    target: 20.5,
    lamps: [
      lamp("pendant", "Table pendant", true, 75, 14),
      lamp("counter", "Counter strip", true, 60, 9),
    ],
    device: { name: "Dishwasher", on: true, busy: "Done at 21:50", idle: "Emptied", watts: 640 },
  },
  {
    id: "study",
    name: "Study",
    note: "13 m², faces the birch",
    now: 18,
    target: 18,
    lamps: [lamp("desk", "Desk lamp", true, 70, 6), lamp("corner", "Reading lamp", false, 70, 9)],
    device: { name: "Printer", on: false, busy: "Ready", idle: "Asleep", watts: 11 },
  },
  {
    id: "bath",
    name: "Bathroom",
    note: "9 m², heated floor",
    now: 23,
    target: 23.5,
    lamps: [lamp("mirror", "Mirror light", true, 55, 10)],
    device: { name: "Towel rail", on: true, busy: "Warm until 22:30", idle: "Off", watts: 90 },
  },
  {
    id: "bedroom",
    name: "Bedroom",
    note: "18 m², two windows",
    now: 17.5,
    target: 17.5,
    lamps: [
      lamp("left", "Left bedside", true, 45, 5),
      lamp("right", "Right bedside", false, 45, 5),
    ],
    device: { name: "Humidifier", on: true, busy: "Holding 45 %", idle: "Off", watts: 24 },
  },
  {
    id: "hall",
    name: "Hall",
    note: "14 m², front door locked",
    now: 18.5,
    target: 18.5,
    lamps: [lamp("front", "By the door", true, 50, 6), lamp("back", "Far end", true, 40, 6)],
    device: { name: "Doorbell", on: true, busy: "Listening", idle: "Muted", watts: 3 },
  },
  {
    id: "garden",
    name: "Garden",
    note: "Deck, path and three trees",
    now: 4,
    target: null,
    lamps: [lamp("deck", "Deck lantern", true, 70, 5), lamp("path", "Path light", true, 60, 4)],
    device: { name: "Drip watering", on: false, busy: "On for 20 min", idle: "Resting", watts: 8 },
  },
];

export interface Scene {
  name: string;
  /** Level per lamp as "room.lamp"; lamps left out go dark. */
  lamps: Record<string, number>;
  targets: Partial<Record<RoomId, number>>;
}

export const SCENES: Scene[] = [
  {
    name: "Evening",
    lamps: {
      "living.floor": 80,
      "living.table": 65,
      "kitchen.pendant": 75,
      "kitchen.counter": 60,
      "study.desk": 70,
      "bath.mirror": 55,
      "bedroom.left": 45,
      "hall.front": 50,
      "hall.back": 40,
      "garden.deck": 70,
      "garden.path": 60,
    },
    targets: { living: 21.5, kitchen: 20.5, study: 18, bath: 23.5, bedroom: 17.5, hall: 18.5 },
  },
  {
    name: "Dinner",
    lamps: {
      "living.table": 40,
      "living.shelf": 55,
      "kitchen.pendant": 100,
      "kitchen.counter": 35,
      "hall.front": 30,
      "garden.deck": 90,
    },
    targets: { living: 20, kitchen: 21.5, study: 17, bath: 21, bedroom: 17.5, hall: 18.5 },
  },
  {
    name: "Bedtime",
    lamps: { "bedroom.left": 35, "bedroom.right": 35, "hall.back": 15, "garden.path": 30 },
    targets: { living: 17.5, kitchen: 17.5, study: 16.5, bath: 21, bedroom: 17, hall: 17 },
  },
];

export const degrees = (v: number) => v.toFixed(1).replace(".0", "");
