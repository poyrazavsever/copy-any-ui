export type LampId = "bedside" | "lounge" | "kitchen" | "hall";

export type Lamp = {
  id: LampId;
  name: string;
  kind: "table" | "pendant";
  /** Brightness in percent. It is kept while the lamp is off. */
  level: number;
  on: boolean;
};

/** Your lamps: replace with the ones from your smart home service. */
export const LAMPS: Lamp[] = [
  { id: "bedside", name: "Bedside", kind: "table", level: 64, on: true },
  { id: "kitchen", name: "Kitchen", kind: "pendant", level: 90, on: true },
  { id: "lounge", name: "Lounge", kind: "table", level: 35, on: false },
  { id: "hall", name: "Hall", kind: "pendant", level: 40, on: true },
];

/** A lamp that was dimmed all the way down comes back at this level. */
export const COMFORT = 40;

/** Minutes until a lamp switches itself off. Nought means it stays on. */
export const AFTER = [0, 15, 30, 60];

export const shownLevel = (lamp: Lamp) => (lamp.on ? lamp.level : 0);
