import type { ReactNode } from "react";
import {
  ColumnsDemo,
  EditDemo,
  ExpandDemo,
  FilterDemo,
  LiveDemo,
  PaginationDemo,
  SelectDemo,
  SortDemo,
  StickyDemo,
} from "./demos";

export interface TablePattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

// minmax(0, 1fr): a wide table scrolls inside its own box instead of stretching the page.
const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] px-4 py-10 sm:px-6">
    {node}
  </section>
);

export const TABLES: TablePattern[] = [
  {
    slug: "sort",
    title: "Rows that glide when you sort",
    hint: "Press Customer, Amount or Status. Each row slides from its old place to its new one, so you can follow an invoice, and the arrow turns to show the direction.",
    render: () => stage(<SortDemo />),
  },
  {
    slug: "expand",
    title: "A row that opens into details",
    hint: "Click a deployment. The build summary opens under it at its natural height, the rows below glide down, and the chevron turns a quarter.",
    render: () => stage(<ExpandDemo />),
  },
  {
    slug: "select",
    title: "Select rows, act on them all",
    hint: "Tick a few members. A bar rises from the bottom with a count that rolls as you add more; Remove folds the rows away and the bar sinks.",
    render: () => stage(<SelectDemo />),
  },
  {
    slug: "inline-edit",
    title: "Edit a cell in place",
    hint: "Click a stock count or price, type, press Enter. The cell saves, tints once to confirm, and the stock value and total roll to the new figures.",
    render: () => stage(<EditDemo />),
  },
  {
    slug: "live",
    title: "Numbers that update live",
    hint: "Watch for a few seconds. Changed cells tint green when things improve and red when they get worse; request counts roll. Pause to read.",
    render: () => stage(<LiveDemo />),
  },
  {
    slug: "filter",
    title: "Rows that leave and arrive smoothly",
    hint: "Switch the status filters or search for a name. Rows that drop out fold closed, rows that come back open in place, and nothing below jumps.",
    render: () => stage(<FilterDemo />),
  },
  {
    slug: "pagination",
    title: "Pages that slide in from the side",
    hint: "Press Next, then Previous. Skeleton rows hold the space while the page loads, then it slides in from the direction you went.",
    render: () => stage(<PaginationDemo />),
  },
  {
    slug: "columns",
    title: "Columns that open and close",
    hint: "Turn columns on and off. The column widens from nothing and its contents fade in after, while the others make room smoothly.",
    render: () => stage(<ColumnsDemo />),
  },
  {
    slug: "sticky",
    title: "Header and first column that stay put",
    hint: "Scroll the table sideways and down. Project names and months stay in view, and a shadow appears under them only once something scrolls beneath.",
    render: () => stage(<StickyDemo />),
  },
];
