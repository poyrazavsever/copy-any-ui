import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PixelField } from "@/components/landing/pixel-field";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { EnterLines } from "@/components/motion/enter-lines";
import { benchmarks } from "@/lib/benchmarks";
import { REPO } from "@/lib/designs";

export const metadata: Metadata = {
  title: "Benchmarks",
  description:
    "The same website, built by the same model with and without drapeui. Every result is published, including the ones drapeui loses.",
};

export default function BenchmarksPage() {
  return (
    <div className="text-white">
      <section className="relative isolate -mt-14 overflow-hidden">
        <PixelField className="opacity-70" />
        <div className="relative mx-auto max-w-4xl px-5 pt-36 pb-32 text-center">
          <EnterLines
            className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.035em]"
            lines={[
              "Same prompt.",
              <span key="with" className="serif">
                With and without.
              </span>,
            ]}
          />
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/65">
            We give an agent that has never seen drapeui one request, and ask it for a website. Then
            we ask again with drapeui. We publish what comes out, including when drapeui loses, and
            fix what it got wrong.
          </p>
        </div>
      </section>

      <ol className="mx-auto max-w-7xl px-5 pb-20">
        {benchmarks.map((b) => (
          <li key={b.slug} className="border-t border-white/10 py-12 lg:py-16">
            <Link
              href={`/benchmarks/${b.slug}`}
              className="group grid gap-8 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[var(--sky)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]"
            >
              <div className="flex flex-col items-start">
                <h2 className="text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.05] tracking-[-0.03em]">
                  {b.title}
                </h2>
                <p className="mt-4 max-w-md text-lg text-white/65">{b.verdict}</p>
                <span className="label mt-6 inline-flex items-center gap-1.5 text-white/75 group-hover:text-white">
                  See how it went <ArrowNudge />
                </span>
              </div>
              <div
                className={`grid gap-2 sm:gap-3 ${b.builds.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}
              >
                {b.builds.map((build) => (
                  <figure key={build.key} className="min-w-0">
                    <div className="aspect-[3/4] overflow-hidden rounded-lg border border-white/10">
                      <Image
                        src={build.desktop.src}
                        width={build.desktop.width}
                        height={build.desktop.height}
                        alt=""
                        className="h-auto w-full"
                        unoptimized
                      />
                    </div>
                    <figcaption className="label mt-3 text-white/60">{build.name}</figcaption>
                  </figure>
                ))}
              </div>
            </Link>
          </li>
        ))}
      </ol>

      <section className="light bg-[var(--paper)] text-[var(--ink)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <h2 className="max-w-md text-[clamp(1.9rem,4.2vw,3.25rem)] leading-[1.06] tracking-[-0.03em]">
            How a <span className="serif">benchmark</span> runs
          </h2>
          <div className="grid max-w-2xl gap-5 text-lg text-black/70">
            <p>
              The prompt is a sentence or two, the way people really ask. The model, the framework
              and the rules are the same for everyone, and each agent starts in an empty folder.
            </p>
            <p>
              A script then opens every site on a desktop and a phone, in light and dark, and counts
              accessibility violations, errors, sideways scrolling and script size.
            </p>
            <p>
              Looks are judged by the person who runs drapeui. That is not neutral, so the whole
              pages are here for you to judge as well.
            </p>
            <a
              href={`${REPO}/tree/main/benchmarks`}
              className="w-fit text-[var(--blue)] underline decoration-[var(--blue)]/40 underline-offset-4 hover:decoration-[var(--blue)]"
            >
              Prompts, scripts and full results on GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
