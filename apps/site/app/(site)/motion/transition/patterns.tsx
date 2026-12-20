import type { ReactNode } from "react";
import { type DemoMode, MiniSite, TabsDemo } from "./demos";

export interface TransitionPattern {
  slug: string;
  title: string;
  /** What to look for, shown on the page and in the index. */
  hint: string;
  /** The mini site's mode, so the test knows how to drive it. */
  mode?: DemoMode;
  render: () => ReactNode;
}

const site = (mode: DemoMode) => () => (
  <section className="mx-auto grid max-w-5xl px-6 py-10">
    <MiniSite mode={mode} />
  </section>
);

export const TRANSITIONS: TransitionPattern[] = [
  {
    slug: "crossfade",
    title: "The pages crossfade",
    hint: "Click a project, then the nav links. The old page fades into the new one; the parts that don't change, like the header, stay perfectly still.",
    mode: "fade",
    render: site("fade"),
  },
  {
    slug: "slide",
    title: "Pages slide the way you're going",
    hint: "Go to Studio, then Contact, then back to Work. Going right in the menu slides the page in from the right; going back slides it from the left. The header doesn't move.",
    mode: "slide",
    render: site("slide"),
  },
  {
    slug: "shared",
    title: "The picture grows into the next page",
    hint: "Click a project: its picture and title grow into the project page, and shrink back when you go back. Your eye never loses the thing you clicked.",
    mode: "shared",
    render: site("shared"),
  },
  {
    slug: "circle",
    title: "The next page opens from your click",
    hint: "Click anywhere that changes the page: the new page grows out of that point as a circle.",
    mode: "circle",
    render: site("circle"),
  },
  {
    slug: "wipe",
    title: "The next page is uncovered",
    hint: "The new page is uncovered from left to right, like a sheet pulled across.",
    mode: "wipe",
    render: site("wipe"),
  },
  {
    slug: "progress",
    title: "A bar while the next page loads",
    hint: "Work, Studio and the projects take 1.2s to load: a thin bar creeps across the top of the window. Contact loads in 80ms, so no bar flashes at all.",
    mode: "progress",
    render: site("progress"),
  },
  {
    slug: "tabs",
    title: "Tab panels slide from the side you picked",
    hint: "Pick a tab to the right and the panel comes from the right; to the left, from the left. The underline glides along. Arrow keys work too.",
    render: () => (
      <section className="mx-auto grid max-w-5xl px-6 py-10">
        <TabsDemo />
      </section>
    ),
  },
  {
    slug: "slow",
    title: "A transition that makes you wait (anti-pattern)",
    hint: "The same crossfade, but 1.4 seconds long. Try clicking again while it runs: nothing happens, because the browser ignores clicks until it's done.",
    mode: "slow",
    render: site("slow"),
  },
  {
    slug: "focus-lost",
    title: "The page changes, focus doesn't follow (anti-pattern)",
    hint: "Use Tab and Enter to open a project. The page changes, but focus is dropped: the next Tab starts again from the top of the document, and a screen reader says nothing.",
    mode: "focus-lost",
    render: site("focus-lost"),
  },
];
