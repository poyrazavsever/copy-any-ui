import type { ReactNode } from "react";
import {
  FollowerDemo,
  LaggyCursorDemo,
  LensDemo,
  SparkDemo,
  TouchStuckDemo,
  TrailDemo,
} from "./demos";

export interface CursorPattern {
  slug: string;
  title: string;
  /** What to look for, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl px-6 py-10">{node}</section>
);

export const CURSORS: CursorPattern[] = [
  {
    slug: "follower",
    title: "A ring that follows the pointer",
    hint: "Move around the portfolio: a soft ring trails the pointer a beat behind and grows over anything you can click. The normal cursor stays where it is.",
    render: () => stage(<FollowerDemo />),
  },
  {
    slug: "label",
    title: "The cursor says what a click does",
    hint: "Move over a project: the ring becomes a pill that says View. The words also live on the link itself, so nobody needs the pill to understand it.",
    render: () => stage(<FollowerDemo labels />),
  },
  {
    slug: "spark",
    title: "A spark where you click",
    hint: "Click the button, or anywhere in the panel: a small burst of lines shoots out from the point and fades.",
    render: () => stage(<SparkDemo />),
  },
  {
    slug: "trail",
    title: "Pictures trail the pointer",
    hint: "Move across the hero: pictures drop along your path and fade a moment later. Faster moves leave a longer string.",
    render: () => stage(<TrailDemo />),
  },
  {
    slug: "lens",
    title: "A lens that shows what's underneath",
    hint: "Move over the wireframe: a circle around the pointer shows the finished design underneath. The button shows all of it, for the keyboard and for touch.",
    render: () => stage(<LensDemo />),
  },
  {
    slug: "laggy-cursor",
    title: "A dot that replaces the cursor (anti-pattern)",
    hint: "The real cursor is hidden and a dot stands in for it, trailing far behind your hand. Try to click a small link quickly.",
    render: () => stage(<LaggyCursorDemo />),
  },
  {
    slug: "touch-stuck",
    title: "A cursor effect on a phone (anti-pattern)",
    hint: "On a phone there's no cursor to follow: this ring jumps to each tap and then sits there, a mark stuck on the page.",
    render: () => stage(<TouchStuckDemo />),
  },
];
