import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { Doc, H2, Table } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";
import facts from "@/lib/facts.generated.json";

export const metadata = docMetadata("/docs/agents");

export default function Page() {
  return (
    <Doc
      href="/docs/agents"
      toc={[
        { id: "install", label: "Install" },
        { id: "skills", label: "The four skills" },
        { id: "ask", label: "What to ask" },
      ]}
    >
      <p>
        The drapeui Agent Skills teach your coding agent when to reach for drapeui, to start with a
        dry run, how to read the report, and how to write a DESIGN.md from a description.
      </p>

      <H2 id="install">Install</H2>
      <p>
        <strong>Claude Code</strong>
      </p>
      <CopyCommand command="/plugin install drapeui --marketplace poyrazavsever/drapeui" />
      <p>
        <strong>Codex, Cursor, Gemini CLI, GitHub Copilot</strong> and anything else that reads{" "}
        <a href="https://agentskills.io">Agent Skills</a>
      </p>
      <CopyCommand command="npx skills add poyrazavsever/drapeui" />

      <H2 id="skills">The four skills</H2>
      <Table
        head={["Skill", "What it teaches"]}
        rows={[
          [
            "drapeui",
            "Restyle a shadcn/ui app from a DESIGN.md: dry-run, apply, read the report, write a DESIGN.md",
          ],
          ["drapeui-motion", `${facts.recipes} motion recipes, in the design's own pace`],
          [
            "drapeui-brand",
            "Settle the brand with you first, step by step: references, colour, typography, wordmark, pictures",
          ],
          [
            "drapeui-direct",
            "An art director's judgement for “make it premium” or “make it feel like Stripe”",
          ],
        ]}
      />
      <p>
        Every motion recipe is live on the <Link href="/motion">motion page</Link>.
      </p>

      <H2 id="ask">What to ask</H2>
      <ul>
        <li>“Make this app look like Citrus.”</li>
        <li>“Give it a calm, editorial feel.”</li>
        <li>“Write a DESIGN.md from our brand colours and apply it.”</li>
        <li>“Add a hold-to-delete button to the danger zone.”</li>
        <li>“Make the hero headline rise in, line by line.”</li>
      </ul>
    </Doc>
  );
}
