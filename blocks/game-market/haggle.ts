import type { Good } from "./goods";
import type { Mood } from "./keeper";

/* What Burdock says, and what he settles for. No dice: the same offer always gets the same answer. */

export type Deal = { ask: number; tries: number };
export type Answer = { sold?: number; ask: number; mood: Mood; line: string };

const yes = ["Done. Mind the step.", "Yours. I never liked it.", "Sold, before I change my mind."];
const full = [
  "Full price. Were you raised well?",
  "A pleasure. No, really.",
  "Correct money. How odd.",
];
const low = [
  "For that you may look at it.",
  "I have a family. Probably.",
  "My hat costs more than that.",
];
const mid = [
  (n: number) => `Hm. ${n}, and I stop grumbling.`,
  (n: number) => `Say ${n} and we both go home.`,
  (n: number) => `${n}. I will miss it, though.`,
];

const pick = <T>(list: T[], g: Good, more = 0) => list[(g.price + more) % list.length];

export const PATIENCE = 2;

export function answer(good: Good, deal: Deal, offer: number): Answer {
  if (offer >= deal.ask)
    return {
      sold: deal.ask,
      ask: deal.ask,
      mood: "happy",
      line: pick(deal.ask === good.price ? full : yes, good),
    };
  if (offer >= good.floor) return { sold: offer, ask: offer, mood: "happy", line: pick(yes, good) };
  const last = deal.tries + 1 >= PATIENCE;
  if (offer < good.floor * 0.8)
    return {
      ask: deal.ask,
      mood: "cross",
      line: last ? `${deal.ask}. That was my last word.` : pick(low, good),
    };
  const ask = Math.max(good.floor + 1, Math.round((deal.ask + good.floor) / 2));
  return {
    ask,
    mood: "think",
    line: last ? `${ask}. That was my last word.` : pick(mid, good, deal.tries)(ask),
  };
}
