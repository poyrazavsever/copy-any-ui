import { PLAN, type Room, type RoomId } from "./data";

export type Point = { x: number; y: number };
/** The lanes in one room: where on the whole route they begin and end, and how to draw them. */
export type Leg = { room: RoomId; from: number; to: number; d: string };
export type Route = { points: Point[]; at: number[]; legs: Leg[]; total: number };

/** Width of one lane. The robot sweeps exactly this, so painted lanes fill the room. */
const LANE = 52;
const WALL = 5;

/** Up and down the room in straight lanes, beginning at the wall with the door. */
function lanes(room: Room): { points: Point[]; lane: number } {
  const [x, y, width, height] = room.box;
  const hall = room.door === undefined;
  const count = Math.round((height - 2 * WALL) / LANE);
  const lane = (height - 2 * WALL) / count;
  const left = x + WALL + lane / 2;
  const right = x + width - WALL - lane / 2;
  const upward = !hall && y < PLAN.dock.y;
  const points: Point[] = [];
  for (let i = 0; i < count; i++) {
    const row = upward ? count - 1 - i : i;
    const level = y + WALL + lane * (row + 0.5);
    const ends = i % 2 === 0 ? [right, left] : [left, right];
    for (const end of ends) points.push({ x: end, y: level });
  }
  return { points, lane };
}

export const laneOf = (room: Room) => lanes(room).lane;

/** From the dock through every picked room and back again. */
export function routeFor(picked: RoomId[]): Route {
  const { dock } = PLAN;
  const points: Point[] = [dock];
  const at = [0];
  const legs: Leg[] = [];
  const add = (point: Point) => {
    const last = points[points.length - 1] ?? dock;
    at.push((at[at.length - 1] ?? 0) + Math.hypot(point.x - last.x, point.y - last.y));
    points.push(point);
  };

  for (const room of PLAN.rooms) {
    if (!picked.includes(room.id)) continue;
    const inside = room.box[1] < dock.y ? room.box[1] + room.box[3] - 30 : room.box[1] + 30;
    const door = room.door;
    if (door !== undefined) {
      add({ x: door, y: dock.y });
      add({ x: door, y: inside });
    }
    const swept = lanes(room).points;
    swept.forEach((point, i) => {
      add(point);
      if (i === 0) legs.push({ room: room.id, from: at[at.length - 1] ?? 0, to: 0, d: "" });
    });
    const leg = legs[legs.length - 1];
    if (leg) {
      leg.to = at[at.length - 1] ?? 0;
      leg.d = `M${swept.map((point) => `${point.x} ${point.y}`).join("L")}`;
    }
    if (door !== undefined) {
      add({ x: door, y: inside });
      add({ x: door, y: dock.y });
    }
  }
  add(dock);
  return { points, at, legs, total: at[at.length - 1] ?? 0 };
}

/** Where the robot is after so many centimetres. */
export function placeOn(route: Route, gone: number): Point {
  "worklet";
  const { points, at } = route;
  const far = Math.min(route.total, Math.max(0, gone));
  let i = 1;
  while (i < at.length - 1 && (at[i] ?? 0) < far) i++;
  const a = points[i - 1] ?? { x: 0, y: 0 };
  const b = points[i] ?? a;
  const from = at[i - 1] ?? 0;
  const part = (at[i] ?? 0) > from ? (far - from) / ((at[i] ?? 0) - from) : 0;
  return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part };
}

/** How many of the picked square metres are done, and which room it is in or heading for. */
export function progressOn(route: Route, gone: number) {
  let swept = 0;
  let all = 0;
  let room: RoomId | undefined;
  for (const leg of route.legs) {
    all += leg.to - leg.from;
    swept += Math.min(leg.to, Math.max(leg.from, gone)) - leg.from;
    if (!room && gone < leg.to) room = leg.room;
  }
  return { part: all > 0 ? swept / all : 0, room };
}
