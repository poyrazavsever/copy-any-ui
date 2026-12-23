import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { Callout, Doc, H2 } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/introduction");

export default function Page() {
  return (
    <Doc
      href="/docs/introduction"
      toc={[
        { id: "what", label: "What it does" },
        { id: "leaves", label: "What it leaves alone" },
        { id: "quick", label: "In one minute" },
      ]}
    >
      <p>
        <strong>drapeui</strong> applies a <code>DESIGN.md</code> to a shadcn/ui app. A DESIGN.md is
        a design system in one file: its colours, type, corners, depth and the way it moves. drapeui
        reads it and writes the theme your components already know how to use.
      </p>

      <H2 id="what">What it does</H2>
      <ul>
        <li>
          Sets every shadcn/ui colour variable for <strong>light and dark mode</strong>, deriving
          the ones the design doesn't name from its own palette.
        </li>
        <li>
          Checks <strong>contrast</strong>: text pairs reach WCAG AA (4.5:1), focus rings and charts
          3:1. When a pair falls short, only its lightness moves, and you're told.
        </li>
        <li>
          Gives the app the design's <strong>motion</strong>: calm, lively or springy, with real
          springs written as CSS <code>linear()</code>.
        </li>
        <li>
          Installs the design's <strong>fonts</strong>, or a close open stand-in for proprietary
          ones.
        </li>
        <li>
          Brings <strong>component sizes and depth</strong> to buttons, inputs, cards and badges
          through <code>data-slot</code> rules.
        </li>
      </ul>

      <H2 id="leaves">What it leaves alone</H2>
      <p>
        Your component files. drapeui writes one clearly marked block into the stylesheet named in
        your <code>components.json</code>, and nothing else in that file changes. Run it again and
        only the block is replaced.
      </p>

      <H2 id="quick">In one minute</H2>
      <CopyCommand command="npx drapeui apply harbor --dry-run" />
      <CopyCommand command="npx drapeui apply harbor" />
      <Callout>
        Not sure which design? Every one is live on the{" "}
        <Link href="/designs" className="underline underline-offset-2">
          designs page
        </Link>
        , on the same app, in light and dark.
      </Callout>
    </Doc>
  );
}
