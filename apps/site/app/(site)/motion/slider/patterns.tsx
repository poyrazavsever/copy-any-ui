import type { ReactNode } from "react";
import {
  BeforeAfterDemo,
  CardStackDemo,
  CoverflowDemo,
  DialDemo,
  DragCarouselDemo,
  FilmstripDemo,
  FullPageDemo,
  PageFlipDemo,
  PriceRangeDemo,
  RulerDemo,
  SteppedDemo,
  TransitionSliderDemo,
} from "./demos";

export interface SliderPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

// minmax(0, 1fr): a wide child can't stretch the column past the page.
const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] px-4 py-10 sm:px-6">
    {node}
  </section>
);

export const SLIDERS: SliderPattern[] = [
  {
    slug: "image-slider",
    title: "Image slider with three transitions",
    hint: "Switch between Slide, Fade and Scale, then page through with the arrows, the dots or the keyboard. Slide pushes the old picture out the way you're heading; Scale grows the new one in from a touch too close.",
    render: () => stage(<TransitionSliderDemo />),
  },
  {
    slug: "card-stack",
    title: "A pile of cards you flick through",
    hint: "Drag the top postcard and let go, or flick it fast: it keeps your speed, flies off, then tucks in at the back of the pile. A short drag springs back. Arrow keys work too; Back one brings the last card forward.",
    render: () => stage(<CardStackDemo />),
  },
  {
    slug: "coverflow",
    title: "Covers on a turning shelf",
    hint: "Drag sideways: every sleeve turns and sinks as it leaves the middle, following your finger. Flick and the shelf carries on, then settles on a cover. Click a side cover to bring it forward.",
    render: () => stage(<CoverflowDemo />),
  },
  {
    slug: "page-flip",
    title: "A book whose pages turn",
    hint: "Click the right page (or press →) and the leaf swings over the spine in 3D, shading as it stands on edge. Click the left page to go back. Dragging a page sideways turns it too.",
    render: () => stage(<PageFlipDemo />),
  },
  {
    slug: "full-page",
    title: "Full-page sections that wipe across",
    hint: "Go to the next section: it's uncovered by a hard edge sweeping across while the old one slides back and darkens, then the big type rises in, line by line. Going back wipes the other way.",
    render: () => stage(<FullPageDemo />),
  },
  {
    slug: "before-after",
    title: "Before and after, split by a handle",
    hint: "The handle sways once to show it moves. Drag it, or click anywhere on the photo and it glides there. Tab to the handle and use the arrows; the labels fade as the line covers them.",
    render: () => stage(<BeforeAfterDemo />),
  },
  {
    slug: "filmstrip",
    title: "Thumbnails that follow the big picture",
    hint: "Click a thumbnail, or use the arrows on the big picture: the white frame slides to the matching thumbnail and the strip scrolls to keep it in view.",
    render: () => stage(<FilmstripDemo />),
  },
  {
    slug: "endless-carousel",
    title: "A carousel with no end that snaps",
    hint: "Drag or flick the row in either direction as far as you like. A hard flick travels several cards; whatever you do, it eases to rest with one card centred and full size.",
    render: () => stage(<DragCarouselDemo />),
  },
  {
    slug: "ruler",
    title: "A scrubber drawn as a ruler",
    hint: "Drag along the ticks: the ones near the line stand up like a magnifier, and the bubble names the chapter you're in. Accent ticks mark where chapters start. Arrows step a second; Shift+arrows jump.",
    render: () => stage(<RulerDemo />),
  },
  {
    slug: "dial",
    title: "A dial you turn around its centre",
    hint: "Grab the scale and turn it: it follows your pointer's angle. Let go mid-turn and it spins on and slows down. Past north it keeps going the same way, 359 to 0. Arrows nudge it one degree.",
    render: () => stage(<DialDemo />),
  },
  {
    slug: "price-range",
    title: "A price range over its histogram",
    hint: "Drag either handle: the bars inside the range fill in and stand tall, the others fade and sink, and the button counts what's left. Press the track and the nearer handle jumps there.",
    render: () => stage(<PriceRangeDemo />),
  },
  {
    slug: "stepped",
    title: "A slider that clicks into stops",
    hint: "Drag slowly: each stop you cross pops, and the thumb squashes for a beat. Let go between stops and it springs onto the nearest one, overshooting a hair. Arrow keys get the same spring.",
    render: () => stage(<SteppedDemo />),
  },
];
