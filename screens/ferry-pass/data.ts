export type Harbour = "Aldvik" | "Norsay";
export type Crossing = { id: string; from: Harbour; leaves: number; room: number; lane: number };
export type Kind = "people" | "bikes" | "cars";
export type Booking = { crossing: string; people: number; bikes: number; cars: number };

const at = (hours: number, minutes: number) => hours * 60 + minutes;

/** Sample data: one ferry going back and forth. All times are minutes after midnight. */
export const FERRY = { name: "Petrel", takes: 35, left: at(13, 45), from: "Norsay" as Harbour };
export const DAY = "Saturday 12 June";
export const NOW = at(14, 6);

/** `room` is how many more cars fit; `lane` is where cars for this crossing wait. */
export const CROSSINGS: Crossing[] = [
  { id: "a1", from: "Aldvik", leaves: at(14, 30), room: 6, lane: 3 },
  { id: "a2", from: "Aldvik", leaves: at(16, 0), room: 0, lane: 2 },
  { id: "a3", from: "Aldvik", leaves: at(17, 30), room: 31, lane: 4 },
  { id: "n1", from: "Norsay", leaves: at(15, 15), room: 12, lane: 2 },
  { id: "n2", from: "Norsay", leaves: at(16, 45), room: 3, lane: 3 },
  { id: "n3", from: "Norsay", leaves: at(18, 15), room: 38, lane: 4 },
];

/** Prices in euros. The driver counts as one of the people. */
export const FARES: { id: Kind; name: string; price: number; least: number; most: number }[] = [
  { id: "people", name: "People", price: 9, least: 1, most: 9 },
  { id: "bikes", name: "Bikes", price: 4, least: 0, most: 4 },
  { id: "cars", name: "Cars", price: 28, least: 0, most: 2 },
];

export const BOOKING: Booking = { crossing: "a1", people: 2, bikes: 1, cars: 1 };
export const SEA = {
  wind: "6 m/s",
  from: "West wind",
  waves: "0.4 m",
  feel: "Waves, calm",
};

/** Bikes wait in the first lane. Minutes before leaving that each has to be there. */
export const BIKE_LANE = 1;
const EARLY = { car: 15, bike: 10, foot: 10 };

export const other = (harbour: Harbour): Harbour => (harbour === "Aldvik" ? "Norsay" : "Aldvik");
export const from = (harbour: Harbour) => CROSSINGS.filter((one) => one.from === harbour);
export const find = (id: string) => CROSSINGS.find((one) => one.id === id) ?? CROSSINGS[0];

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
export const euros = (amount: number) => `€${amount.toFixed(2)}`;
export const costOf = (booking: Booking) =>
  FARES.reduce((sum, fare) => sum + fare.price * booking[fare.id], 0);

export const same = (one: Booking, two?: Booking) =>
  !!two && one.crossing === two.crossing && FARES.every(({ id }) => one[id] === two[id]);

/** Cars that still fit, once the cars on your own ticket have their place. */
export const roomOn = (crossing: Crossing, ticket?: Booking) =>
  crossing.room - (ticket?.crossing === crossing.id ? ticket.cars : 0);

/** What the ferry is doing now, said from the harbour you leave from. */
export function ferrySays(harbour: Harbour) {
  const lands = FERRY.left + FERRY.takes;
  if (harbour !== FERRY.from) return `${FERRY.name} docks here in ${lands - NOW} min`;
  const back = CROSSINGS.find((one) => one.from !== harbour && one.leaves >= lands);
  return back
    ? `${FERRY.name} is back here at ${clock(back.leaves + FERRY.takes)}`
    : `${FERRY.name} is on the way to ${other(harbour)}`;
}

/** Where you wait and from when: the biggest thing you bring decides. */
export function waitFor(ticket: Booking) {
  const { leaves, lane } = find(ticket.crossing);
  if (ticket.cars > 0) return { way: "car" as const, lane, by: leaves - EARLY.car };
  if (ticket.bikes > 0) return { way: "bike" as const, lane: BIKE_LANE, by: leaves - EARLY.bike };
  return { way: "foot" as const, lane: 0, by: leaves - EARLY.foot };
}

/** The next crossing the same way that has room for your cars. */
export function nextAfter(ticket: Booking) {
  const mine = find(ticket.crossing);
  return from(mine.from).find((one) => one.leaves > mine.leaves && one.room >= ticket.cars);
}
