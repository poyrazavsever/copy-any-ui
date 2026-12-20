import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CopyCommand } from "@/components/copy-command";
import { REPO } from "@/lib/designs";

export const metadata: Metadata = {
  title: "Get started",
  description:
    "Apply a DESIGN.md to your shadcn/ui app: requirements, commands, where designs come from, how tokens map to variables, and how to set up your coding agent.",
};

const toc = [
  { id: "requirements", label: "Requirements" },
  { id: "apply", label: "Apply a design" },
  { id: "check", label: "Look first, undo" },
  { id: "commands", label: "Commands" },
  { id: "mapping", label: "How tokens map" },
  { id: "lint", label: "Check a DESIGN.md" },
  { id: "agents", label: "With your agent" },
  { id: "library", label: "Use the library" },
];

const commands = [
  ["drapeui apply <design>", "Apply a gallery design, a file or a URL"],
  ["--dry-run", "Show the change without writing it"],
  ["--explain", "Say where every value came from and what was adjusted"],
  ["--fonts <loader>", "fontsource (the default), google or none"],
  ["--no-install", "Print the font install command instead of running it"],
  ["drapeui undo", "Restore the stylesheet from before the last apply"],
  ["drapeui undo --list", "Show what drapeui has changed"],
  ["drapeui lint <design>", "Check a DESIGN.md and list its problems"],
];

const mapping = [
  ["canvas, background", "--background"],
  ["ink, foreground, text", "--foreground, --card-foreground, …"],
  ["primary, on-primary", "--primary, --primary-foreground"],
  ["surface-soft, canvas-soft", "--secondary, --muted, --accent"],
  ["ink-muted, muted", "--muted-foreground"],
  ["hairline, border", "--border, --input"],
  ["error, danger", "--destructive"],
  ["rounded.md, button-primary.rounded", "--radius"],
  ["motion.*", "transition defaults, --dui-*, drape-* utilities"],
  ["typography.*.fontFamily", "--font-sans, --font-heading, --font-mono"],
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t pt-10 first:border-t-0 first:pt-0">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 text-muted-foreground [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-foreground [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  );
}

function Table({ head, rows }: { head: [string, string]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2.5 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b]) => (
            <tr key={a} className="border-t">
              <td className="px-4 py-2.5 font-mono text-[0.85em] whitespace-nowrap text-foreground">
                {a}
              </td>
              <td className="px-4 py-2.5">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const libraryExample = `import { loadDesign, mapToShadcn, renderShadcnCss, resolveDesign } from "@drapeui/core";

const { content } = await loadDesign("harbor");
const design = resolveDesign(content);
const css = renderShadcnCss(mapToShadcn(design.system));`;

export default function DocsPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 grid-cols-1 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="On this page" className="sticky top-24 grid gap-1 text-sm">
          <p className="mb-2 font-medium">On this page</p>
          {toc.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className="py-1 text-muted-foreground hover:text-foreground"
            >
              {t.label}
            </a>
          ))}
        </nav>
      </aside>

      <article className="grid min-w-0 max-w-3xl grid-cols-1 gap-10">
        <header>
          <h1 className="text-4xl font-semibold tracking-tight">Get started</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            drapeui applies a <code className="font-mono text-foreground">DESIGN.md</code> to a
            shadcn/ui app. It writes the theme into one clearly marked block of your stylesheet, and
            installs the fonts it needs. Your components stay as they are.
          </p>
        </header>

        <Section id="requirements" title="Requirements">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              A <strong>shadcn/ui</strong> project with a <code>components.json</code>.
            </li>
            <li>
              <strong>Tailwind CSS v4</strong>.
            </li>
            <li>
              <strong>Node.js 22</strong> or newer.
            </li>
          </ul>
        </Section>

        <Section id="apply" title="Apply a design">
          <p>Run it in your project's folder. Point it at a gallery design, a file or a link:</p>
          <div className="grid grid-cols-1 gap-2">
            <CopyCommand command="npx drapeui apply harbor" />
            <CopyCommand command="npx drapeui apply ./DESIGN.md" />
            <CopyCommand command="npx drapeui apply https://example.com/brand/DESIGN.md" />
            <CopyCommand command="npx drapeui apply awesome/stripe" />
          </div>
          <p>
            Gallery names are listed on the{" "}
            <Link href="/designs" className="text-foreground underline underline-offset-4">
              designs page
            </Link>
            . The <code>awesome/</code> prefix reads{" "}
            <a
              href="https://github.com/VoltAgent/awesome-design-md"
              className="text-foreground underline underline-offset-4"
            >
              awesome-design-md
            </a>
            : 130+ designs inspired by brands like Linear, Stripe, Vercel and Notion. drapeui
            quietly fixes harmless slips, such as <code>letterSpacing: 0</code> without a unit, and
            says what it fixed.
          </p>
          <p>
            Run it again whenever the DESIGN.md changes: the marked block is replaced, and nothing
            else in the file is touched.
          </p>
        </Section>

        <Section id="check" title="Look first, undo any time">
          <p>
            <code>--dry-run</code> prints a coloured diff and the same report a real apply gives,
            including the colours it adjusted for contrast. Nothing is written.
          </p>
          <CopyCommand command="npx drapeui apply harbor --dry-run" />
          <p>
            Every apply first backs the stylesheet up in <code>.drapeui/</code>. <code>undo</code>{" "}
            puts it back; the first apply offers to add <code>.drapeui/</code> to your{" "}
            <code>.gitignore</code>.
          </p>
          <CopyCommand command="npx drapeui undo" />
        </Section>

        <Section id="commands" title="Commands">
          <Table head={["Command", "What it does"]} rows={commands} />
        </Section>

        <Section id="mapping" title="How tokens map">
          <p>
            Colours are set for light and dark mode. When the design names a colour for a role,
            drapeui uses it; when it doesn't, it derives one from the design's own palette. Text
            pairs meet WCAG AA (4.5:1), focus rings and charts 3:1: when a pair falls short, only
            its lightness moves.
          </p>
          <Table head={["In your DESIGN.md", "In your app"]} rows={mapping} />
          <p>
            <strong>Motion.</strong> drapeui uses the design's motion tokens when it has them, and
            otherwise picks a calm, lively or springy feel from how the design describes itself.
            Tailwind's default transition timing is retuned, and three utilities,{" "}
            <code>drape-hover</code>, <code>drape-press</code> and <code>drape-enter</code>, add
            more where you want it. Reduced-motion settings are respected.
          </p>
          <p>
            <strong>Fonts.</strong> Open fonts are used as they are; proprietary ones get a close
            open stand-in, such as Söhne → Inter or Canela → Fraunces, chosen from 2,300 fonts on
            Fontsource. They're self-hosted through npm by default, or loaded from Google Fonts with{" "}
            <code>--fonts google</code>.
          </p>
        </Section>

        <Section id="lint" title="Check a DESIGN.md">
          <p>
            <code>lint</code> lists errors, warnings and contrast problems, and exits with 1 when
            the file can't be applied, so it works well in CI for teams that keep their own
            DESIGN.md.
          </p>
          <CopyCommand command="npx drapeui lint ./DESIGN.md" />
          <p>
            drapeui reads the{" "}
            <a
              href="https://github.com/google-labs-code/design.md"
              className="text-foreground underline underline-offset-4"
            >
              DESIGN.md format
            </a>{" "}
            from Google Labs and validates files with its reference linter, so any spec-compliant
            file works.
          </p>
        </Section>

        <Section id="agents" title="With your coding agent">
          <p>
            The drapeui Agent Skills teach your agent when to reach for drapeui, to start with a dry
            run, how to read the report, and how to write a DESIGN.md from a description. Two more
            come with them: <strong>drapeui-motion</strong>, a cookbook of 105 tested effects, and{" "}
            <strong>drapeui-direct</strong>, an art director's judgement for “make this premium” or
            “make it feel like Stripe”.
          </p>
          <p>
            <strong>Claude Code</strong>
          </p>
          <CopyCommand command="/plugin install drapeui --marketplace poyrazavsever/drapeui" />
          <p>
            <strong>Codex, Cursor, Gemini CLI, GitHub Copilot</strong> and anything that reads{" "}
            <a
              href="https://agentskills.io"
              className="text-foreground underline underline-offset-4"
            >
              Agent Skills
            </a>
          </p>
          <CopyCommand command="npx skills add poyrazavsever/drapeui" />
        </Section>

        <Section id="library" title="Use the library">
          <p>
            Everything the CLI does is available from{" "}
            <a
              href="https://www.npmjs.com/package/@drapeui/core"
              className="text-foreground underline underline-offset-4"
            >
              @drapeui/core
            </a>
            , for your own tool, build step or agent.
          </p>
          <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 font-mono text-sm text-foreground">
            <code>{libraryExample}</code>
          </pre>
          <p>
            Questions, ideas or a design to share? Open a{" "}
            <a
              href={`${REPO}/discussions`}
              className="text-foreground underline underline-offset-4"
            >
              discussion
            </a>{" "}
            or an{" "}
            <a href={`${REPO}/issues`} className="text-foreground underline underline-offset-4">
              issue
            </a>
            .
          </p>
        </Section>
      </article>
    </div>
  );
}
