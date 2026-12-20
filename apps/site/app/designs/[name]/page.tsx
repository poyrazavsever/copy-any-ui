import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyCommand } from "@/components/copy-command";
import { DemoApp } from "@/components/demo-app";
import { Button } from "@/components/ui/button";
import { designSource, designs, getDesign } from "@/lib/designs";

export function generateStaticParams() {
  return designs.map((d) => ({ name: d.name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/designs/[name]">): Promise<Metadata> {
  const design = getDesign((await params).name);
  if (!design) return {};
  return {
    title: `${design.title} design for shadcn/ui`,
    description: `${design.description} Apply it with npx drapeui apply ${design.name}.`,
  };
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
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link
        href="/designs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> All designs
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight">{design.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{design.description}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <CopyCommand command={`npx drapeui apply ${design.name}`} className="sm:w-80" />
          <Button
            variant="outline"
            size="lg"
            className="h-11"
            nativeButton={false}
            render={<a href={designSource(design.name)} />}
          >
            DESIGN.md <ExternalLink data-icon="inline-end" />
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <figure key={mode} className="overflow-hidden rounded-2xl border shadow-sm">
            <figcaption className="border-b bg-muted/60 px-4 py-2 text-xs text-muted-foreground">
              {mode === "light" ? "Light" : "Dark"} mode
              {design.base === mode ? " · as designed" : " · derived"}
            </figcaption>
            <div data-design={design.name} className={mode}>
              <DemoApp />
            </div>
          </figure>
        ))}
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-3">
        <section className="md:col-span-2">
          <h2 className="font-medium">Colours</h2>
          <p className="mt-1 text-sm text-muted-foreground">The tokens in the DESIGN.md.</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {design.colors.map((c) => (
              <li key={c.token} className="flex items-center gap-3">
                <span className="size-9 shrink-0 rounded-lg border" style={{ background: c.hex }} />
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
            <h2 className="font-medium">Fonts</h2>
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
            <h2 className="font-medium">Motion</h2>
            <p className="mt-3 text-sm">
              <span className="capitalize">{design.motion.preset}</span>
              <span className="text-muted-foreground">, because {design.motion.reason}.</span>
            </p>
          </div>
        </section>
      </div>

      <nav className="mt-16 flex justify-between border-t pt-6 text-sm" aria-label="More designs">
        <Link
          href={`/designs/${prev.name}`}
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> {prev.title}
        </Link>
        <Link
          href={`/designs/${next.name}`}
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
        >
          {next.title} <ArrowRight className="size-3.5" />
        </Link>
      </nav>
    </div>
  );
}
