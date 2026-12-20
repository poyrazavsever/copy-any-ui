import type { Metadata } from "next";
import { CopyCommand } from "@/components/copy-command";
import { DesignCard } from "@/components/design-card";
import { designs, REPO } from "@/lib/designs";

export const metadata: Metadata = {
  title: "Designs",
  description:
    "Ready-to-use DESIGN.md files for shadcn/ui. Every one has motion, passes contrast checks and is MIT licensed. Apply any of them in one command.",
};

export default function DesignsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">Designs</h1>
        <p className="mt-4 text-muted-foreground">
          {designs.length} designs, ready to use. Every one has motion tokens, passes the contrast
          checks and is MIT licensed. Each card shows real shadcn/ui components wearing it, in light
          and dark mode.
        </p>
        <CopyCommand command="npx drapeui apply <name>" className="mt-6 max-w-md" />
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {designs.map((d) => (
          <DesignCard key={d.name} design={d} />
        ))}
      </div>
      <p className="mt-12 text-sm text-muted-foreground">
        Want 130 more? Apply any design from{" "}
        <a
          href="https://github.com/VoltAgent/awesome-design-md"
          className="text-foreground underline underline-offset-4"
        >
          awesome-design-md
        </a>{" "}
        with <code className="font-mono">npx drapeui apply awesome/&lt;folder&gt;</code>. Got a look
        you love?{" "}
        <a
          href={`${REPO}/blob/main/designs/README.md`}
          className="text-foreground underline underline-offset-4"
        >
          Add it to the gallery
        </a>
        .
      </p>
    </div>
  );
}
