import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BuildViewer } from "@/components/benchmarks/build-viewer";
import { type Benchmark, benchmarks, getBenchmark } from "@/lib/benchmarks";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return benchmarks.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/benchmarks/[slug]">): Promise<Metadata> {
  const benchmark = getBenchmark((await params).slug);
  if (!benchmark) return {};
  return { title: `${benchmark.title} benchmark`, description: benchmark.verdict };
}

/** The slug is URL data, so it is read inside <Suspense>. */
export default function BenchmarkPage({ params }: PageProps<"/benchmarks/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <BenchmarkContent params={params} />
    </Suspense>
  );
}

const h2 = "text-[clamp(1.9rem,4.2vw,3.25rem)] leading-[1.06] tracking-[-0.03em] text-balance";

async function BenchmarkContent({ params }: Pick<PageProps<"/benchmarks/[slug]">, "params">) {
  const b = getBenchmark((await params).slug);
  if (!b) notFound();

  return (
    <div className="text-white">
      <header className="mx-auto max-w-7xl px-5 pt-14">
        <Link
          href="/benchmarks"
          className="label inline-flex items-center gap-1.5 text-white/60 hover:text-white"
        >
          <ArrowLeft className="size-3.5" /> All benchmarks
        </Link>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
          <h1 className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.035em] text-balance">
            {b.verdict}
          </h1>
          <p className="max-w-xl text-lg text-white/65">{b.summary}</p>
        </div>
        <figure className="mt-10 rounded-xl border border-white/10 bg-[#060b18] px-5 py-5">
          <figcaption className="label text-white/50">The prompt</figcaption>
          <blockquote className="mt-2 font-mono text-[15px] leading-relaxed text-white/90">
            {b.prompt}
          </blockquote>
        </figure>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-16" aria-label="The finished sites">
        <BuildViewer builds={b.builds} title={b.title} />
      </section>

      {b.clip && (
        <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center">
          <div>
            <h2 className={h2}>{b.clip.title}</h2>
            <p className="mt-4 max-w-md text-lg text-white/65">{b.clip.text}</p>
          </div>
          <video
            className="h-auto w-full rounded-xl border border-white/10"
            src={b.clip.src}
            poster={b.clip.poster}
            width={b.clip.width}
            height={b.clip.height}
            aria-label={b.clip.label}
            controls
            muted
            playsInline
            preload="none"
          />
        </section>
      )}

      {b.flow && <Flow flow={b.flow} />}

      {b.sentBack && (
        <section className="mx-auto max-w-7xl px-5 py-24">
          <h2 className={h2}>{b.sentBack.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-white/65">{b.sentBack.text}</p>
          <dl className="mt-10 border-t border-white/10">
            {b.sentBack.items.map((i) => (
              <div
                key={i.asked}
                className="grid gap-2 border-b border-white/10 py-5 md:grid-cols-2 md:gap-10"
              >
                <dt className="text-white/65">{i.asked}</dt>
                <dd>{i.did}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-20" aria-labelledby="numbers">
        <h2 id="numbers" className={h2}>
          What it <span className="serif">measured</span>
        </h2>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a wide table scrolls on phones */}
        <section className="mt-8 overflow-x-auto" aria-label="Measurements" tabIndex={0}>
          <table className="w-full min-w-[38rem] text-left tabular-nums">
            <thead>
              <tr className="border-b border-white/20">
                {b.numbers.head.map((h, i) => (
                  <th key={h || "what"} scope="col" className="py-3 pr-6 align-bottom font-medium">
                    {h || <span className="sr-only">{i === 0 ? "Measure" : ""}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.numbers.rows.map(([name, ...cells]) => (
                <tr key={name} className="border-b border-white/10">
                  <th scope="row" className="py-3.5 pr-6 font-normal text-white/65">
                    {name}
                  </th>
                  {cells.map((c, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder
                    <td key={i} className="py-3.5 pr-6">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>

      <section className="light bg-[var(--paper)] text-[var(--ink)]">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <h2 className={h2}>
              What <span className="serif">drapeui</span> took from it
            </h2>
            <ul className="mt-8 grid max-w-2xl gap-4 text-lg text-black/75">
              {b.learned.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
          <div className="lg:pt-3">
            <h3 className="text-xl tracking-[-0.01em]">Read it with care</h3>
            <ul className="mt-4 grid gap-3 text-black/70">
              {b.limits.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <a
              href={b.source}
              className="mt-6 inline-block text-[var(--blue)] underline decoration-[var(--blue)]/40 underline-offset-4 hover:decoration-[var(--blue)]"
            >
              The full write-up on GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

/** The two ways of working, then every step of the new one with what was shown and answered. */
function Flow({ flow }: { flow: NonNullable<Benchmark["flow"]> }) {
  return (
    <section className="light bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto max-w-7xl px-5 py-24">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className={`${h2} text-black/55`}>{flow.before.title}</h2>
            <p className="mt-4 max-w-md text-lg text-black/65">{flow.before.text}</p>
            <ol className="mt-6 flex flex-wrap items-center gap-2">
              {flow.before.steps.map((s) => (
                <li
                  key={s}
                  className="rounded-md border border-black/15 px-3 py-1.5 text-[15px] text-black/70"
                >
                  {s}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className={h2}>{flow.after.title}</h2>
            <p className="mt-4 max-w-md text-lg text-black/70">{flow.after.text}</p>
          </div>
        </div>

        <ol className="mt-20">
          {flow.steps.map((s, i) => (
            <li
              key={s.title}
              className="grid gap-6 border-t border-black/15 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-14"
            >
              <div>
                <h3 className="flex items-baseline gap-3 text-2xl tracking-[-0.02em]">
                  <span className="serif text-black/45 tabular-nums">{i + 1}</span>
                  {s.title}
                </h3>
                <p className="mt-3 text-black/70">{s.brought}</p>
                {s.image && <Answer>{s.answer}</Answer>}
              </div>
              {s.image ? (
                <Image
                  src={s.image.src}
                  width={s.image.width}
                  height={s.image.height}
                  alt={s.image.alt}
                  className="h-auto w-full self-start rounded-lg border border-black/10"
                  unoptimized
                />
              ) : (
                <Answer wide>{s.answer}</Answer>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Beside the question when the step has nothing to show, under it otherwise. */
function Answer({ children, wide }: { children: string; wide?: boolean }) {
  return (
    <p
      className={cn(
        "serif text-balance text-black",
        wide ? "text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.15]" : "mt-4 text-xl leading-snug",
      )}
    >
      <span className="sr-only">The answer: </span>
      {children}
    </p>
  );
}
