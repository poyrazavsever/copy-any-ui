import type { ReactNode } from "react";
import { Character, Compare, Curves, Mixed, TooSlow } from "./demos";

export interface StylePattern {
  slug: string;
  title: string;
  /** What to look for, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl px-6 py-10">{node}</section>
);

export const STYLES: StylePattern[] = [
  {
    slug: "compare",
    title: "The same screen, three characters",
    hint: "Press Play all three. Same parts, same order; only the timing tokens differ. Calm settles, lively snaps, springy swings past and comes back.",
    render: () => stage(<Compare />),
  },
  {
    slug: "calm",
    title: "Calm",
    hint: "For serious, editorial and enterprise products. Short distances, no overshoot, a press you barely feel. Motion says something happened, and stops.",
    render: () => stage(<Character name="calm" />),
  },
  {
    slug: "lively",
    title: "Lively",
    hint: "drapeui's default, for most products. Quick and crisp: things arrive fast, the spring goes a hair past, buttons press visibly.",
    render: () => stage(<Character name="lively" />),
  },
  {
    slug: "springy",
    title: "Springy",
    hint: "For playful, friendly products. Things travel further and swing past their target before they settle. Watch the dot and the toast.",
    render: () => stage(<Character name="springy" />),
  },
  {
    slug: "curves",
    title: "The springs behind them",
    hint: "The three spring easings drawn as curves. Calm never crosses the target line; lively crosses by about 3%; springy by about 13%, then wobbles back.",
    render: () => stage(<Curves />),
  },
  {
    slug: "too-slow",
    title: "Slow and far (anti-pattern)",
    hint: "The same screen with everything three times as long and four times as far. It looks cinematic once; the tenth time, you're waiting for it.",
    render: () => stage(<TooSlow />),
  },
  {
    slug: "mixed",
    title: "Three characters on one screen (anti-pattern)",
    hint: "Each part of one product moving in a different character. Played together, the screen feels like three products glued together.",
    render: () => stage(<Mixed />),
  },
];
