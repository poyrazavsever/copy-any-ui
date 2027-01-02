import { TABLES } from "./data";

export type Spot = { x: number; y: number };

/** Where everything on the tables page sits, as middles, so names can glide between places. */
export function measure(width: number, height: number) {
  const seat = Math.round(Math.min(Math.max(width * 0.155, 48), 66));
  const tabs = height < 450 ? 74 : 92;
  const tray = height - seat - 34;
  const room = tray - tabs;
  const ring = Math.min(width / 2 - seat / 2 - 12, (room - seat) / 2 - 8);
  const middle = { x: width / 2, y: tabs + room / 2 };
  const chairs: Spot[] = Array.from({ length: 8 }, (_, index) => {
    const turn = (index * Math.PI) / 4;
    return { x: middle.x + Math.sin(turn) * ring, y: middle.y - Math.cos(turn) * ring };
  });
  return { width, height, seat, tabs, tray, ring, middle, chairs, tab: width / TABLES.length };
}
export type Geometry = ReturnType<typeof measure>;

/** Names without a chair stand in a row at the bottom, and move closer when there are many. */
export function trayspot(at: Geometry, index: number, count: number): Spot {
  const first = 24 + at.seat / 2;
  const step = Math.min(at.seat + 10, (at.width - 48 - at.seat) / Math.max(1, count - 1));
  return { x: first + index * step, y: at.tray + 28 + at.seat / 2 };
}

/** What lies under a name: a chair 0 to 7, a table 10 to 12, the row at the bottom 20, or -1. */
export function under(at: Geometry, x: number, y: number) {
  "worklet";
  if (y < at.tabs) return 10 + Math.min(2, Math.max(0, Math.floor(x / at.tab)));
  if (y > at.tray + 10) return 20;
  for (let index = 0; index < at.chairs.length; index++) {
    const chair = at.chairs[index];
    if (chair && Math.hypot(chair.x - x, chair.y - y) < at.seat * 0.8) return index;
  }
  return -1;
}
