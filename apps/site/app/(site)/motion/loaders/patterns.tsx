import type { ReactNode } from "react";
import {
  ClockDemo,
  CometDemo,
  CubeDemo,
  DotsDemo,
  DrawDemo,
  EqualizerDemo,
  LiquidDemo,
  MorphDemo,
  OrbitDemo,
  PixelGridDemo,
  RingCheckDemo,
  SkeletonDemo,
  StatusDemo,
  ThinkingDemo,
} from "./demos";

export interface LoaderPattern {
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

export const LOADERS: LoaderPattern[] = [
  {
    slug: "thinking-pill",
    title: "A pill that thinks out loud",
    hint: "A tiny dot-matrix runs in the tile while a band of light passes over the words. Press Ask: the pill holds the reply's place, then gives way to the answer.",
    render: () => stage(<ThinkingDemo />),
  },
  {
    slug: "pixel-grid",
    title: "Nine dot-matrix loaders",
    hint: "One flash, nine orders: snake, ripple, diagonal, rain, spiral, cross, scan, checker and corners. Change the grid size and the speed; every pattern keeps its shape.",
    render: () => stage(<PixelGridDemo />),
  },
  {
    slug: "three-dots",
    title: "Dots that bounce, pulse and type",
    hint: "Press Reply and watch the typing bubble hold the place of the answer. On the right, four other dot loaders, each in the kind of spot it suits.",
    render: () => stage(<DotsDemo />),
  },
  {
    slug: "orbit",
    title: "Dots on an orbit",
    hint: "Pick one of the four orbits, then press Find speakers: the loader you picked waits in the middle until the list arrives.",
    render: () => stage(<OrbitDemo />),
  },
  {
    slug: "equalizer",
    title: "Bars that buffer, then play",
    hint: "Pick a song: a small wave says it's loading, then the bars start, each at its own tempo. Pick it again to pause and the bars freeze.",
    render: () => stage(<EqualizerDemo />),
  },
  {
    slug: "morph",
    title: "A tile that changes shape",
    hint: "The tile turns as it goes from square to circle to pill and back, while the frame count climbs. Pause it mid-shape, then let it finish.",
    render: () => stage(<MorphDemo />),
  },
  {
    slug: "comet-ring",
    title: "A ring with a comet's tail",
    hint: "Press Export PDF: the arc fades out behind its head while the percentage climbs in uneven steps. The same ring, shrunk, sits inside the button.",
    render: () => stage(<CometDemo />),
  },
  {
    slug: "ring-check",
    title: "A ring that turns into a tick",
    hint: "Upload the three files. Each ring fills at its own pace; when one is full it gives way to a disc that pops in and a tick that draws itself.",
    render: () => stage(<RingCheckDemo />),
  },
  {
    slug: "cube",
    title: "A box that builds itself",
    hint: "The faces of the box slide into place one by one, hold, and leave, while each setup step ticks off. When the last one is done the box stays built.",
    render: () => stage(<CubeDemo />),
  },
  {
    slug: "draw-loop",
    title: "A line that draws in a loop",
    hint: "Choose a line and a motion. Chase sends a short stroke round and round; Draw writes the whole line, then lifts it from the start.",
    render: () => stage(<DrawDemo />),
  },
  {
    slug: "skeleton-row",
    title: "Skeleton rows with a wave",
    hint: "The light band crosses each row a moment after the row above, so it travels down the list. Press Refresh to see it again; the rows are the same height as the mail.",
    render: () => stage(<SkeletonDemo />),
  },
  {
    slug: "status-pill",
    title: "A status that says what it's doing",
    hint: "Searching, reading, comparing, writing: on each step the icon and words roll up and blur out as the next ones roll in. The pill keeps its width throughout.",
    render: () => stage(<StatusDemo />),
  },
  {
    slug: "clock",
    title: "A dial that counts",
    hint: "Press Reconcile: a bright band sweeps round the ticks while the number climbs. When it's done, every tick stays lit.",
    render: () => stage(<ClockDemo />),
  },
  {
    slug: "liquid",
    title: "A tile that fills with liquid",
    hint: "Drag the slider: the level glides there and the wave keeps moving on top. The label changes colour exactly where the liquid covers it.",
    render: () => stage(<LiquidDemo />),
  },
];
