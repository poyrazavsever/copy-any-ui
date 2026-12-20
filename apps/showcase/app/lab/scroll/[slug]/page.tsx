import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { MotionSwitcher } from "../../motion-switcher";
import { PATTERNS } from "../patterns";

export function generateStaticParams() {
  return PATTERNS.map((p) => ({ slug: p.slug }));
}

/** One scroll pattern on its own page, so the lab's measurements don't mix. */
export default function LabPattern({ params }: PageProps<"/lab/scroll/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <LabPatternContent params={params} />
    </Suspense>
  );
}

async function LabPatternContent({ params }: Pick<PageProps<"/lab/scroll/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = PATTERNS.find((p) => p.slug === slug);
  if (!pattern) notFound();
  const switcher = <MotionSwitcher />;
  if (pattern.bare)
    return (
      <div data-lab={slug}>
        {pattern.render()}
        {switcher}
      </div>
    );
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 break-words">
        <p className="text-sm font-medium text-primary">scroll lab</p>
        <h1 className="mt-2 font-heading text-5xl font-bold">{pattern.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{pattern.hint}</p>
        <p className="mt-6 text-sm text-muted-foreground">Scroll down ↓</p>
      </header>
      <main data-lab-target>{pattern.render()}</main>
      <footer className="h-[150vh]" />
      {switcher}
    </div>
  );
}
