import { CopyCommand } from "@/components/copy-command";
import { Code, Doc, H2, Table } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/library");

export default function Page() {
  return (
    <Doc
      href="/docs/library"
      toc={[
        { id: "install", label: "Install" },
        { id: "example", label: "Example" },
        { id: "api", label: "What's in it" },
      ]}
    >
      <p>
        Everything the CLI does is available from{" "}
        <a href="https://www.npmjs.com/package/@drapeui/core">@drapeui/core</a>, for your own tool,
        build step or agent.
      </p>

      <H2 id="install">Install</H2>
      <CopyCommand command="npm install @drapeui/core" />

      <H2 id="example">Example</H2>
      <Code title="theme.ts">{`import { loadDesign, mapToShadcn, renderShadcnCss, resolveDesign } from "@drapeui/core";

const { content } = await loadDesign("harbor");
const design = resolveDesign(content);
const css = renderShadcnCss(mapToShadcn(design.system));`}</Code>

      <H2 id="api">What's in it</H2>
      <Table
        head={["Function", "What it does"]}
        rows={[
          ["loadDesign(source)", "Reads a gallery name, a file or a URL"],
          ["resolveDesign(content)", "Parses, repairs and validates a DESIGN.md"],
          ["mapToShadcn(system)", "Light and dark colour variables, with contrast checked"],
          ["mapMotion(design)", "The motion preset and its tokens"],
          ["mapFonts(design)", "Sans, heading and mono families, with open stand-ins"],
          ["mapTypeScale(design)", "The type scale"],
          ["mapComponents(design)", "Sizes, corners and depth per component"],
          ["render…Css(…)", "Each mapping as CSS, ready to write"],
        ]}
      />
    </Doc>
  );
}
