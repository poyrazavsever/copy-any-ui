import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { MotionSwitcher } from "../../motion-switcher";
import { CARDS } from "../patterns";

export function generateStaticParams() {
  return CARDS.map((p) => ({ slug: p.slug }));
}

/** One card pattern on its own page. */
export default function CardLab({ params }: PageProps<"/lab/card/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <CardLabContent params={params} />
    </Suspense>
  );
}

async function CardLabContent({ params }: Pick<PageProps<"/lab/card/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = CARDS.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <header className="mx-auto max-w-4xl px-6 pt-16">
        <p className="text-sm font-medium text-primary">card lab</p>
        <h1 className="mt-2 font-heading text-4xl font-bold">{pattern.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{pattern.hint}</p>
      </header>
      <main>{pattern.render()}</main>
      <MotionSwitcher />
    </div>
  );
}
