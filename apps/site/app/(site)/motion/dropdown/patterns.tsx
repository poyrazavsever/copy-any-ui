import type { ReactNode } from "react";
import {
  ChipsDemo,
  ComboDemo,
  ContextDemo,
  DrillDemo,
  GrowDemo,
  MegaDemo,
  MorphDemo,
  PriorityDemo,
  ProfileDemo,
  SlideSelectDemo,
} from "./demos";

export interface DropdownPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

// minmax(0, 1fr): the app window can't push the page wider than the screen.
const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] px-6 py-10">{node}</section>
);

export const DROPDOWNS: DropdownPattern[] = [
  {
    slug: "grow",
    title: "Menu that grows from its button",
    hint: "Open File, then Sort. Each menu scales out of the corner it hangs from and its items arrive a beat apart. Use the arrow keys, type a letter to jump, Escape to close.",
    render: () => stage(<GrowDemo />),
  },
  {
    slug: "morph",
    title: "A pill that becomes the menu",
    hint: "Press the model pill in the composer. The pill itself stretches up into the panel instead of a second box appearing; pick a model or slide the effort switch, and it shrinks back into the pill.",
    render: () => stage(<MorphDemo />),
  },
  {
    slug: "slide-select",
    title: "A highlight that slides between options",
    hint: "Open the digest list and move the pointer or arrow keys down it. One highlight glides from row to row; the check beside your choice draws itself in.",
    render: () => stage(<SlideSelectDemo />),
  },
  {
    slug: "priority",
    title: "Priority bars that move",
    hint: "Hover a priority icon, then open it and run down the list. Each level's bars ripple as you reach it, Urgent gives a small shake, and the new level's bars fill one by one.",
    render: () => stage(<PriorityDemo />),
  },
  {
    slug: "submenu",
    title: "A submenu that slides in",
    hint: "Open the ⋯ menu and choose Move to or Share. The submenu slides in from the right inside the same box, and its height glides to fit. The back row, the Left arrow or Backspace slides you back.",
    render: () => stage(<DrillDemo />),
  },
  {
    slug: "account",
    title: "Account menu that opens like an iris",
    hint: "Press the avatar. A circle grows out of it until the whole menu shows: you first, then the groups, with the dividers drawing out from the avatar's side. Shortcuts sit on the right.",
    render: () => stage(<ProfileDemo />),
  },
  {
    slug: "chips",
    title: "Ticks that turn into chips",
    hint: "Open Labels and tick a few. Each box fills and draws its check while a chip pops into the field. Untick one or press its × and the chip shrinks away as the others close the gap.",
    render: () => stage(<ChipsDemo />),
  },
  {
    slug: "search",
    title: "Search that highlights what matched",
    hint: "Type “in” or “ra”. Rows that match slide in, and the matching letters get a highlighter stroke that sweeps across. Arrow keys move, Enter opens, Escape clears and then closes.",
    render: () => stage(<ComboDemo />),
  },
  {
    slug: "context",
    title: "Right-click menu at the pointer",
    hint: "Right-click a card, or the empty board (long-press on touch, Shift+F10 on a focused card). The menu grows from where you clicked and flips near the edges. The actions work: duplicate, lock, delete.",
    render: () => stage(<ContextDemo />),
  },
  {
    slug: "mega",
    title: "A mega menu whose panel follows",
    hint: "Hover Product, then slide across to Teams and Learn. One panel glides and resizes between them while the contents slide the way you're moving. Left and Right arrows do the same; Down enters the panel.",
    render: () => stage(<MegaDemo />),
  },
];
