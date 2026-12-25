export type PlanId = "patch" | "meadow" | "common";

export const LIMIT = 120;

export const plans: { id: PlanId; name: string; who: string }[] = [
  { id: "patch", name: "Patch", who: "One small group, one shared list." },
  { id: "meadow", name: "Meadow", who: "A club with a rota and dues to collect." },
  { id: "common", name: "Common", who: "Several groups under one roof." },
];

export const euro = (n: number) => `€${n.toLocaleString("en-GB")}`;
export const persons = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** What the whole group pays, for a month or for a year (ten months' worth). */
export function total(id: PlanId, people: number, yearly: boolean) {
  const month = id === "patch" ? 0 : id === "meadow" ? 3 * people : 180;
  return yearly ? month * 10 : month;
}

/** Common costs the same as Meadow at 60 people and less after that. */
export const best = (people: number): PlanId =>
  people <= 12 ? "patch" : people < 60 ? "meadow" : "common";

export function basis(id: PlanId, yearly: boolean) {
  if (id === "patch") return "for good";
  if (id === "meadow") return yearly ? "a year, €30 each" : "a month, €3 each";
  return yearly ? "a year, all of you" : "a month, all of you";
}

export function fit(id: PlanId, people: number) {
  if (id === best(people))
    return people === 1 ? "Right for you alone" : `Right for ${people} of you`;
  if (id === "patch") return "Stops at 12 people";
  if (id === "meadow")
    return people < 13 ? "Room for more than 12" : `Costs more than Common at ${people}`;
  return "Cheaper from 60 people";
}

export const groups: { name: string; rows: { name: string; values: (string | boolean)[] }[] }[] = [
  {
    name: "People",
    rows: [
      { name: "Members", values: ["Up to 12", "Up to 250", "Up to 500"] },
      { name: "Groups in one account", values: ["1", "4", "No limit"] },
      { name: "Guest passes a month", values: ["2", "20", "No limit"] },
    ],
  },
  {
    name: "The rota",
    rows: [
      { name: "Shared calendar", values: [true, true, true] },
      { name: "Swap a turn by text", values: [false, true, true] },
      { name: "Who has the shed key", values: [false, true, true] },
      { name: "Bookings for rooms and tools", values: [false, false, true] },
    ],
  },
  {
    name: "Money",
    rows: [
      { name: "Collect dues by card", values: [false, true, true] },
      { name: "Fee for each payment", values: ["None taken", "1.2%", "0.8%"] },
      { name: "Year-end sheet for the treasurer", values: [false, false, true] },
    ],
  },
];

export const questions = [
  {
    q: "Who counts as a person?",
    a: "Anyone who can sign up for a turn. Children, guests and people who only read the calendar are free.",
  },
  {
    q: "What if we grow in the spring?",
    a: "Add people whenever they join. The next bill counts who is on the list that day, and it shrinks again in the autumn.",
  },
  {
    q: "What does paying yearly change?",
    a: "You pay for ten months and get twelve. If the club closes, we send back the months you did not use.",
  },
  {
    q: "There are more than 120 of us.",
    a: "Common stays at €180 a month up to 500 people. Above that, write to us and we will work it out together.",
  },
];
