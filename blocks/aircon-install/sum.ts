/** Every number on the page comes from here, so the sums always agree. */

export type Side = "north" | "east" | "south" | "west";

export type Room = { area: number; side: Side; roof: boolean; people: number };

export const AREA = { min: 8, max: 36 };
export const PEOPLE = { min: 1, max: 6, included: 2 };
export const WATTS_PER_M2 = 125;
export const WATTS_PER_PERSON = 120;
export const ROOF_SHARE = 15;

export const SIDES: { id: Side; letter: string; name: string; share: number }[] = [
  { id: "north", letter: "N", name: "North", share: 0 },
  { id: "east", letter: "E", name: "East", share: 10 },
  { id: "south", letter: "S", name: "South", share: 15 },
  { id: "west", letter: "W", name: "West", share: 20 },
];

/** Cooling output in kW and the fitted price in pounds, VAT included. */
export const UNITS = [
  { kw: 2, price: 1690 },
  { kw: 2.5, price: 1780 },
  { kw: 3.5, price: 1960 },
  { kw: 5, price: 2420 },
  { kw: 7.1, price: 2980 },
];

/** An evening: five hours, working at 60% on average, 4 kWh of heat moved per kWh bought. */
export const EVENING = { hours: 5, load: 0.6, efficiency: 4 };

export function sizeRoom(room: Room) {
  const base = room.area * WATTS_PER_M2;
  const share = SIDES.find((side) => side.id === room.side)?.share ?? 0;
  const sun = Math.round((base * share) / 100);
  const roof = room.roof ? Math.round((base * ROOF_SHARE) / 100) : 0;
  const people = Math.max(0, room.people - PEOPLE.included) * WATTS_PER_PERSON;
  const total = base + sun + roof + people;
  /* Rounded up to a tenth, so the figure shown always fits the unit suggested. */
  const kw = Math.ceil(total / 100) / 10;
  const unit = UNITS.find((one) => one.kw >= kw) ?? UNITS[UNITS.length - 1];
  const kwh = (kw * EVENING.load * EVENING.hours) / EVENING.efficiency;
  return { base, share, sun, roof, people, total, kw, unit, kwh };
}

export const whole = (value: number) => value.toLocaleString("en-GB");
export const pounds = (value: number) => `£${whole(value)}`;

export function describeRoom(room: Room) {
  const above = room.roof ? "under the roof" : "with a floor above";
  const people = room.people === 1 ? "1 person" : `${room.people} people`;
  return `${room.area} m², ${room.side} window, ${above}, ${people}`;
}

export const SERVICE = { first: 96, further: 54 };
export const servicePrice = (units: number) => SERVICE.first + (units - 1) * SERVICE.further;
