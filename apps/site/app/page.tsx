import {
  ArrowRight,
  Bot,
  Contrast,
  FileText,
  Palette,
  RotateCcw,
  Sparkles,
  SquareDashedMousePointer,
  Type,
} from "lucide-react";
import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { DemoApp } from "@/components/demo-app";
import { DesignSwitcher } from "@/components/design-switcher";
import { GitHubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { designs, REPO } from "@/lib/designs";

const features = [
  {
    icon: Palette,
    title: "Colours, in both modes",
    body: "Every shadcn/ui colour variable is set for light and dark. Named roles are used as they are; the rest is derived from the design's own palette.",
  },
  {
    icon: Contrast,
    title: "Contrast you can count on",
    body: "Text pairs meet WCAG AA (4.5:1); focus rings and charts reach 3:1. When a pair falls short, only its lightness moves, and you're told what changed.",
  },
  {
    icon: Sparkles,
    title: "Motion with a character",
    body: "Hovers, presses and entrances move at the design's pace: calm, lively or springy, with real damped springs written as CSS linear().",
  },
  {
    icon: Type,
    title: "Fonts that fit",
    body: "Open fonts are used as they are. Proprietary ones get a close open stand-in from 2,300 fonts on Fontsource, self-hosted through npm.",
  },
  {
    icon: SquareDashedMousePointer,
    title: "Components, untouched",
    body: "Buttons, inputs, cards and badges take the design's heights, corners and depth through data-slot rules. Your component files never change.",
  },
  {
    icon: RotateCcw,
    title: "Look first, step back any time",
    body: "--dry-run shows the diff before anything is written. Every apply is backed up, and drapeui undo puts the stylesheet back.",
  },
];

const sources = [
  { command: "npx drapeui apply harbor", label: "A design from the gallery" },
  { command: "npx drapeui apply ./DESIGN.md", label: "Your own file" },
  { command: "npx drapeui apply https://example.com/DESIGN.md", label: "Any public link" },
  { command: "npx drapeui apply awesome/linear.app", label: "130+ designs from awesome-design-md" },
];

const steps = [
  {
    title: "Pick a design",
    body: "From the gallery, your own DESIGN.md, a link, or awesome-design-md.",
  },
  {
    title: "Run one command",
    body: "drapeui finds your stylesheet through components.json and writes one marked block.",
  },
  {
    title: "Ship it",
    body: "Your app wears the design in light and dark mode. Change the file and run it again.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[36rem] max-w-5xl rounded-full opacity-60 blur-3xl dark:opacity-30"
          style={{
            background:
              "radial-gradient(closest-side, color-mix(in oklch, var(--brand) 35%, transparent), transparent), radial-gradient(closest-side at 70% 60%, color-mix(in oklch, var(--brand-teal) 35%, transparent), transparent)",
          }}
        />
        <div className="mx-auto max-w-6xl px-5 pt-20 pb-14 text-center sm:pt-28">
          <a
            href={`${REPO}/releases`}
            className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
          >
            <span className="rounded-full bg-primary px-1.5 py-0.5 font-medium text-primary-foreground">
              New
            </span>
            drapeui is on npm. Try it in your app
            <ArrowRight className="size-3" />
          </a>
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Drape any design over your app.{" "}
            <span className="bg-gradient-to-r from-[var(--brand)] to-[var(--brand-teal)] bg-clip-text text-transparent">
              It just fits.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-pretty text-muted-foreground">
            drapeui reads a <code className="font-mono text-foreground">DESIGN.md</code> and dresses
            your shadcn/ui app in it: colours for light and dark mode, corner radius, motion and
            fonts. One command, and your app looks the part.
          </p>
          <div className="mx-auto mt-8 flex max-w-xl flex-col items-center gap-3 sm:flex-row">
            <CopyCommand command="npx drapeui apply harbor" className="w-full flex-1" />
            <Button
              size="lg"
              className="h-11 w-full px-5 sm:w-auto"
              nativeButton={false}
              render={<Link href="/designs" />}
            >
              Browse designs <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            For shadcn/ui on Tailwind CSS v4 · Node.js 22+ · MIT licensed
          </p>
        </div>
      </section>

      {/* Live demo */}
      <section id="try" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
        <DesignSwitcher
          designs={designs.map(({ name, title, description, swatches }) => ({
            name,
            title,
            description,
            swatches,
          }))}
        >
          <DemoApp />
        </DesignSwitcher>
      </section>

      {/* How it works */}
      <section className="border-y bg-muted/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              One file in. A whole look out.
            </h2>
            <ol className="mt-8 grid gap-6">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-background font-mono text-sm">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{s.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <figure className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <video
              src="/before-after.mp4"
              poster="/before-after.png"
              autoPlay
              muted
              loop
              playsInline
              className="aspect-video w-full object-cover"
              aria-label="A stock shadcn/ui app, then the same app after drapeui apply with Citrus, Dusk, Paper, Terminal, Sorbet and Nightshift"
            />
            <figcaption className="border-t px-4 py-3 text-sm text-muted-foreground">
              Same app, same components, one command each.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* What changes */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary">What changes</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything that makes a design feel like itself.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Not just a colour swap. drapeui maps the whole DESIGN.md onto the variables shadcn/ui
            already reads, so every component you have picks it up.
          </p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="bg-background p-6">
              <f.icon className="size-5 text-primary" />
              <h3 className="mt-4 font-medium">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-10 rounded-3xl border bg-card p-8 grid-cols-1 sm:p-12 lg:grid-cols-2 lg:items-center">
          <div>
            <FileText className="size-6 text-primary" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">Bring any DESIGN.md</h2>
            <p className="mt-4 text-muted-foreground">
              drapeui reads the{" "}
              <a
                href="https://github.com/google-labs-code/design.md"
                className="text-foreground underline underline-offset-4"
              >
                DESIGN.md format
              </a>{" "}
              from Google Labs and checks it with its reference linter, so any spec-compliant file
              works. It also reads awesome-design-md directly, and fixes harmless slips on the way.
            </p>
          </div>
          <ul className="grid min-w-0 grid-cols-1 gap-3">
            {sources.map((s) => (
              <li key={s.command} className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <CopyCommand command={s.command} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Agents */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <Bot className="size-6 text-primary" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
              Made for your coding agent
            </h2>
            <p className="mt-4 text-muted-foreground">
              Ask it to “make this app look like Citrus” or “give it a calm editorial feel”. The
              drapeui Agent Skills teach it to dry-run first, read the report, write a DESIGN.md
              from a description, add motion from 105 tested recipes, and art-direct a page.
            </p>
            <Link
              href="/docs#agents"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
            >
              Set up your agent <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-3">
            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <span className="text-xs text-muted-foreground">Claude Code</span>
              <CopyCommand command="/plugin install drapeui --marketplace poyrazavsever/drapeui" />
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <span className="text-xs text-muted-foreground">
                Codex, Cursor, Gemini CLI, Copilot and other Agent Skills readers
              </span>
              <CopyCommand command="npx skills add poyrazavsever/drapeui" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--brand-ink)] px-8 py-16 text-center text-white sm:px-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(60% 80% at 20% 0%, color-mix(in oklch, var(--brand) 70%, transparent), transparent), radial-gradient(50% 70% at 90% 100%, color-mix(in oklch, var(--brand-teal) 45%, transparent), transparent)",
            }}
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Your app, in the design you love. In one command.
            </h2>
            <div className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row">
              <CopyCommand
                command="npx drapeui apply harbor"
                className="flex-1 border-white/15 bg-white/10 text-white [&_button]:text-white/70 [&_span]:text-white/50"
              />
              <a
                href={REPO}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-medium text-[var(--brand-ink)] transition-colors hover:bg-white/90"
              >
                <GitHubIcon className="size-4" /> Star on GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
