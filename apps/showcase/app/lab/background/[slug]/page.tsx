import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { MotionSwitcher } from "../../motion-switcher";
import { BACKGROUNDS } from "../patterns";

export function generateStaticParams() {
  return BACKGROUNDS.map((p) => ({ slug: p.slug }));
}

/** One background pattern on its own page. */
export default function BackgroundLab({ params }: PageProps<"/lab/background/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <BackgroundLabContent params={params} />
    </Suspense>
  );
}

async function BackgroundLabContent({
  params,
}: Pick<PageProps<"/lab/background/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = BACKGROUNDS.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <header className="mx-auto max-w-4xl px-6 pt-16">
        <p className="text-sm font-medium text-primary">background lab</p>
        <h1 className="mt-2 font-heading text-4xl font-bold">{pattern.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{pattern.hint}</p>
      </header>
      <main>{pattern.render()}</main>
      <MotionSwitcher />
    </div>
  );
}
