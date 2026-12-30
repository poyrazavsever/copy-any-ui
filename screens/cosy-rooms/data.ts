export type RoomId = "living" | "bedroom" | "lounge" | "bathroom";
export type Kind = "lamp" | "sound" | "blind" | "blanket" | "heat";

export type Device = {
  id: string;
  name: string;
  kind: Kind;
  /** Where it is in the photo, from the left and from the top, 0 to 1. */
  at: [number, number];
  /** Degrees for heating, 0 to 100 for everything else. */
  value: number;
};

export type Room = {
  id: RoomId;
  name: string;
  photo: number;
  /** Width over height of the photo. */
  shape: number;
  /** The part shown when the photo is cropped small, from the left and from the top. */
  focus: [string, string];
  devices: Device[];
};

/** Your rooms: a photo each, and where the devices are in it. */
export const ROOMS: Room[] = [
  {
    id: "living",
    name: "Living room",
    photo: require("./pictures/room.webp"),
    shape: 1500 / 999,
    focus: ["40%", "50%"],
    devices: [
      { id: "lamp", name: "Floor lamp", kind: "lamp", at: [0.375, 0.245], value: 70 },
      { id: "sound", name: "Speaker", kind: "sound", at: [0.77, 0.55], value: 0 },
      { id: "blind", name: "Blind", kind: "blind", at: [0.955, 0.26], value: 100 },
      { id: "heat", name: "Heating", kind: "heat", at: [0.545, 0.675], value: 21 },
    ],
  },
  {
    id: "bedroom",
    name: "Bedroom",
    photo: require("./pictures/bed.webp"),
    shape: 1000 / 917,
    focus: ["30%", "50%"],
    devices: [
      { id: "lamp", name: "Bedside lamp", kind: "lamp", at: [0.797, 0.49], value: 60 },
      { id: "blanket", name: "Warm blanket", kind: "blanket", at: [0.42, 0.79], value: 0 },
      { id: "heat", name: "Heating", kind: "heat", at: [0.24, 0.26], value: 18 },
    ],
  },
  {
    id: "lounge",
    name: "Lounge",
    photo: require("./pictures/lounge.webp"),
    shape: 1000 / 944,
    focus: ["75%", "50%"],
    devices: [
      { id: "lamp", name: "Table lamps", kind: "lamp", at: [0.69, 0.16], value: 80 },
      { id: "sound", name: "Speaker", kind: "sound", at: [0.3, 0.33], value: 25 },
      { id: "heat", name: "Heating", kind: "heat", at: [0.24, 0.62], value: 20 },
    ],
  },
  {
    id: "bathroom",
    name: "Bathroom",
    photo: require("./pictures/bath.webp"),
    shape: 1000 / 917,
    focus: ["85%", "80%"],
    devices: [
      { id: "blind", name: "Blind", kind: "blind", at: [0.46, 0.3], value: 100 },
      { id: "heat", name: "Floor heating", kind: "heat", at: [0.32, 0.93], value: 23 },
    ],
  },
];

/** What one tap on the evening button does to every device of a kind. */
export const EVENING: Partial<Record<Kind, number>> = {
  lamp: 35,
  sound: 20,
  blind: 0,
  blanket: 40,
};

export const COLDEST = 15;
export const WARMEST = 26;

export function clampValue(kind: Kind, value: number) {
  "worklet";
  const [low, high] = kind === "heat" ? [COLDEST, WARMEST] : [0, 100];
  return Math.min(high ?? 100, Math.max(low ?? 0, value));
}

export function says({ kind, value }: Device) {
  if (kind === "heat") return `${value}°`;
  if (kind === "blind") return value === 0 ? "Closed" : value === 100 ? "Open" : `${value}% open`;
  return value === 0 ? "Off" : `${value}%`;
}

/** The room in a few words, for the page with all rooms. */
export function summary({ devices }: Room) {
  const heat = devices.find((device) => device.kind === "heat");
  const lamp = devices.find((device) => device.kind === "lamp");
  const blind = devices.find((device) => device.kind === "blind");
  const light = lamp
    ? lamp.value > 0
      ? `lamp ${lamp.value}%`
      : "lamp off"
    : `blind ${blind && blind.value > 0 ? "open" : "closed"}`;
  return heat ? `${says(heat)}, ${light}` : light;
}

/** How dark the photo gets, 0 to 1: daylight counts for more than the lamp. */
export function duskOf({ devices }: Room) {
  const blind = devices.find((device) => device.kind === "blind");
  const lamp = devices.find((device) => device.kind === "lamp");
  const day = blind ? (100 - blind.value) / 100 : 0.3;
  const night = lamp ? (100 - lamp.value) / 100 : 0.5;
  return Math.min(0.6, day * 0.42 + night * 0.2);
}
