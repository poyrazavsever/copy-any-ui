import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type CSSProperties, Suspense } from "react";
import { BrandSteps } from "@/components/benchmarks/brand-steps";
import { Stage } from "@/components/benchmarks/stage";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { type Benchmark, benchmarks, getBenchmark } from "@/lib/benchmarks";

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

  const next = benchmarks[(benchmarks.indexOf(b) + 1) % benchmarks.length];

  return (
    <div className="text-white">
      <header className="mx-auto max-w-7xl px-5 pt-10">
        <Link
          href="/benchmarks"
          className="inline-flex min-h-11 items-center gap-1.5 text-white/65 hover:text-white"
        >
          <ArrowLeft className="size-4" /> All benchmarks
        </Link>
        <h1 className="mt-6 max-w-5xl text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[0.98] tracking-[-0.04em] text-balance">
          {b.verdict}
        </h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-16">
          <p className="max-w-xl text-lg text-white/70">{b.summary}</p>
          <figure className="self-start rounded-2xl rounded-br-sm bg-white/8 px-5 py-4 lg:justify-self-end">
            <figcaption className="text-white/60">The prompt</figcaption>
            <blockquote className="mt-1 max-w-lg text-lg leading-snug">{b.prompt}</blockquote>
          </figure>
        </div>
      </header>

      <section className="pt-14 pb-24" aria-label="The finished sites">
        <Stage builds={b.builds} site={b.site} tip={b.tip} />
      </section>

      {b.flow && <Flow flow={b.flow} />}

      {b.sentBack && (
        <section className="mx-auto max-w-7xl px-5 pt-28 pb-8">
          <h2 className={h2}>{b.sentBack.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-white/70">{b.sentBack.text}</p>
          <dl className="mt-14 grid gap-x-16 gap-y-12 md:grid-cols-2">
            {b.sentBack.items.map((i) => (
              <div
                key={i.asked}
                className="md:first:col-span-2 md:first:grid md:first:grid-cols-2 md:first:gap-x-16"
              >
                <dt className="text-2xl leading-[1.2] tracking-[-0.02em] text-balance">
                  {i.asked}
                </dt>
                <dd className="mt-3 max-w-md text-lg text-white/70">{i.did}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-24">
        <h2 className={h2}>
          What it <span className="serif">measured</span>
        </h2>
        <Numbers {...b.numbers} />
      </section>

      <section className="light bg-[var(--paper)] text-[var(--ink)]">
        <div className="mx-auto grid max-w-7xl gap-16 px-5 py-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div>
            <h2 className={h2}>
              What <span className="serif">drapeui</span> took from it
            </h2>
            <ul className="mt-10 grid max-w-2xl gap-6 text-xl leading-snug tracking-[-0.01em]">
              {b.learned.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
          <div className="lg:pt-3">
            <h3 className="text-2xl tracking-[-0.02em]">Read it with care</h3>
            <ul className="mt-5 grid gap-4 text-lg text-black/70">
              {b.limits.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <a
              href={b.source}
              className="mt-7 inline-block text-lg text-[var(--blue)] underline decoration-[var(--blue)]/40 underline-offset-4 hover:decoration-[var(--blue)]"
            >
              The full write-up on GitHub
            </a>
          </div>
        </div>
      </section>

      {next && next !== b && (
        <Link
          href={`/benchmarks/${next.slug}`}
          className="group mx-auto block max-w-7xl px-5 py-20 focus-visible:outline-2 focus-visible:outline-[var(--sky)]"
        >
          <span className="inline-flex items-center gap-2 text-lg text-white/70 group-hover:text-white">
            Next: {next.title.toLowerCase()} <ArrowNudge />
          </span>
          <span className={`${h2} mt-3 block max-w-4xl`}>{next.verdict}</span>
        </Link>
      )}
    </div>
  );
}

/** A table on a desktop. On a phone each measure becomes a line of labelled values. */
function Numbers({ head, rows }: Benchmark["numbers"]) {
  return (
    <table className="mt-10 w-full table-fixed text-left tabular-nums max-md:block">
      <thead className="max-md:sr-only">
        <tr className="border-b border-white/25">
          {head.map((h) => (
            <th key={h || "what"} scope="col" className="py-4 pr-6 text-lg font-normal">
              {h || <span className="sr-only">Measure</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block">
        {rows.map(([name, ...cells]) => (
          <tr
            key={name}
            style={{ "--cells": cells.length } as CSSProperties}
            className="border-b border-white/12 max-md:grid max-md:grid-cols-[repeat(var(--cells),minmax(0,1fr))] max-md:gap-x-3 max-md:py-5"
          >
            <th
              scope="row"
              className="py-5 pr-6 text-lg font-normal text-white/70 max-md:col-span-full max-md:pt-0 max-md:pb-3"
            >
              {name}
            </th>
            {cells.map((c, i) => (
              <td
                key={head[i + 1]}
                className={`pr-4 text-[clamp(1.15rem,2vw,1.75rem)] leading-tight tracking-[-0.02em] max-md:flex max-md:flex-col max-md:justify-between max-md:pr-0 ${i > 0 ? "text-white/75" : ""}`}
              >
                <span
                  aria-hidden
                  className="block pb-1 text-sm leading-tight tracking-normal text-white/65 md:hidden"
                >
                  {head[i + 1]}
                </span>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Where the time went in each way of working, to scale, then the steps. */
function Flow({ flow }: { flow: NonNullable<Benchmark["flow"]> }) {
  const longest = Math.max(...flow.lanes.map((l) => l.parts.reduce((n, p) => n + p.minutes, 0)));
  return (
    <section className="light bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto max-w-7xl px-5 pt-28 pb-24 lg:pb-10">
        <h2 className={`${h2} max-w-3xl`}>{flow.title}</h2>
        <p className="mt-6 max-w-2xl text-lg text-black/75">{flow.text}</p>
        <dl className="mt-14 grid gap-6">
          {flow.lanes.map((lane) => (
            <div key={lane.name} className="grid gap-2 md:grid-cols-[11rem_1fr] md:items-center">
              <dt className="text-lg">{lane.name}</dt>
              <dd
                className="flex h-16 gap-1"
                style={{
                  width: `${(lane.parts.reduce((n, p) => n + p.minutes, 0) / longest) * 100}%`,
                }}
              >
                {lane.parts.map((p) => (
                  <span
                    key={p.label}
                    className={`flex min-w-0 flex-col justify-center overflow-hidden rounded-lg px-2 sm:px-3 text-[15px] leading-tight ${p.asks ? "bg-[var(--blue)] text-white" : "bg-black/10"}`}
                    style={{ flex: `${p.minutes} 1 0%` }}
                  >
                    <span className="truncate max-sm:sr-only">{p.label}</span>
                    <span className="whitespace-nowrap tabular-nums">
                      {p.minutes}
                      <span className="max-sm:sr-only"> min</span>
                    </span>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 flex items-center gap-2.5 text-black/70">
          <span className="size-3.5 shrink-0 rounded bg-[var(--blue)]" aria-hidden />
          Blue is time spent with somebody answering. Minutes are the agent’s own working time.
        </p>
        <div className="mt-28 lg:mt-20">
          <BrandSteps steps={flow.steps} ink={flow.ink} />
        </div>
      </div>
    </section>
  );
}
