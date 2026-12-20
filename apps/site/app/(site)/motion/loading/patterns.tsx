import type { ReactNode } from "react";
import { SkeletonDemo } from "../card/demos";
import {
  FieldDemo,
  JumpDemo,
  OptimisticDemo,
  ProgressDemo,
  SpinnerDemo,
  StateDemo,
  ToastDemo,
} from "./demos";

export interface LoadingPattern {
  slug: string;
  title: string;
  /** What to look for, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl px-6 py-10">{node}</section>
);

export const LOADING: LoadingPattern[] = [
  {
    slug: "spinner",
    title: "A spinner only when the wait is long",
    hint: "Try the three loads. The fast one never shows a spinner; the slow one does; the one just over the line shows it long enough to read, not as a flicker.",
    render: () => stage(<SpinnerDemo delayed />),
  },
  {
    slug: "skeleton",
    title: "Skeletons the size of what's coming",
    hint: "Grey shapes stand in for the cards, the same size as the cards, so nothing moves when the words arrive. Press Load again to replay.",
    render: () => stage(<SkeletonDemo />),
  },
  {
    slug: "progress",
    title: "Progress that moves steadily",
    hint: "Upload: the reports arrive in uneven jumps, and the bar glides between them. When the amount isn't known (Processing), a band slides across instead of a fake percentage.",
    render: () => stage(<ProgressDemo />),
  },
  {
    slug: "state",
    title: "States that change without a jump",
    hint: "Switch between loading, list, empty and error. The old content fades, the new one fades in, and the panel's height glides, so the section under it moves smoothly.",
    render: () => stage(<StateDemo />),
  },
  {
    slug: "optimistic",
    title: "Your change shows at once",
    hint: "Send a comment: it appears immediately, faded with Sending…, then settles. Tick 'fail' and send again: it stays, marked, with Try again. Nothing you wrote disappears.",
    render: () => stage(<OptimisticDemo />),
  },
  {
    slug: "toast",
    title: "A message in the corner",
    hint: "Save, Delete and Fail each leave a message that slides up and leaves after four seconds. Rest the pointer on one and it waits; Undo is a real button.",
    render: () => stage(<ToastDemo />),
  },
  {
    slug: "field-error",
    title: "A field that says not quite",
    hint: "Press the button: the field gives one short shake and the message slides open under it, moving the button down smoothly. Fix the address and the message closes.",
    render: () => stage(<FieldDemo />),
  },
  {
    slug: "spinner-flash",
    title: "A spinner that flashes (anti-pattern)",
    hint: "The same three loads with a spinner that shows at once. On the fast load it appears for a blink and vanishes, which reads as a glitch.",
    render: () => stage(<SpinnerDemo delayed={false} />),
  },
  {
    slug: "content-jump",
    title: "Results that push the page (anti-pattern)",
    hint: "Press Load: nothing holds the space, so when the list arrives the section below jumps down all at once.",
    render: () => stage(<JumpDemo />),
  },
];
