import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabFallback } from "../../fallback";
import { patternMetadata } from "../../meta";
import { LAB_PRESETS, type LabPresetName, presetCss } from "../../motion-presets";
import { PatternLd } from "../../pattern-ld";
import { ENTRANCES } from "../patterns";
import { Replay } from "../replay";

export const generateMetadata = patternMetadata("entrance");

export function generateStaticParams() {
  return ENTRANCES.map((p) => ({ slug: p.slug }));
}

// Runs before anything below it paints: applies ?motion=calm|lively|springy, so the
// entrance plays in that character from the first frame. Switching reloads the page,
// which replays the entrance. The page stays static.
const applyMotion = `(function(){var css=${JSON.stringify(
  Object.fromEntries((Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => [n, presetCss(n)])),
)};var m=new URLSearchParams(location.search).get("motion");if(!css[m])m="lively";var s=document.createElement("style");s.textContent=css[m];document.head.appendChild(s);document.documentElement.dataset.labMotion=m;})();`;

const switchCss = (Object.keys(LAB_PRESETS) as LabPresetName[])
  .map(
    (n) =>
      `[data-lab-motion="${n}"] [data-motion="${n}"]{background:var(--primary);color:var(--primary-foreground)}`,
  )
  .join("");

/** One entrance on its own page. */
export default function EntranceLab({ params }: PageProps<"/motion/entrance/[slug]">) {
  return (
    <>
      {/* The motion script and switch styles don't depend on the slug, so they sit outside
          Suspense: the script runs from the first HTML, before the pattern streams in. */}
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: fixed lab script, no user input */}
      <script dangerouslySetInnerHTML={{ __html: applyMotion }} />
      <style>{switchCss}</style>
      <Suspense fallback={<LabFallback />}>
        <EntranceLabContent params={params} />
      </Suspense>
    </>
  );
}

async function EntranceLabContent({
  params,
}: Pick<PageProps<"/motion/entrance/[slug]">, "params">) {
  const { slug } = await params;
  const pattern = ENTRANCES.find((p) => p.slug === slug);
  if (!pattern) notFound();
  return (
    <div data-lab={slug} className="min-h-screen bg-background text-foreground">
      <PatternLd topic="entrance" slug={slug} />
      <main>{pattern.render()}</main>
      <aside className="fixed inset-x-4 bottom-4 z-50 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border bg-background/95 px-4 py-3 text-sm shadow-lg">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{pattern.title}</p>
          <p className="text-muted-foreground">{pattern.hint}</p>
        </div>
        <div className="flex gap-1 rounded-full border p-1">
          {(Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => (
            <a
              key={n}
              href={`?motion=${n}`}
              data-motion={n}
              className="rounded-full px-3 py-1 text-muted-foreground"
            >
              {n}
            </a>
          ))}
        </div>
        <Replay />
      </aside>
    </div>
  );
}
