import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { patternMetadata } from "../../meta";
import { PatternLd } from "../../pattern-ld";
import { STYLES } from "../patterns";

export const generateMetadata = patternMetadata("styles");

export function generateStaticParams() {
  return STYLES.map((p) => ({ slug: p.slug }));
}

/** One motion style pattern on its own page. */
export default function StylesLab({ params }: PageProps<"/motion/styles/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <StylesLabContent params={params} />
    </Suspense>
  );
}

async function StylesLabContent({ params }: Pick<PageProps<"/motion/styles/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = STYLES.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <PatternLd topic="styles" slug={slug} />
      <header className="mx-auto max-w-4xl px-6 pt-16">
        <p className="text-sm font-medium text-primary">motion styles lab</p>
        <h1 className="mt-2 font-heading text-4xl font-bold">{pattern.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{pattern.hint}</p>
      </header>
      <main>{pattern.render()}</main>
    </div>
  );
}
