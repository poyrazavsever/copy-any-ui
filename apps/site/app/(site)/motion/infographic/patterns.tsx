import type { ReactNode } from "react";
import {
  CompareDemo,
  DialDemo,
  DonutDemo,
  FlowDemo,
  HeatDemo,
  PictogramDemo,
  RaceDemo,
  StorageDemo,
  TimelineDemo,
  WaffleDemo,
} from "./demos";

export interface InfographicPattern {
  slug: string;
  title: string;
  /** What to look for, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] px-4 py-10 sm:px-6">
    {node}
  </section>
);

export const INFOGRAPHICS: InfographicPattern[] = [
  {
    slug: "tick-dial",
    title: "A dial that sweeps to its score",
    hint: "The ticks light one by one up to today's score while the number counts. Pick another day below: the dial sweeps up or back down from where it was, not from zero.",
    render: () => stage(<DialDemo />),
  },
  {
    slug: "donut",
    title: "A donut drawn piece by piece",
    hint: "The ring draws as one stroke, each slice taking time in proportion to its share. Point at a slice or a legend row: the rest fade back and the middle shows its hours and share.",
    render: () => stage(<DonutDemo />),
  },
  {
    slug: "waffle",
    title: "A hundred squares, one per percent",
    hint: "The squares pop in along a diagonal. Point at a legend row to see just that group's squares; each one is an order you could count.",
    render: () => stage(<WaffleDemo />),
  },
  {
    slug: "pictogram",
    title: "People counted one by one",
    hint: "Forty figures, one per neighbour. Switch between Before and After: the figures repaint in a wave and the counts tick over, so you watch the cars turn into bikes.",
    render: () => stage(<PictogramDemo />),
  },
  {
    slug: "storage-bar",
    title: "A storage bar that makes room",
    hint: "Each category grows out of its own edge. Press Clean up: three segments shrink, everything after them slides left to close the gap, and the totals count down. Undo puts it back.",
    render: () => stage(<StorageDemo />),
  },
  {
    slug: "bar-race",
    title: "Bars that race through the years",
    hint: "It plays once when it comes into view: rows slide past each other as shelves overtake. Pause it, or drag the year slider to any step; the scale stays fixed, so growth is real.",
    render: () => stage(<RaceDemo />),
  },
  {
    slug: "heatmap",
    title: "Half a year of days, filled in order",
    hint: "The days fill week by week, like the months passing. Point at any day, or focus the grid and use the arrow keys, to read its minutes and date.",
    render: () => stage(<HeatDemo />),
  },
  {
    slug: "timeline",
    title: "Milestones drawn along a line",
    hint: "The line draws down from one milestone to the next and each one pops in as the line reaches it. The planned step is dashed, not just paler. Open any milestone for its story.",
    render: () => stage(<TimelineDemo />),
  },
  {
    slug: "sankey",
    title: "Money flowing into its categories",
    hint: "Income ribbons unroll into the budget, then the budget splits; ribbon thickness is the amount. A dashed line keeps running along each ribbon. Point at a category to follow its flow alone.",
    render: () => stage(<FlowDemo />),
  },
  {
    slug: "then-now",
    title: "Then and now, side by side",
    hint: "Each pair of bars grows from zero while its numbers count, row after row. Every row says whether lower or higher is better, so a shorter bar can be the good news.",
    render: () => stage(<CompareDemo />),
  },
];
