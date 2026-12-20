import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { MotionSwitcher } from "../../motion-switcher";
import { BUTTONS } from "../patterns";

export function generateStaticParams() {
  return BUTTONS.map((p) => ({ slug: p.slug }));
}

/** One button pattern on its own page. */
export default function ButtonLab({ params }: PageProps<"/lab/button/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <ButtonLabContent params={params} />
    </Suspense>
  );
}

async function ButtonLabContent({ params }: Pick<PageProps<"/lab/button/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = BUTTONS.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <header className="mx-auto max-w-4xl px-6 pt-16">
        <p className="text-sm font-medium text-primary">button lab</p>
        <h1 className="mt-2 font-heading text-4xl font-bold">{pattern.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{pattern.hint}</p>
      </header>
      <main>{pattern.render()}</main>
      <MotionSwitcher />
    </div>
  );
}
