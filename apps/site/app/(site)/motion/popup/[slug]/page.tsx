import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { patternMetadata } from "../../meta";
import { MotionSwitcher } from "../../motion-switcher";
import { PatternLd } from "../../pattern-ld";
import { POPUPS } from "../patterns";

export const generateMetadata = patternMetadata("popup");

export function generateStaticParams() {
  return POPUPS.map((p) => ({ slug: p.slug }));
}

/** One popup pattern on its own page. */
export default function PopupLab({ params }: PageProps<"/motion/popup/[slug]">) {
  return (
    <Suspense fallback={<LabFallback />}>
      <PopupLabContent params={params} />
    </Suspense>
  );
}

async function PopupLabContent({ params }: Pick<PageProps<"/motion/popup/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = POPUPS.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <PatternLd topic="popup" slug={slug} />
      <header className="mx-auto max-w-4xl px-6 pt-16">
        <a
          href="/motion"
          data-lab-back
          className="label text-muted-foreground hover:text-foreground"
        >
          ← All motion
        </a>
        <h1 className="mt-2 font-heading text-4xl font-bold">{pattern.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{pattern.hint}</p>
      </header>
      <main>{pattern.render()}</main>
      <MotionSwitcher />
    </div>
  );
}
