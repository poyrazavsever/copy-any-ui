export type RoomId = "kitchen" | "living" | "hall" | "bedroom" | "bathroom";
export type Power = "Quiet" | "Normal" | "Strong";

export type Room = {
  id: RoomId;
  name: string;
  /** Left, top, width and height on the plan, in centimetres. */
  box: [number, number, number, number];
  /** Middle of the door to the hall. The hall itself has none. */
  door?: number;
};

/** The floor plan: every room opens onto the hall. Replace with the map your robot sends. */
export const PLAN = {
  width: 760,
  height: 910,
  dock: { x: 715, y: 460 },
  rooms: [
    { id: "kitchen", name: "Kitchen", box: [0, 80, 320, 320], door: 220 },
    { id: "living", name: "Living room", box: [320, 0, 440, 400], door: 430 },
    { id: "bedroom", name: "Bedroom", box: [0, 520, 450, 390], door: 330 },
    { id: "bathroom", name: "Bathroom", box: [450, 520, 310, 270], door: 540 },
    { id: "hall", name: "Hall", box: [0, 400, 760, 120] },
  ] as Room[],
};

export const ROBOT = {
  name: "Pebble",
  battery: 82,
  power: "Normal" as Power,
  /** Picked for the next round, in the order of the plan. */
  rooms: ["kitchen", "living", "hall"] as RoomId[],
};

export const POWERS: Power[] = ["Quiet", "Normal", "Strong"];

const MINUTES_PER_METRE = 1.1;
const BATTERY_PER_METRE = 0.6;

export const metres = (room: Room) => Math.round((room.box[2] * room.box[3]) / 10000);
export const minutes = (area: number) => Math.round(area * MINUTES_PER_METRE);
export const batteryAfter = (area: number) => Math.round(ROBOT.battery - area * BATTERY_PER_METRE);
