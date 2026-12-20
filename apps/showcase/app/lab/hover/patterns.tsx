import type { ReactNode } from "react";
import { BorderDraw } from "@/components/motion/border-draw";
import { DimOthers } from "@/components/motion/dim-others";
import { HoverCaption } from "@/components/motion/hover-caption";
import { HoverPreview } from "@/components/motion/hover-preview";
import { HoverZoom } from "@/components/motion/hover-zoom";
import { LinkUnderline } from "@/components/motion/link-underline";
import { NavPill } from "@/components/motion/nav-pill";
import { RowActions } from "@/components/motion/row-actions";
import { TextRoll } from "@/components/motion/text-roll";
import { Button } from "@/components/ui/button";

export interface HoverPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (children: ReactNode) => (
  <section className="mx-auto grid min-h-[70vh] max-w-4xl content-center gap-8 px-6 py-16">
    {children}
  </section>
);

/** A stand-in photo built from theme colours. */
const Picture = ({ tone = 0, className = "" }: { tone?: number; className?: string }) => {
  const tones = [
    "from-primary to-chart-2",
    "from-chart-2 to-chart-3",
    "from-chart-3 to-chart-4",
    "from-chart-4 to-primary",
  ];
  return (
    <span
      className={`relative block aspect-[4/3] bg-gradient-to-br ${tones[tone % 4]} ${className}`}
    >
      <span className="absolute left-[12%] top-[18%] size-16 rounded-full bg-background/40" />
      <span className="absolute bottom-[14%] right-[10%] h-24 w-32 rounded-2xl bg-background/25" />
    </span>
  );
};

const paragraph = (variant: "left" | "center" | "marker") => (
  <p className="max-w-2xl text-2xl leading-relaxed">
    Every design starts from a{" "}
    <LinkUnderline variant={variant} href="#design" data-probe>
      DESIGN.md file
    </LinkUnderline>
    , and drapeui turns it into a{" "}
    <LinkUnderline variant={variant} href="#theme">
      finished theme
    </LinkUnderline>{" "}
    with fonts, colours and motion that fit together across long lines that wrap.
  </p>
);

const PROJECTS = ["Northwind", "Harbor", "Ledger", "Nightshift"];

export const HOVERS: HoverPattern[] = [
  {
    slug: "underline-left",
    title: "Underline that draws in",
    hint: "Rest on a link: its underline draws in from the left, and leaves to the right as you move away.",
    render: () => stage(paragraph("left")),
  },
  {
    slug: "underline-center",
    title: "Underline from the centre",
    hint: "The underline grows out from the middle of the link.",
    render: () => stage(paragraph("center")),
  },
  {
    slug: "underline-marker",
    title: "Highlighter stroke",
    hint: "A soft highlighter stroke sweeps in behind the words.",
    render: () => stage(paragraph("marker")),
  },
  {
    slug: "text-roll",
    title: "Letters roll up",
    hint: "Rest on a link: its letters roll up one after another and a fresh copy rolls in.",
    render: () =>
      stage(
        <nav className="flex flex-wrap gap-8 text-2xl font-semibold">
          {["Work", "About", "Journal", "Contact"].map((t, i) => (
            <a key={t} href={`#${t}`} data-probe={i === 0 ? "" : undefined}>
              <TextRoll text={t} />
            </a>
          ))}
        </nav>,
      ),
  },
  {
    slug: "image-zoom",
    title: "Picture pushes in",
    hint: "Rest on a card: the picture slowly pushes in inside its frame. The card itself doesn't move.",
    render: () =>
      stage(
        <div className="grid gap-6 md:grid-cols-3">
          {PROJECTS.slice(0, 3).map((t, i) => (
            <a
              key={t}
              href={`#${t}`}
              data-probe={i === 0 ? "" : undefined}
              className="block overflow-clip rounded-2xl border bg-card"
            >
              <HoverZoom>
                <Picture tone={i} />
              </HoverZoom>
              <span className="block p-4 font-medium">{t}</span>
            </a>
          ))}
        </div>,
      ),
  },
  {
    slug: "mono-to-colour",
    title: "Black and white to colour",
    hint: "The pictures wait in black and white; the one you rest on colours in. On a phone they're in colour from the start.",
    render: () =>
      stage(
        <div className="grid gap-6 md:grid-cols-3">
          {PROJECTS.slice(0, 3).map((t, i) => (
            <a
              key={t}
              href={`#${t}`}
              data-probe={i === 0 ? "" : undefined}
              className="block overflow-clip rounded-2xl border bg-card"
            >
              <HoverZoom mono>
                <Picture tone={i} />
              </HoverZoom>
              <span className="block p-4 font-medium">{t}</span>
            </a>
          ))}
        </div>,
      ),
  },
  {
    slug: "caption",
    title: "Caption slides up",
    hint: "Rest on a picture: its caption slides up over the lower edge. On a phone the captions are always there.",
    render: () =>
      stage(
        <div className="grid gap-6 md:grid-cols-2">
          {PROJECTS.slice(0, 2).map((t, i) => (
            <a key={t} href={`#${t}`} data-probe={i === 0 ? "" : undefined} className="block">
              <HoverCaption
                radius="var(--radius-2xl)"
                caption={
                  <span className="block bg-background/90 p-4 backdrop-blur">
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-sm text-muted-foreground">
                      Brand and site, 2026
                    </span>
                  </span>
                }
              >
                <Picture tone={i} />
              </HoverCaption>
            </a>
          ))}
        </div>,
      ),
  },
  {
    slug: "nav-pill",
    title: "Pill that follows",
    hint: "Move along the links: a soft pill glides to the one under the pointer, and fades when you leave the row.",
    render: () =>
      stage(
        <NavPill className="w-fit gap-1 rounded-full border p-1 text-sm">
          {["Overview", "Customers", "Products", "Settings"].map((t, i) => (
            <a
              key={t}
              href={`#${t}`}
              className="rounded-full px-4 py-2"
              data-probe={i === 1 ? "" : undefined}
            >
              {t}
            </a>
          ))}
        </NavPill>,
      ),
  },
  {
    slug: "dim-others",
    title: "The others step back",
    hint: "Rest on one card: the others fade back so it stands out.",
    render: () =>
      stage(
        <DimOthers className="grid gap-4 md:grid-cols-3">
          {["Fast", "Private", "Open", "Typed", "Tested", "Small"].map((t, i) => (
            <a
              key={t}
              href={`#${t}`}
              data-probe={i === 1 ? "" : undefined}
              data-fx={i === 0 ? "" : undefined}
              className="block rounded-2xl border bg-card p-6"
            >
              <span className="block font-heading text-lg font-semibold">{t}</span>
              <span className="mt-2 block text-sm text-muted-foreground">
                One clear sentence about what this does for you.
              </span>
            </a>
          ))}
        </DimOthers>,
      ),
  },
  {
    slug: "row-actions",
    title: "Actions appear on the row",
    hint: "Rest on a row: its actions fade in. Press Tab: they appear for the focused row too. On a phone they're always there.",
    render: () =>
      stage(
        <ul className="divide-y rounded-2xl border">
          {["Quarterly report.pdf", "Brand guide.fig", "Launch plan.md"].map((t, i) => (
            <li key={t} data-probe={i === 0 ? "" : undefined}>
              <RowActions
                className="flex items-center justify-between gap-4 px-5 py-4"
                actions={
                  <span className="flex gap-2">
                    <Button size="sm" variant="outline">
                      Share
                    </Button>
                    <Button size="sm" variant="outline">
                      Delete
                    </Button>
                  </span>
                }
              >
                <a href={`#${i}`} className="font-medium">
                  {t}
                </a>
              </RowActions>
            </li>
          ))}
        </ul>,
      ),
  },
  {
    slug: "hover-preview",
    title: "Picture follows the pointer",
    hint: "Move over the project names: a picture of each appears beside the pointer and trails it. Mouse only, by design.",
    render: () =>
      stage(
        <HoverPreview
          previews={Object.fromEntries(
            PROJECTS.map((t, i) => [
              t,
              <span key={t} className="block w-64 overflow-clip rounded-2xl shadow-xl">
                <Picture tone={i} />
              </span>,
            ]),
          )}
        >
          <ul className="divide-y border-y">
            {PROJECTS.map((t, i) => (
              <li key={t}>
                <a
                  href={`#${t}`}
                  data-preview={t}
                  data-probe={i === 1 ? "" : undefined}
                  className="flex justify-between py-5 font-heading text-4xl font-semibold"
                >
                  {t}
                  <span className="text-base font-normal text-muted-foreground">2026</span>
                </a>
              </li>
            ))}
          </ul>
        </HoverPreview>,
      ),
  },
  {
    slug: "border-draw",
    title: "Border draws around",
    hint: "Rest on the card: its border draws itself around the edge.",
    render: () =>
      stage(
        <div className="grid gap-6 md:grid-cols-2">
          {["Read the guide", "See the gallery"].map((t, i) => (
            <BorderDraw key={t} className="rounded-sm">
              <a href={`#${i}`} data-probe={i === 0 ? "" : undefined} className="block bg-card p-8">
                <span className="block font-heading text-xl font-semibold">{t}</span>
                <span className="mt-2 block text-muted-foreground">A short line about it.</span>
              </a>
            </BorderDraw>
          ))}
        </div>,
      ),
  },
  {
    slug: "hover-only",
    title: "Actions on hover only (anti-pattern)",
    hint: "The common shortcut: actions that appear on :hover and nowhere else. Try reaching them with Tab, or on a phone.",
    render: () =>
      stage(
        <>
          <style>{`.lab-hover-only .lab-actions{opacity:0}.lab-hover-only:hover .lab-actions{opacity:1}`}</style>
          <ul className="divide-y rounded-2xl border">
            {["Quarterly report.pdf", "Brand guide.fig", "Launch plan.md"].map((t, i) => (
              <li
                key={t}
                data-probe={i === 0 ? "" : undefined}
                className="lab-hover-only flex items-center justify-between gap-4 px-5 py-4"
              >
                <a href={`#${i}`} className="font-medium">
                  {t}
                </a>
                <span data-reveal className="lab-actions flex gap-2">
                  <Button size="sm" variant="outline">
                    Share
                  </Button>
                  <Button size="sm" variant="outline">
                    Delete
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </>,
      ),
  },
  {
    slug: "layout-shift",
    title: "Hover that moves the page (anti-pattern)",
    hint: "Rest on a card in each column. Left: the border and padding grow, so the card swells and everything below it jumps. Right: the same emphasis with a ring and a small lift, and nothing around it moves.",
    render: () =>
      stage(
        <>
          <style>{`
            .lab-shift { border: 1px solid var(--border); padding: 1.5rem; }
            .lab-shift:hover { border: 2px solid var(--primary); padding: 2rem; }
            .lab-steady {
              border: 1px solid var(--border); padding: 1.5rem;
              transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
                box-shadow var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
            }
            @media (hover: hover) {
              .lab-steady:hover { transform: translateY(-2px); box-shadow: inset 0 0 0 1px var(--primary), 0 12px 24px -12px color-mix(in oklab, var(--foreground) 30%, transparent); }
            }
            .lab-steady:focus-visible { box-shadow: inset 0 0 0 1px var(--primary); }
          `}</style>
          <div className="grid gap-8 md:grid-cols-2">
            {[
              ["Wrong: the card grows", "lab-shift", "text-destructive"],
              ["Right: nothing moves", "lab-steady", "text-primary"],
            ].map(([label, cls, tone], col) => (
              <div key={label} className="grid content-start gap-4">
                <p className={`text-sm font-medium ${tone}`}>{label}</p>
                {["Fast", "Private", "Open"].map((t, i) => (
                  <a
                    key={t}
                    href={`#${t}`}
                    data-probe={col === 0 && i === 0 ? "" : undefined}
                    className={`${cls} block rounded-2xl bg-card`}
                  >
                    <span className="block font-heading text-lg font-semibold">{t}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      One clear sentence about it.
                    </span>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </>,
      ),
  },
  {
    slug: "sticky-hover",
    title: "Hover that sticks on phones (anti-pattern)",
    hint: "This one only shows on a touch screen: on a computer both buttons behave the same. Open the page on your phone, tap each button and lift your finger. The left one stays coloured until you tap somewhere else; the right one doesn't.",
    render: () =>
      stage(
        <>
          <style>{`.lab-sticky{transition:background-color 200ms,color 200ms}.lab-sticky:hover{background:var(--primary);color:var(--primary-foreground)}`}</style>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="grid content-start gap-4 rounded-2xl border p-6">
              <p className="text-sm font-medium text-destructive">Wrong: a plain :hover</p>
              <a
                href="#a"
                data-probe
                className="lab-sticky w-fit rounded-full border px-6 py-3 font-medium"
              >
                Tap me
              </a>
              <p className="text-sm text-muted-foreground">
                Phones fake a hover on tap and keep it until the next tap, so the button looks
                pressed or selected after you've let go.
              </p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">{`.button:hover { background: var(--primary); }`}</pre>
            </div>
            <div className="grid content-start gap-4 rounded-2xl border p-6">
              <p className="text-sm font-medium text-primary">Right: only where hover is real</p>
              <a
                href="#b"
                className="w-fit rounded-full border px-6 py-3 font-medium transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Tap me
              </a>
              <p className="text-sm text-muted-foreground">
                The hover style sits inside a check for a device that can hover. Tailwind's hover:
                does this for you; in plain CSS, write it yourself.
              </p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">{`@media (hover: hover) {
  .button:hover { background: var(--primary); }
}`}</pre>
            </div>
          </div>
        </>,
      ),
  },
];
