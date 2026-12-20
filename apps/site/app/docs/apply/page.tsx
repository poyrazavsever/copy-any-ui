import type { Metadata } from "next";
import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { Doc, H2, Table } from "@/components/docs/doc";

export const metadata: Metadata = { title: "Apply a design" };

export default function Page() {
  return (
    <Doc
      href="/docs/apply"
      toc={[
        { id: "sources", label: "Where designs come from" },
        { id: "writes", label: "What gets written" },
        { id: "again", label: "Run it again" },
      ]}
    >
      <H2 id="sources">Where designs come from</H2>
      <Table
        head={["You write", "drapeui reads"]}
        rows={[
          ["harbor", "A design from the gallery"],
          ["./DESIGN.md", "A file in your project"],
          ["https://…/DESIGN.md", "Any public link"],
          ["awesome/linear.app", "130+ designs from awesome-design-md"],
        ]}
      />
      <CopyCommand command="npx drapeui apply ./DESIGN.md" />
      <p>
        Gallery names are on the <Link href="/designs">designs page</Link>. The{" "}
        <code>awesome/</code> prefix reads{" "}
        <a href="https://github.com/VoltAgent/awesome-design-md">awesome-design-md</a>, designs
        inspired by brands like Linear, Stripe, Vercel and Notion. drapeui quietly fixes harmless
        slips on the way, such as <code>letterSpacing: 0</code> without a unit, and says what it
        fixed.
      </p>

      <H2 id="writes">What gets written</H2>
      <p>
        One block, between drapeui's markers, in the stylesheet your <code>components.json</code>{" "}
        names: the colour variables for <code>:root</code> and <code>.dark</code>, the radius, the
        motion tokens and utilities, the type scale, the component rules and the font imports. The
        fonts are installed with your package manager unless you pass <code>--no-install</code>.
      </p>

      <H2 id="again">Run it again</H2>
      <p>
        Whenever the DESIGN.md changes, or to try another design. The marked block is replaced, and
        nothing else in the file is touched.
      </p>
    </Doc>
  );
}
