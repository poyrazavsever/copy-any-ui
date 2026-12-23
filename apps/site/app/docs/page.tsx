import {
  Blend,
  Box,
  Braces,
  Contrast,
  FileCode2,
  Layers,
  type LucideIcon,
  MousePointer2,
  Palette,
  Sparkles,
  SquareTerminal,
  Type,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CopyCommand } from "@/components/copy-command";
import { Cube, Gauge, Globe, IconGrid, Spring, Terminal } from "@/components/docs/line-art";
import { JsonLd } from "@/components/json-ld";
import { EnterLines } from "@/components/motion/enter-lines";
import { designs } from "@/lib/designs";
import facts from "@/lib/facts.generated.json";
import { blocks, breadcrumbLd, pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Docs",
  description:
    "Apply a DESIGN.md to your app: install, apply, preview and undo, every command, how tokens map, and how to set up your coding agent.",
  path: "/docs",
  image: "docs",
  imageAlt: "drapeui docs",
});

// The faint icons behind the title, placed by hand on a loose grid.
const pattern: Array<{ icon: LucideIcon; x: number; y: number }> = [
  { icon: Palette, x: 5, y: 22 },
  { icon: Layers, x: 16, y: 10 },
  { icon: FileCode2, x: 28, y: 20 },
  { icon: Contrast, x: 40, y: 8 },
  { icon: Box, x: 52, y: 18 },
  { icon: SquareTerminal, x: 64, y: 8 },
  { icon: Type, x: 76, y: 20 },
  { icon: Sparkles, x: 88, y: 9 },
  { icon: Braces, x: 96, y: 26 },
  { icon: Blend, x: 6, y: 62 },
  { icon: MousePointer2, x: 94, y: 66 },
  { icon: Wand2, x: 12, y: 96 },
];

function Card({
  href,
  title,
  text,
  art,
  className,
}: {
  href: string;
  title: string;
  text: string;
  art: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex min-h-64 flex-col overflow-hidden rounded-xl border bg-background p-5 transition-[border-color,box-shadow] hover:border-foreground/20 hover:shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
    >
      <p className="font-medium">{title}</p>
      <p className="mt-0.5 max-w-sm text-sm text-muted-foreground">{text}</p>
      <div className="mt-6 flex flex-1 items-end justify-center text-foreground/45 transition-colors group-hover:text-foreground/70">
        <div className="h-36 w-full max-w-xs">{art}</div>
      </div>
    </Link>
  );
}

export default function DocsHome() {
  return (
    <div>
      <JsonLd graph={[breadcrumbLd([["Docs", "/docs"]])]} />
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="absolute inset-0 text-foreground/[0.13] [mask-image:linear-gradient(to_bottom,#000_30%,transparent_95%)]"
        >
          {pattern.map(({ icon: Icon, x, y }) => (
            <span
              key={`${x}-${y}`}
              className="absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border border-current"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <Icon className="size-6" strokeWidth={1} />
            </span>
          ))}
        </div>
        <div className="relative mx-auto flex max-w-2xl flex-col items-center px-6 pt-32 pb-20 text-center">
          <EnterLines
            className="text-5xl font-semibold tracking-[-0.04em]"
            lines={[<>drapeui Docs</>]}
          />
          <p className="mt-5 text-muted-foreground">
            drapeui dresses your app in any DESIGN.md, whatever UI kit it uses: colours for light
            and dark mode, contrast, radius, motion and fonts. One command, one marked block, undo
            any time.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 rounded-full border bg-background/80 py-1 pr-1 pl-3 text-xs backdrop-blur">
            <span className="text-muted-foreground">Teach your agent drapeui:</span>
            <CopyCommand
              command="npx skills add poyrazavsever/drapeui"
              className="rounded-full border-0 bg-muted py-1 pl-3 text-xs shadow-none"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-6 py-12 sm:px-10 md:grid-cols-3">
        <Card
          href="/docs/introduction"
          title="Get started"
          text="New to drapeui? Apply your first design in a minute, look at the diff first, and undo if you change your mind."
          art={<Gauge />}
          className="md:col-span-2"
        />
        <Card
          href="/designs"
          title="Designs"
          text={`${blocks.length} website blocks and ${designs.length} themes, all live.`}
          art={<IconGrid />}
        />
        <Card
          href="/docs/mapping"
          title="What gets mapped"
          text="Tokens to variables, contrast, fonts and motion."
          art={<Spring />}
        />
        <Card
          href="/docs/agents"
          title="Agent Skills"
          text="Claude Code, Codex, Cursor and Copilot."
          art={<Globe />}
        />
        <Card
          href="/docs/commands"
          title="Commands"
          text="apply, undo and lint, with every option."
          art={<Terminal />}
        />
        <Card
          href="/docs/library"
          title="Library"
          text="Everything the CLI does, from @drapeui/core, for your own tools."
          art={<Cube />}
          className="md:col-span-2"
        />
        <Card
          href="/motion"
          title="Motion recipes"
          text={`${facts.recipes} recipes, each one live.`}
          art={<Spring />}
        />
      </section>
    </div>
  );
}
