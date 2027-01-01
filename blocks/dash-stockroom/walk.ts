import { RACKS } from "./data";

/**
 * The room in its own measure: `along` runs with the racks, `across` cuts through them.
 * Order across: A, aisle, B and C back to back, aisle, D and E, aisle, F.
 * A wide plan draws it lying, a narrow one standing, so both read the same numbers.
 */
type Spot = { along: number; across: number };
type Room = { end: number; bay: number; rack: number; aisle: number; wall: number };

export const wide: Room = { end: 62, bay: 110, rack: 66, aisle: 72, wall: 8 };
export const tall: Room = { end: 36, bay: 50, rack: 42, aisle: 32, wall: 6 };

/** The walk is planned in the wide room, where 50 units are one metre. */
const METRE = 50;
const AISLE = [0, 0, 1, 1, 2, 2];
const DOOR_AISLE = 2;
const rackOf = (bay: string) => RACKS.findIndex((r) => r.id === bay[0]);

export const size = (r: Room) => ({
  along: r.end * 2 + r.bay * 8,
  across: r.wall * 2 + r.rack * 6 + r.aisle * 3,
});

export function corner(bay: string, r: Room): Spot {
  const rack = rackOf(bay);
  return {
    along: r.end + (Number(bay[1]) - 1) * r.bay,
    across: r.wall + rack * r.rack + Math.ceil(rack / 2) * r.aisle,
  };
}

const aisleLine = (a: number, r: Room) => r.wall + (a * 2 + 1) * r.rack + a * r.aisle + r.aisle / 2;

/** Where you stand to reach into a bay. */
const stand = (bay: string, r: Room): Spot => ({
  along: corner(bay, r).along + r.bay / 2,
  across: aisleLine(AISLE[rackOf(bay)], r),
});
export const door = (r: Room): Spot => ({ along: 0, across: aisleLine(DOOR_AISLE, r) });

/** The edge of the shelf, where the line stops. */
export function front(bay: string, r: Room): Spot {
  const above = rackOf(bay) % 2 === 0;
  const c = corner(bay, r);
  return { along: c.along + r.bay / 2, across: above ? c.across + r.rack : c.across };
}

/** Corners between two standing places, round the nearer end of the racks. */
function between(a: Spot, b: Spot, r: Room): Spot[] {
  if (a.across === b.across) return [b];
  const last = size(r).along;
  const ends = [r.end / 2, last - r.end / 2];
  const way = (e: number) => Math.abs(a.along - e) + Math.abs(b.along - e);
  const end = way(ends[0]) <= way(ends[1]) ? ends[0] : ends[1];
  return [{ along: end, across: a.across }, { along: end, across: b.across }, b];
}

const long = (spots: Spot[]) =>
  spots.reduce(
    (sum, p, i) =>
      i
        ? sum + Math.abs(p.along - spots[i - 1].along) + Math.abs(p.across - spots[i - 1].across)
        : 0,
    0,
  );

function walk(bays: string[], r: Room): Spot[] {
  let here = door(r);
  const spots = [here];
  for (const bay of bays) {
    const there = stand(bay, r);
    spots.push(...between(here, there, r));
    here = there;
  }
  return spots;
}

export const metres = (bays: string[]) => Math.round(long(walk(bays, wide)) / METRE);

/** The line to draw, with a short reach into every bay on the way. */
export function line(bays: string[], r: Room, standing: boolean) {
  const { along } = size(r);
  const at = (p: Spot) => (standing ? `${p.across} ${along - p.along}` : `${p.along} ${p.across}`);
  let here = door(r);
  let d = `M${at(here)}`;
  for (const bay of bays) {
    const there = stand(bay, r);
    for (const p of between(here, there, r)) d += `L${at(p)}`;
    d += `L${at(front(bay, r))}L${at(there)}`;
    here = there;
  }
  return d;
}

/** Shortest order of a short list: try them all. */
export function inOrder(bays: string[]): string[] {
  const all = (rest: string[]): string[][] =>
    rest.length < 2
      ? [rest]
      : rest.flatMap((b, i) =>
          all([...rest.slice(0, i), ...rest.slice(i + 1)]).map((o) => [b, ...o]),
        );
  const way = (o: string[]) => long(walk(o, wide));
  return all(bays).reduce((best, o) => (way(o) < way(best) ? o : best));
}
