import type { ReactNode } from "react";
import {
  BellDemo,
  CheckDemo,
  CopyDemo,
  DownloadDemo,
  EyeDemo,
  HeartDemo,
  HoverGridDemo,
  MenuDemo,
  PlayDemo,
  SearchDemo,
  TabBarDemo,
  ThemeDemo,
  TrashDemo,
} from "./demos";

export interface IconPattern {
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

export const ICONS: IconPattern[] = [
  {
    slug: "menu-close",
    title: "Menu lines that fold into a cross",
    hint: "Open the menu: the outer lines meet in the middle, then turn into an X, and the links drop in one after another. Escape or a click outside closes it. Below, the same three lines fold into a back arrow, and two lines spin into a cross.",
    render: () => stage(<MenuDemo />),
  },
  {
    slug: "play-pause",
    title: "Play that pulls apart into pause",
    hint: "Press play: the triangle splits into two halves that straighten into bars. Pick another track and the old one's icon morphs back as the new one's opens.",
    render: () => stage(<PlayDemo />),
  },
  {
    slug: "heart",
    title: "A like that fills like a glass",
    hint: "Press the heart: it fills from the bottom with a slosh, squashes, pops and throws a ring of sparks; the count rolls up. Double-click the photo for the big version.",
    render: () => stage(<HeartDemo />),
  },
  {
    slug: "bell",
    title: "A bell that rings when news arrives",
    hint: "Simulate a notification: the bell swings from its top, the clapper follows a beat behind, and the badge pops its new number. Open the bell and the badge shrinks away.",
    render: () => stage(<BellDemo />),
  },
  {
    slug: "check",
    title: "Checks that draw themselves",
    hint: "Three checks: a success ring that draws and then its tick, checkboxes whose fill springs in, and message ticks that go from a clock to one tick to two coloured ones. Replay and Send again run them once more.",
    render: () => stage(<CheckDemo />),
  },
  {
    slug: "copy",
    title: "Copy sheets that stack into a tick",
    hint: "Copy any line: the back sheet slides onto the front one, both shrink away and a green tick draws in their place, then the sheets come back.",
    render: () => stage(<CopyDemo />),
  },
  {
    slug: "search-close",
    title: "A magnifier that unwinds into close",
    hint: "Press search: the ring unwinds, its handle slides up into one stroke of the X and the other stroke draws, while the field opens beside it. Type to filter; Escape closes.",
    render: () => stage(<SearchDemo />),
  },
  {
    slug: "sun-moon",
    title: "Sun to moon, rays first",
    hint: "Toggle the theme: the rays pull in one after another, the disc swells and a shadow slides across it to leave a crescent, and the page around it changes with it.",
    render: () => stage(<ThemeDemo />),
  },
  {
    slug: "trash",
    title: "A bin that takes the file",
    hint: "Delete a file: the lid swings up, a page drops in, the lid shuts and the bin wobbles, then the row folds away. Restore all brings them back.",
    render: () => stage(<TrashDemo />),
  },
  {
    slug: "download",
    title: "An arrow that sinks into its tray",
    hint: "Press Download: the arrow keeps dropping into the tray while the tray fills with progress; at the end the tray settles and a tick draws above it.",
    render: () => stage(<DownloadDemo />),
  },
  {
    slug: "eye",
    title: "An eye that opens with a blink",
    hint: "Press the eye to show the password: the slash pulls out and the eye blinks open (and blinks again now and then). Hide it and the slash draws back across a half-closed eye.",
    render: () => stage(<EyeDemo />),
  },
  {
    slug: "tab-bar",
    title: "Tabs whose icons act out their name",
    hint: "Switch tabs: the pill slides over, and each icon does its own move as it's picked — the roof hops, the compass needle spins and settles, the bookmark drops, the profile nods. Arrow keys work too.",
    render: () => stage(<TabBarDemo />),
  },
  {
    slug: "hover-grid",
    title: "Sixteen icons, sixteen small moves",
    hint: "Rest the pointer on each icon (or Tab through them): every one has its own move. Click one to see it large and replay it.",
    render: () => stage(<HoverGridDemo />),
  },
];
