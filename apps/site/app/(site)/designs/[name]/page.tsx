import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DemoApp } from "@/components/demo-app";
import { JsonLd } from "@/components/json-ld";
import { CommandButton } from "@/components/landing/command-button";
import { designSource, designs, getDesign } from "@/lib/designs";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return designs.map((d) => ({ name: d.name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/designs/[name]">): Promise<Metadata> {
  const design = getDesign((await params).name);
  if (!design) return {};
  return pageMetadata({
    title: `${design.title}: shadcn/ui and Tailwind theme`,
    description: `${design.description} Apply it with npx drapeui apply ${design.name}.`,
    path: `/designs/${design.name}`,
    image: `themes/${design.name}`,
  });
}

/** The name is URL data, so it is read inside <Suspense>: links to every design share one shell. */
export default function DesignPage({ params }: PageProps<"/designs/[name]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <DesignContent params={params} />
    </Suspense>
  );
}

async function DesignContent({ params }: Pick<PageProps<"/designs/[name]">, "params">) {
  const { name } = await params;
  const design = getDesign(name);
  if (!design) notFound();

  const index = designs.indexOf(design);
  const prev = designs[(index - 1 + designs.length) % designs.length];
  const next = designs[(index + 1) % designs.length];
  const fonts = [
    ["Body", design.fonts.sans],
    ["Headings", design.fonts.heading],
    ["Code", design.fonts.mono],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <div className="mx-auto max-w-7xl px-5 pt-14 pb-24">
      <JsonLd
        graph={[
          breadcrumbLd([
            ["Designs", "/designs"],
            [design.title, `/designs/${design.name}`],
          ]),
        ]}
      />
      <Link
        href="/designs"
        className="label inline-flex items-center gap-1.5 text-white/50 hover:text-white"
      >
        <ArrowLeft className="size-3.5" /> All designs
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-none tracking-[-0.035em]">
            <span className="serif">{design.title}</span>
          </h1>
          <p className="mt-4 text-lg text-white/60">{design.description}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <CommandButton command={`npx drapeui apply ${design.name}`} />
          <a
            href={designSource(design.name)}
            className="label inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-4 text-[var(--ink)] transition-colors hover:bg-white/90"
          >
            DESIGN.md <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <figure
            key={mode}
            className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-1.5"
          >
            <figcaption className="label px-2.5 pt-1 pb-2.5 text-white/50">
              {mode === "light" ? "Light" : "Dark"} mode
              {design.base === mode ? " · as designed" : " · derived"}
            </figcaption>
            <div
              data-nosnippet
              data-design={design.name}
              className={`${mode} overflow-hidden rounded-lg`}
            >
              <DemoApp design={design.name} />
            </div>
          </figure>
        ))}
      </div>

      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-white/10 pt-10 md:grid-cols-3">
        <section className="md:col-span-2">
          <h2 className="label text-white/50">Colours</h2>
          <p className="mt-1 text-sm text-muted-foreground">The tokens in the DESIGN.md.</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {design.colors.map((c) => (
              <li key={c.token} className="flex items-center gap-3">
                <span
                  className="size-9 shrink-0 rounded-lg ring-1 ring-white/15"
                  style={{ background: c.hex }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm">{c.token}</span>
                  <span className="block font-mono text-xs text-muted-foreground uppercase">
                    {c.hex}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="grid content-start gap-8">
          <div>
            <h2 className="label text-white/50">Fonts</h2>
            <dl className="mt-3 grid gap-2 text-sm">
              {fonts.map(([role, family]) => (
                <div key={role} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{role}</dt>
                  <dd>{family}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="label text-white/50">Motion</h2>
            <p className="mt-3 text-sm">
              <span className="capitalize">{design.motion.preset}</span>
              <span className="text-muted-foreground">, because {design.motion.reason}.</span>
            </p>
          </div>
        </section>
      </div>

      <nav
        className="mt-16 flex justify-between border-t border-white/10 pt-6"
        aria-label="More designs"
      >
        <Link
          href={`/designs/${prev.name}`}
          className="label inline-flex items-center gap-1.5 text-white/60 hover:text-white"
        >
          <ArrowLeft className="size-3.5" /> {prev.title}
        </Link>
        <Link
          href={`/designs/${next.name}`}
          className="label inline-flex items-center gap-1.5 text-white/60 hover:text-white"
        >
          {next.title} <ArrowRight className="size-3.5" />
        </Link>
      </nav>
    </div>
  );
}
