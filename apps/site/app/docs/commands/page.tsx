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
          ["drapeui add <block>", "Copy a landing page, hero or section into your project"],
          ["drapeui add --list", "Show every block"],
          ["drapeui undo", "Put the stylesheet back the way it was before the last apply"],
          ["drapeui undo --list", "Show what drapeui has changed"],
          ["drapeui lint <design>", "Check a DESIGN.md and list its problems"],
        ]}
      />

      <H2 id="options">Options</H2>
      <Table
        head={["Option", "What it does"]}
        rows={[
          [
            "--for <kit>",
            "The UI kit: shadcn, tailwind, daisyui, heroui, nuxt-ui, radix-themes, mantine, mui, chakra, bootstrap or css (default: found from your project)",
          ],
          ["--css <file>", "The stylesheet to write to (default: found from your project)"],
          [
            "--dark <how>",
            "media: dark mode follows the system setting. class: it waits for your app's own switch",
          ],
          ["--dry-run", "Show what would change, without writing anything"],
          ["--explain", "Say where every value came from and what was adjusted"],
          [
            "--fonts <loader>",
            "auto (the default: fontsource when there's a package.json, otherwise google), fontsource, google or none",
          ],
          ["--no-install", "Print the install command instead of running it"],
          ["--force", "Let add replace a block that is already there"],
          ["--cwd <dir>", "Project folder (default: the current folder)"],
          ["-h, --help", "Show the help"],
          ["-v, --version", "Show the version"],
        ]}
      />

      <H2 id="examples">Examples</H2>
      <Code title="Terminal">{`npx drapeui apply harbor
npx drapeui apply harbor --for daisyui
npx drapeui apply ./DESIGN.md --dry-run
npx drapeui apply https://example.com/DESIGN.md --fonts google
npx drapeui lint ./DESIGN.md
npx drapeui add law`}</Code>
    </Doc>
  );
}
