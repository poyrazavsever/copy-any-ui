import {
  ArrowRight,
  Bell,
  Bookmark,
  CalendarDays,
  Inbox,
  RefreshCw,
  Send,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import type { ReactNode } from "react";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { CopyButton } from "@/components/motion/copy-button";
import { FillSweep } from "@/components/motion/fill-sweep";
import { GlassButton } from "@/components/motion/glass-button";
import { GlowBorder } from "@/components/motion/glow-border";
import { IconAction } from "@/components/motion/icon-action";
import { IconTabs } from "@/components/motion/icon-tabs";
import { LikeBurst } from "@/components/motion/like-burst";
import { Magnetic } from "@/components/motion/magnetic";
import { PlusOne } from "@/components/motion/plus-one";
import { Press } from "@/components/motion/press";
import { PressPrint } from "@/components/motion/press-print";
import { PrintButton } from "@/components/motion/print-button";
import { ProgressRing } from "@/components/motion/progress-ring";
import { PushButton } from "@/components/motion/push-button";
import { Ripple } from "@/components/motion/ripple";
import { Shimmer } from "@/components/motion/shimmer";
import { SoftButton } from "@/components/motion/soft-button";
import { StretchButton } from "@/components/motion/stretch-button";
import { TiltPress } from "@/components/motion/tilt-press";
import { Button } from "@/components/ui/button";
import {
  BusyDemo,
  ConfirmDemo,
  DoubleSubmitBad,
  HoldDemo,
  LoadingDemo,
  ScratchDemo,
  UndoDemo,
  WidthJumpBad,
} from "./demos";

export interface ButtonPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (children: ReactNode) => (
  <section className="mx-auto grid min-h-[55vh] max-w-4xl place-items-center gap-8 px-6 py-16">
    {children}
  </section>
);

export const BUTTONS: ButtonPattern[] = [
  {
    slug: "press",
    title: "Sinks when pressed",
    hint: "Press and hold the button, with the mouse or with Space: it sinks the moment you press and eases back when you let go.",
    render: () =>
      stage(
        <div className="flex gap-3">
          <Press data-probe size="lg">
            Get started
          </Press>
          <Press size="lg" variant="outline">
            Book a demo
          </Press>
        </div>,
      ),
  },
  {
    slug: "ripple",
    title: "Ripple from the press",
    hint: "Press anywhere on the button: a ripple spreads from that exact spot. Press a few times quickly.",
    render: () =>
      stage(
        <div className="flex gap-3">
          <Ripple data-probe size="lg" className="px-4">
            Press me
          </Ripple>
          <Ripple size="lg" variant="outline" className="px-4">
            Or me
          </Ripple>
        </div>,
      ),
  },
  {
    slug: "magnetic",
    title: "Leans toward the pointer",
    hint: "Bring the pointer near the button and move around it: it leans toward you and springs back when you leave.",
    render: () =>
      stage(
        <Magnetic>
          <Button data-probe size="lg">
            Get started <ArrowRight />
          </Button>
        </Magnetic>,
      ),
  },
  {
    slug: "arrow-nudge",
    title: "Arrow slides through",
    hint: "Rest on the button: its arrow slides out to the right and a new one slides in from the left.",
    render: () =>
      stage(
        <div className="flex items-center gap-4">
          <Button data-probe size="lg" variant="outline">
            Learn more <ArrowNudge />
          </Button>
          <Button variant="link">
            Read the docs <ArrowNudge />
          </Button>
        </div>,
      ),
  },
  {
    slug: "fill-sweep",
    title: "Colour fills in",
    hint: "Rest on the button: the colour fills in from the left and the label turns light; move away and it drains out to the right.",
    render: () =>
      stage(
        <div className="flex gap-3">
          <FillSweep data-probe size="lg" className="px-5">
            View the work
          </FillSweep>
          <FillSweep size="lg" className="px-5">
            Get in touch
          </FillSweep>
        </div>,
      ),
  },
  {
    slug: "shimmer",
    title: "Sheen sweeps across",
    hint: "Watch the button: a sheen sweeps across it every few seconds, and once more when you rest on it.",
    render: () =>
      stage(
        <Shimmer data-probe size="lg" every="2.4s" className="px-4">
          Upgrade to Pro
        </Shimmer>,
      ),
  },
  {
    slug: "glow-border",
    title: "Glow travels the border",
    hint: "Watch the border: a bright arc travels slowly around it, with a soft glow behind.",
    render: () =>
      stage(
        <GlowBorder radius="9999px" color="oklch(0.62 0.21 275)">
          <Button
            data-probe
            size="lg"
            variant="outline"
            className="border-0 bg-background px-4 dark:bg-background"
          >
            Try the new editor
          </Button>
        </GlowBorder>,
      ),
  },
  {
    slug: "loading-success",
    title: "Spinner, then a check",
    hint: "Press Save: the label rolls up into a spinner, then a check mark rises in with Saved, then the label comes back. The button keeps its width, and pressing again while it works does nothing.",
    render: () => stage(<LoadingDemo />),
  },
  {
    slug: "copy",
    title: "Copy flips to a check",
    hint: "Press Copy: Copied rises in with a check mark as the label leaves upward, then it goes back.",
    render: () =>
      stage(
        <div className="flex items-center gap-3 rounded-xl border bg-muted/40 py-2 pr-2 pl-4 font-mono text-sm">
          npx skills add poyrazavsever/drapeui
          <CopyButton data-probe size="sm" text="npx skills add poyrazavsever/drapeui" />
        </div>,
      ),
  },
  {
    slug: "hold-confirm",
    title: "Hold to confirm",
    hint: "Press and hold: the button fills up like a glass of water while the words change, and it confirms when full. Let go early and it drains. Holding Space or Enter works too.",
    render: () => stage(<HoldDemo />),
  },
  {
    slug: "like",
    title: "Heart pops",
    hint: "Press the heart: it fills with a pop and a ring of dots bursts out. Press again: it just empties.",
    render: () =>
      stage(
        <div className="flex items-center gap-2">
          <LikeBurst data-probe label="Like this post" />
          <span className="text-sm text-muted-foreground">Like this post</span>
        </div>,
      ),
  },
  {
    slug: "busy-dots",
    title: "Dots while it works",
    hint: "Press Place order: the label rolls to Placing order and three dots rise and fall one after another. The button was already wide enough, so nothing moves, and a second press does nothing.",
    render: () => stage(<BusyDemo />),
  },
  {
    slug: "tilt-press",
    title: "Tips toward the press",
    hint: "Press the left end, then the right end, then a corner: the button tips down where you press, like a key on a hinge.",
    render: () =>
      stage(
        <div className="flex gap-3">
          <TiltPress data-probe size="lg" className="px-8">
            Press an edge
          </TiltPress>
          <TiltPress size="lg" variant="outline" className="px-8">
            Or this one
          </TiltPress>
        </div>,
      ),
  },
  {
    slug: "push",
    title: "Chunky key",
    hint: "Press it: the face pushes down onto its edge and pops back, like a game controller button.",
    render: () =>
      stage(
        <div className="flex flex-wrap items-center justify-center gap-4">
          <PushButton data-probe>Continue</PushButton>
          <PushButton style={{ ["--push-color" as string]: "oklch(0.72 0.17 150)" }}>
            Check answer
          </PushButton>
          <PushButton disabled>Locked</PushButton>
        </div>,
      ),
  },
  {
    slug: "press-print",
    title: "Leaves a fingerprint",
    hint: "Press the button a few times in different spots: each press leaves a faint fingerprint that fades away.",
    render: () =>
      stage(
        <PressPrint data-probe size="lg" className="h-14 px-10 text-base">
          Touch here
        </PressPrint>,
      ),
  },
  {
    slug: "stretch",
    title: "Stretch it",
    hint: "Grab the button and pull it sideways: it stretches like rubber and snaps back with a wobble. A quick click is still a click.",
    render: () =>
      stage(
        <StretchButton data-probe size="lg" className="px-8">
          Stretch me
        </StretchButton>,
      ),
  },
  {
    slug: "scratch",
    title: "Scratch to reveal",
    hint: "Rub the foil with the pointer or a finger: the code shows through, and past halfway the rest clears. Reveal does it at once, for the keyboard.",
    render: () => stage(<ScratchDemo />),
  },
  {
    slug: "print",
    title: "Counts its steps",
    hint: "Press Print: it counts the pages, each number rolling into the next while a sheet slides out of the printer, then says Printed.",
    render: () => stage(<PrintButton data-probe size="lg" total={5} />),
  },
  {
    slug: "progress-ring",
    title: "Ring around an icon",
    hint: "Press the download button: a ring draws around it as it goes, then the arrow turns into a check.",
    render: () =>
      stage(
        <div className="flex items-center gap-4">
          <ProgressRing data-probe label="Download report" />
          <span className="text-sm text-muted-foreground">Quarterly report.pdf, 2.4 MB</span>
        </div>,
      ),
  },
  {
    slug: "icon-actions",
    title: "Icons that act it out",
    hint: "Rest on or press each icon: the bell rings, refresh turns, the bin lifts its lid, the plane takes off, the bookmark drops in.",
    render: () =>
      stage(
        <div className="flex items-center gap-2 rounded-2xl border p-2">
          <IconAction data-probe act="ring" label="Notifications">
            <Bell />
          </IconAction>
          <IconAction act="spin" label="Refresh">
            <RefreshCw />
          </IconAction>
          <IconAction act="lid" label="Delete">
            <Trash2 />
          </IconAction>
          <IconAction act="fly" label="Send">
            <Send />
          </IconAction>
          <IconAction act="drop" label="Save for later">
            <Bookmark />
          </IconAction>
        </div>,
      ),
  },
  {
    slug: "icon-tabs",
    title: "Icon that opens into a label",
    hint: "Press an icon, or use the arrow keys: the chosen one widens to show its name in its own colour, the others shrink back to icons.",
    render: () =>
      stage(
        <div data-probe>
          <IconTabs
            label="Sections"
            tabs={[
              { id: "inbox", label: "Inbox", icon: <Inbox />, color: "oklch(0.55 0.2 255)" },
              {
                id: "planner",
                label: "Planner",
                icon: <CalendarDays />,
                color: "oklch(0.58 0.2 15)",
              },
              { id: "alerts", label: "Alerts", icon: <Bell />, color: "oklch(0.62 0.17 55)" },
            ]}
          />
        </div>,
      ),
  },
  {
    slug: "glass",
    title: "Glass on a picture",
    hint: "The buttons sit on a colourful picture: it blurs and brightens through them. Press one: it gives a little and the light moves to the bottom edge.",
    render: () =>
      stage(
        <div
          className="grid w-full max-w-2xl place-items-center gap-6 rounded-3xl p-16"
          style={{
            background:
              "radial-gradient(60% 80% at 20% 20%, oklch(0.75 0.18 30), transparent), radial-gradient(60% 80% at 80% 30%, oklch(0.7 0.2 280), transparent), radial-gradient(70% 90% at 50% 100%, oklch(0.75 0.16 180), oklch(0.35 0.1 260))",
          }}
        >
          <div className="flex gap-3">
            <GlassButton data-probe>Select</GlassButton>
            <GlassButton>Done</GlassButton>
          </div>
        </div>,
      ),
  },
  {
    slug: "soft",
    title: "Soft and inflated",
    hint: "A glossy button that looks filled with air. Press it: it squashes a little under your thumb and the shine dims.",
    render: () =>
      stage(
        <div className="flex gap-4">
          <SoftButton data-probe>Get started</SoftButton>
          <SoftButton style={{ ["--soft-color" as string]: "oklch(0.55 0.2 265)" }}>
            Book a call
          </SoftButton>
        </div>,
      ),
  },
  {
    slug: "confirm-delete",
    title: "Asks before deleting",
    hint: "Press a bin icon: it widens into Delete? with Confirm and Cancel, right there. Cancel, Escape, or waiting a few seconds closes it.",
    render: () => stage(<ConfirmDemo />),
  },
  {
    slug: "plus-one",
    title: "+1 floats up",
    hint: "Press it several times quickly: each press sends a +1 floating up and the count bumps.",
    render: () => stage(<PlusOne data-probe size="lg" start={128} icon={<ThumbsUp />} />),
  },
  {
    slug: "undo-send",
    title: "Send with undo",
    hint: "Press Send: it counts down five seconds with a ring closing around the number, and Undo appears beside it. Undo stops it; otherwise it sends.",
    render: () => stage(<UndoDemo />),
  },
  {
    slug: "width-jump",
    title: "Button that changes width (anti-pattern)",
    hint: "Press Save: the label is swapped for a spinner, so the button shrinks and Cancel jumps sideways under the pointer. Compare with Spinner, then a check.",
    render: () => stage(<WidthJumpBad />),
  },
  {
    slug: "double-submit",
    title: "Button that sends twice (anti-pattern)",
    hint: "Double-click Place order, as people do: two requests go out. Compare with Dots while it works, which looks the same but ignores the second press.",
    render: () => stage(<DoubleSubmitBad />),
  },
  {
    slug: "slow-press",
    title: "Press that answers late (anti-pattern)",
    hint: "Click the left button quickly: by the time it shrinks, the click is already over, so it feels like it ignored you. The right one answers at once.",
    render: () =>
      stage(
        <>
          <style>{`.lab-slow-press{transition:transform 450ms ease-in-out}.lab-slow-press:active{transform:scale(0.92)}`}</style>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="grid justify-items-center gap-3">
              <p className="text-sm font-medium text-destructive">Wrong: a 450ms press</p>
              <Button data-probe size="lg" className="lab-slow-press">
                Add to cart
              </Button>
            </div>
            <div className="grid justify-items-center gap-3">
              <p className="text-sm font-medium text-primary">Right: answers at once</p>
              <Press size="lg">Add to cart</Press>
            </div>
          </div>
        </>,
      ),
  },
];
