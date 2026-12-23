import { CopyCommand } from "@/components/copy-command";
import { Code, Doc, H2 } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/preview-and-undo");

export default function Page() {
  return (
    <Doc
      href="/docs/preview-and-undo"
      toc={[
        { id: "dry-run", label: "Look first" },
        { id: "explain", label: "Ask why" },
        { id: "undo", label: "Undo" },
      ]}
    >
      <H2 id="dry-run">Look first</H2>
      <p>
        <code>--dry-run</code> prints a coloured diff and the same report a real apply gives,
        including the colours it adjusted for contrast. Nothing is written.
      </p>
      <CopyCommand command="npx drapeui apply harbor --dry-run" />

      <H2 id="explain">Ask why</H2>
      <p>
        <code>--explain</code> says where every value came from: named in the design, derived from
        its palette, or moved for contrast. Here it is for Harbor:
      </p>
      <Code title="npx drapeui apply harbor --dry-run --explain">{`Would drape Harbor over app/globals.css
  Colours  light and dark · radius 0.875rem · 3 adjusted for contrast
           light: chart-2 · dark: chart-3, chart-4
  Motion   calm (the design describes itself as "calm", "quiet")
  Fonts    Nunito Sans · self-hosted

How Harbor became your theme

Colours   22 from tokens · 9 derived · 0 defaults · 3 adjusted for contrast
          --background                  from colors.canvas
          --foreground                  from colors.ink
          --popover                     derived from card
          --primary                     from colors.primary
          --ring                        derived from primary`}</Code>

      <H2 id="undo">Undo</H2>
      <p>
        Every apply first backs the stylesheet up in <code>.drapeui/</code>. <code>undo</code> puts
        it back the way it was before the last apply, and <code>--list</code> shows what drapeui has
        changed.
      </p>
      <CopyCommand command="npx drapeui undo" />
      <CopyCommand command="npx drapeui undo --list" />
    </Doc>
  );
}
