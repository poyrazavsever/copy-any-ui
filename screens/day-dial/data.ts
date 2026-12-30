export type Tone = "white" | "blush" | "dark";
/** Times are minutes since midnight. */
export type Span = { from: number; to: number };
export type Block = Span & { id: string; day: number; name: string; tone: Tone };
/** A block being written. It has an id once it stands in the day. */
export type Draft = Span & { id?: string; name: string };

const at = (hours: number, minutes = 0) => hours * 60 + minutes;

/** The second week of May 2027. */
export const WEEK = [
  { date: 10, name: "Monday" },
  { date: 11, name: "Tuesday" },
  { date: 12, name: "Wednesday" },
  { date: 13, name: "Thursday" },
  { date: 14, name: "Friday" },
  { date: 15, name: "Saturday" },
  { date: 16, name: "Sunday" },
];
export const TODAY = 12;

export const BLOCKS: Block[] = [
  { id: "a", day: 10, name: "Plan the week", from: at(9), to: at(10), tone: "white" },
  { id: "b", day: 10, name: "Shop photos", from: at(10, 30), to: at(13), tone: "dark" },
  { id: "c", day: 11, name: "Dentist", from: at(8, 30), to: at(9, 30), tone: "blush" },
  { id: "d", day: 11, name: "Sketch the labels", from: at(10), to: at(12, 30), tone: "dark" },
  { id: "e", day: 12, name: "Walk Biscuit", from: at(8), to: at(8, 30), tone: "blush" },
  { id: "f", day: 12, name: "Write the workshop", from: at(9), to: at(11, 30), tone: "dark" },
  { id: "g", day: 12, name: "Lunch with Nils", from: at(12), to: at(13), tone: "white" },
  { id: "h", day: 12, name: "Fix the order form", from: at(13, 30), to: at(15), tone: "white" },
  { id: "i", day: 12, name: "Call the printer", from: at(15, 30), to: at(16), tone: "blush" },
  { id: "j", day: 12, name: "Dinner at home", from: at(19), to: at(20, 30), tone: "dark" },
  { id: "k", day: 13, name: "Give the workshop", from: at(10), to: at(14), tone: "dark" },
  { id: "l", day: 14, name: "Send the invoices", from: at(9), to: at(10, 30), tone: "white" },
  { id: "m", day: 15, name: "Flea market", from: at(9), to: at(12), tone: "blush" },
];

/** What is half written when the app opens. */
export const DRAFT: Draft = { name: "Swim", from: at(17), to: at(18, 30) };

export const DAY = 1440;
export const STEP = 15;
export const SHORTEST = 30;

/** 545 becomes "9:05" */
export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

/** 90 becomes "1 h 30", 120 becomes "2 h", 45 becomes "45 min" */
export function length(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest}` : `${hours} h`;
}

/** The first block that is in the way, if any. */
export const clash = (blocks: Block[], draft: Draft) =>
  blocks.find((b) => b.id !== draft.id && b.from < draft.to && draft.from < b.to);

/** A free hour for an empty draft: after the last block, or else the first gap from 7:00. */
export function freeHour(blocks: Block[]): Span {
  const last = Math.max(at(9), ...blocks.map((b) => b.to));
  const tries = [last, ...Array.from({ length: 64 }, (_, i) => at(7) + i * STEP)];
  const from = tries.find((t) => t + 60 <= DAY && !blocks.some((b) => b.from < t + 60 && t < b.to));
  return { from: from ?? at(12), to: (from ?? at(12)) + 60 };
}

export type Grip = "from" | "to" | "both";

/** Moves one end, or all of it, and keeps it inside one day. */
export function shift(span: Span, grip: Grip, by: number): Span {
  "worklet";
  if (grip === "from") {
    return { from: Math.max(0, Math.min(span.to - SHORTEST, span.from + by)), to: span.to };
  }
  if (grip === "to") {
    return { from: span.from, to: Math.min(DAY, Math.max(span.from + SHORTEST, span.to + by)) };
  }
  const step = Math.max(-span.from, Math.min(DAY - span.to, by));
  return { from: span.from + step, to: span.to + step };
}
