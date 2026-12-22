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
        <div className="relative mx-auto max-w-4xl px-5 pt-36 pb-20 text-center">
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

      <ol className="grid gap-20 px-2 pb-28 sm:px-4">
        {benchmarks.map((b) => {
          const [first] = b.builds;
          if (!first) return null;
          return (
            <li key={b.slug}>
              <Link
                href={`/benchmarks/${b.slug}`}
                className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sky)]"
              >
                <div
                  className="relative h-[clamp(20rem,52vw,46rem)] overflow-clip rounded-2xl"
                  style={{
                    background: `radial-gradient(70% 90% at 22% 0%, ${first.stage[1]}, transparent 70%), radial-gradient(60% 80% at 100% 100%, ${first.stage[2]}, transparent 70%), ${first.stage[0]}`,
                  }}
                >
                  <div className="absolute top-[11%] left-1/2 w-[82%] max-w-[76rem] -translate-x-1/2 overflow-hidden rounded-xl bg-[#16181d] shadow-[0_40px_90px_-20px_rgb(0_0_0/0.65),0_0_0_1px_rgb(255_255_255/0.12)] transition-transform duration-500 ease-out group-hover:-translate-y-2 motion-reduce:transition-none">
                    <div className="flex h-8 items-center gap-2 px-3.5 sm:h-11 sm:px-4" aria-hidden>
                      <i className="size-2.5 rounded-full bg-[#ff5f57] sm:size-3" />
                      <i className="size-2.5 rounded-full bg-[#febc2e] sm:size-3" />
                      <i className="size-2.5 rounded-full bg-[#28c840] sm:size-3" />
                    </div>
                    <Image
                      src={first.desktop.src}
                      width={first.desktop.width}
                      height={first.desktop.height}
                      alt=""
                      className="aspect-[16/9.7] h-auto w-full object-cover object-top"
                      unoptimized
                    />
                  </div>
                  <div className="absolute right-[4%] bottom-0 aspect-[410/864] w-[19%] max-w-[15rem] translate-y-[22%] overflow-hidden rounded-[13%/6.2%] bg-black p-[0.5%] shadow-[0_30px_60px_-10px_rgb(0_0_0/0.7),0_0_0_1px_rgb(255_255_255/0.22)] transition-transform duration-500 ease-out group-hover:translate-y-[14%] motion-reduce:transition-none">
                    <Image
                      src={first.phone.src}
                      width={first.phone.width}
                      height={first.phone.height}
                      alt=""
                      className="h-full w-full rounded-[11%/5.2%] object-cover object-top"
                      unoptimized
                    />
                  </div>
                </div>
                <div className="mx-auto mt-6 grid max-w-7xl gap-x-16 gap-y-2 px-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                  <h2 className="text-xl text-white/70">
                    {b.title}, {b.builds.length === 3 ? "three" : "two"} builds
                  </h2>
                  <p className="text-[clamp(1.5rem,3vw,2.5rem)] leading-[1.08] tracking-[-0.03em] text-balance">
                    {b.verdict} <ArrowNudge />
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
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
              Looks are judged by the person who runs drapeui. That is not neutral, so every site is
              here, running, for you to judge as well.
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
