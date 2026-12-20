import type { ReactNode } from "react";
import {
  CompareDemo,
  DeckDemo,
  FaqDemo,
  LiftDemo,
  LinesDemo,
  NestedDemo,
  PanelsDemo,
  StepsDemo,
  TocDemo,
} from "./demos";

export interface AccordionPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl px-6 py-10">{node}</section>
);

export const ACCORDIONS: AccordionPattern[] = [
  {
    slug: "faq",
    title: "Questions that open smoothly",
    hint: "Open a few questions. Each answer grows to its own height without a measured number, and the plus turns flat into a minus. ↑ ↓ move between questions.",
    render: () => stage(<FaqDemo />),
  },
  {
    slug: "lift",
    title: "The open card lifts, the rest step back",
    hint: "Only one card is open at a time. The open one rises with a deeper shadow and its icon fills in; the others shrink a little and dim until you point at them.",
    render: () => stage(<LiftDemo />),
  },
  {
    slug: "panels",
    title: "Panels that widen",
    hint: "Rest the pointer on a slim panel, tap it, or press ← →. It widens while the open one narrows, the picture is uncovered rather than squashed, and the caption rises once there's room.",
    render: () => stage(<PanelsDemo />),
  },
  {
    slug: "steps",
    title: "Steps joined by a line that fills",
    hint: "Press the button in each step. The step closes, its number becomes a tick and the line pours down to the next one. Click an earlier step and the line drains back up.",
    render: () => stage(<StepsDemo />),
  },
  {
    slug: "nested",
    title: "Settings with sections inside sections",
    hint: "Open a group, then a section inside it. The outer panel grows along with the inner one, and ↑ ↓ stay within whichever level you're on.",
    render: () => stage(<NestedDemo />),
  },
  {
    slug: "lines",
    title: "Release notes that arrive line by line",
    hint: "Open another version. The panel grows and its lines rise out of a slight blur one after another, every time it opens.",
    render: () => stage(<LinesDemo />),
  },
  {
    slug: "contents",
    title: "Contents with a sliding marker",
    hint: "Pick chapters: the marker glides to the one you chose. Show 5 more unfolds the rest and the marker follows the list as it grows; fold it while a late chapter is chosen and the marker fades.",
    render: () => stage(<TocDemo />),
  },
  {
    slug: "compare",
    title: "Plan comparison with ticks that pop",
    hint: "Open a group of features. Rows rise in order and each tick springs up from nothing a beat later, row by row.",
    render: () => stage(<CompareDemo />),
  },
  {
    slug: "deck",
    title: "Cards dealt out of a deck",
    hint: "Press the stack: the cards slide out of it into a list, a step apart, and grow to full size. Show less gathers them back under the top one.",
    render: () => stage(<DeckDemo />),
  },
];
