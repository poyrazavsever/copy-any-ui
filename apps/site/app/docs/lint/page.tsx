import type { Metadata } from "next";
import { CopyCommand } from "@/components/copy-command";
import { Code, Doc, H2 } from "@/components/docs/doc";

export const metadata: Metadata = { title: "Check a DESIGN.md" };

export default function Page() {
  return (
    <Doc
      href="/docs/lint"
      toc={[
        { id: "lint", label: "Lint a file" },
        { id: "ci", label: "In CI" },
        { id: "format", label: "The format" },
      ]}
    >
      <H2 id="lint">Lint a file</H2>
      <p>
        <code>lint</code> lists errors, warnings and contrast problems, and exits with 1 when the
        file can't be applied.
      </p>
      <CopyCommand command="npx drapeui lint ./DESIGN.md" />

      <H2 id="ci">In CI</H2>
      <p>Teams that keep their own DESIGN.md can check it on every pull request:</p>
      <Code title=".github/workflows/design.yml">{`- uses: actions/setup-node@v4
  with:
    node-version: 22
- run: npx drapeui lint ./DESIGN.md`}</Code>

      <H2 id="format">The format</H2>
      <p>
        drapeui reads the{" "}
        <a href="https://github.com/google-labs-code/design.md">DESIGN.md format</a> from Google
        Labs and validates files with its reference linter, so any spec-compliant file works.
      </p>
    </Doc>
  );
}
