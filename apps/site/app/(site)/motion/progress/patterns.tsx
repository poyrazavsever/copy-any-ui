import type { ReactNode } from "react";
import {
  AgentDemo,
  ChecklistDemo,
  QuotasDemo,
  ReadingDemo,
  RingsDemo,
  StepperDemo,
  StrengthDemo,
  TransferDemo,
  UploadsDemo,
  WaveDemo,
} from "./demos";

export interface ProgressPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] px-4 py-10 sm:px-6">
    {node}
  </section>
);

export const PROGRESS_PATTERNS: ProgressPattern[] = [
  {
    slug: "stepper",
    title: "Steps joined by a line that fills",
    hint: "Press Continue: the line to the next step fills first, then the next circle lights up and the finished one turns into a check. Back runs it in reverse.",
    render: () => stage(<StepperDemo />),
  },
  {
    slug: "checklist-ring",
    title: "A setup checklist with a ring",
    hint: "Tick the tasks off in any order. Each check draws itself and the ring around the count glides forward; untick one and it slides back.",
    render: () => stage(<ChecklistDemo />),
  },
  {
    slug: "segmented",
    title: "A transfer counted in dashes",
    hint: "The dashes light one at a time and the next one blinks while it waits. Below, each stage of the transfer ticks off and gets its time as it's reached. Replay when it completes.",
    render: () => stage(<TransferDemo />),
  },
  {
    slug: "uploads",
    title: "Uploads with a bar each and a total",
    hint: "Four files upload at their own pace, with stripes drifting while they move. Pause one and its bar greys and stops; the total at the bottom keeps up with all of them.",
    render: () => stage(<UploadsDemo />),
  },
  {
    slug: "wave",
    title: "A wave across the whole panel",
    hint: "The finished part of the line ripples, the rest is a flat thread, and the digits roll as the number climbs. Pause it and the wave calms flat where it stands.",
    render: () => stage(<WaveDemo />),
  },
  {
    slug: "quotas",
    title: "Usage bars that warn near the limit",
    hint: "The bars grow in one after another. Simulate a busy week: they glide up, turn amber past 80% with one short flash, and the seats bar goes red at its limit.",
    render: () => stage(<QuotasDemo />),
  },
  {
    slug: "reading",
    title: "A reading bar with a notch per section",
    hint: "Scroll the article. The bar follows every pixel, each section's notch fills as you pass its heading, and the minutes left count down. Click a notch to jump there.",
    render: () => stage(<ReadingDemo />),
  },
  {
    slug: "agent-steps",
    title: "An agent's steps ticking off",
    hint: "Press Run. Each step streams in as the agent starts it, spins while it works and ticks when it's done; the summary streams in at the end.",
    render: () => stage(<AgentDemo />),
  },
  {
    slug: "activity-rings",
    title: "Three rings for three goals",
    hint: "Pick a day. Each ring glides to that day's value and the numbers beside them roll to match. A full ring means the goal was met.",
    render: () => stage(<RingsDemo />),
  },
  {
    slug: "strength",
    title: "A password meter that fills as you type",
    hint: "Type a password, or press Type an example. The four bars fill in turn and warm from red to green, the word slides up when it changes, and each rule ticks when it's met.",
    render: () => stage(<StrengthDemo />),
  },
];
