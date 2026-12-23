import Link from "next/link";
import { Code, Doc, H2, Table } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/blocks");

export default function Page() {
  return (
    <Doc
      href="/docs/blocks"
      toc={[
        { id: "add", label: "Add a block" },
        { id: "what-you-get", label: "What you get" },
        { id: "make-it-yours", label: "Make it yours" },
        { id: "shadcn", label: "With the shadcn CLI" },
        { id: "pictures", label: "Pictures and licences" },
      ]}
    >
      <H2 id="add">Add a block</H2>
      <p>
        Landing pages, hero sections and sections are on the{" "}
        <Link href="/designs">designs page</Link>. Open one, press the command at the bottom right
        to copy it, and run it in your project:
      </p>
      <Code title="Terminal">{`npx drapeui add law
npx drapeui add globe faq footer
npx drapeui add --list`}</Code>
      <p>Then use it like any component of yours:</p>
      <Code title="app/page.tsx">{`import LawPage from "@/components/blocks/law";

export default function Home() {
  return <LawPage />;
}`}</Code>

      <H2 id="what-you-get">What you get</H2>
      <Table
        head={["Where", "What"]}
        rows={[
          ["components/blocks/<name>/", "The code: React components and one CSS module"],
          ["public/blocks/<name>/", "Its pictures, when it has any"],
          ["package.json", "lucide-react, when the block uses its icons"],
        ]}
      />
      <p>
        The code is yours to change; nothing keeps it tied to drapeui. A block that is already there
        is left alone unless you add <code>--force</code>. Blocks load their fonts with{" "}
        <code>next/font</code>, so they need Next.js. They are tested on version 16; an older one
        may not know every font.
      </p>

      <H2 id="make-it-yours">Make it yours</H2>
      <p>
        Each block keeps its colours and fonts as CSS variables at the top of its CSS module, so a
        new look starts there. Names, texts and pictures are made up: swap them for your own before
        you publish.
      </p>

      <H2 id="shadcn">With the shadcn CLI</H2>
      <p>
        The blocks are a shadcn registry too. This copies the code; the pictures keep loading from
        drapeui.com, so use <code>drapeui add</code> when you want them in your project.
      </p>
      <Code title="Terminal">npx shadcn@latest add https://drapeui.com/r/law.json</Code>

      <H2 id="pictures">Pictures and licences</H2>
      <p>
        The code is MIT licensed. Pictures have licences of their own, all free for commercial use:
        see <Link href="/docs/image-credits">where each one comes from</Link>.
      </p>
    </Doc>
  );
}
