import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { patternMetadata } from "../../meta";
import { MotionSwitcher } from "../../motion-switcher";
import { PatternLd } from "../../pattern-ld";
import { TRANSITIONS } from "../patterns";

export const generateMetadata = patternMetadata("transition");

export function generateStaticParams() {
  return TRANSITIONS.map((p) => ({ slug: p.slug }));
}

/** One page transition pattern on its own page. */
export default function TransitionLab({ params }: PageProps<"/motion/transition/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <TransitionLabContent params={params} />
    </Suspense>
  );
}

async function TransitionLabContent({
  params,
}: Pick<PageProps<"/motion/transition/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = TRANSITIONS.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <PatternLd topic="transition" slug={slug} />
      <header className="mx-auto max-w-4xl px-6 pt-16">
        <p className="text-sm font-medium text-primary">page transition lab</p>
        <h1 className="mt-2 font-heading text-4xl font-bold">{pattern.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{pattern.hint}</p>
      </header>
      <main>{pattern.render()}</main>
      <MotionSwitcher />
    </div>
  );
}
