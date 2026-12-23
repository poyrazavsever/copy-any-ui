import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { Callout, Doc, H2 } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/installation");

export default function Page() {
  return (
    <Doc
      href="/docs/installation"
      toc={[
        { id: "requirements", label: "Requirements" },
        { id: "run", label: "Run it with npx" },
        { id: "install", label: "Or install it" },
      ]}
    >
      <H2 id="requirements">Requirements</H2>
      <ul>
        <li>
          A project with a stylesheet. drapeui works with{" "}
          <Link href="/docs/ui-kits">eleven UI kits</Link>, and with plain CSS if you use none.
        </li>
        <li>
          <strong>Tailwind CSS v4</strong>, if the project uses Tailwind.
        </li>
        <li>
          <strong>Node.js 22</strong> or newer.
        </li>
      </ul>

      <H2 id="run">Run it with npx</H2>
      <p>Nothing to install. Run it in your project's folder:</p>
      <CopyCommand command="npx drapeui apply harbor" />

      <H2 id="install">Or install it</H2>
      <p>To pin the version, add it to the project as a dev dependency:</p>
      <CopyCommand command="npm install --save-dev drapeui" />
      <Callout>
        The first apply offers to add <code>.drapeui/</code> to your <code>.gitignore</code>: that's
        where it keeps the backups <code>undo</code> uses.
      </Callout>
    </Doc>
  );
}
