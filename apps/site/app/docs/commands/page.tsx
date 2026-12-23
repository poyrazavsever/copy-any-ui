import { Code, Doc, H2, Table } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/commands");

export default function Page() {
  return (
    <Doc
      href="/docs/commands"
      toc={[
        { id: "commands", label: "Commands" },
        { id: "options", label: "Options" },
        { id: "examples", label: "Examples" },
      ]}
    >
      <H2 id="commands">Commands</H2>
      <Table
        head={["Command", "What it does"]}
        rows={[
          ["drapeui apply <design>", "Apply a gallery design, a DESIGN.md file or an https URL"],
          ["drapeui undo", "Put the stylesheet back the way it was before the last apply"],
          ["drapeui undo --list", "Show what drapeui has changed"],
          ["drapeui lint <design>", "Check a DESIGN.md and list its problems"],
        ]}
      />

      <H2 id="options">Options</H2>
      <Table
        head={["Option", "What it does"]}
        rows={[
          ["--dry-run", "Show what apply would change, without writing anything"],
          ["--explain", "Say where every value came from and what was adjusted"],
          [
            "--fonts <loader>",
            "auto (the default: fontsource when there's a package.json, otherwise google), fontsource, google or none",
          ],
          ["--no-install", "Print the font install command instead of running it"],
          ["--cwd <dir>", "Project folder (default: the current folder)"],
          ["-h, --help", "Show the help"],
          ["-v, --version", "Show the version"],
        ]}
      />

      <H2 id="examples">Examples</H2>
      <Code title="Terminal">{`npx drapeui apply harbor
npx drapeui apply ./DESIGN.md --dry-run
npx drapeui apply https://example.com/DESIGN.md --fonts google
npx drapeui lint ./DESIGN.md`}</Code>
    </Doc>
  );
}
