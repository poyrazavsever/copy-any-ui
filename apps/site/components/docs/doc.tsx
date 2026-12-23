import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { REPO } from "@/lib/designs";
import { DOC_GROUPS, docNeighbours } from "@/lib/docs-nav";
import { breadcrumbLd, organizationLd, SITE } from "@/lib/seo";

export interface TocItem {
  id: string;
  label: string;
}

/** One docs page: where it sits, its title, the content, the way on, and what's on it. */
export function Doc({
  href,
  toc = [],
  children,
}: {
  href: string;
  toc?: TocItem[];
  children: ReactNode;
}) {
  const { prev, next, page } = docNeighbours(href);
  const group = DOC_GROUPS.find((g) => g.pages.some((p) => p.href === href));
  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-12 px-6 py-14 sm:px-10 xl:grid-cols-[minmax(0,1fr)_11rem]">
      {page && (
        <JsonLd
          graph={[
            {
              "@type": "TechArticle",
              headline: page.title,
              description: page.search,
              url: `${SITE}${href}`,
              image: `${SITE}/og/docs.jpg`,
              inLanguage: "en",
              author: { "@id": `${SITE}/#organization` },
              publisher: { "@id": `${SITE}/#organization` },
              isPartOf: { "@id": `${SITE}/#website` },
            },
            organizationLd,
            breadcrumbLd([
              ["Docs", "/docs"],
              [page.title, href],
            ]),
          ]}
        />
      )}
      <article className="min-w-0">
        <p className="label text-muted-foreground">{group?.title}</p>
        <h1 className="mt-3 text-[2.25rem] leading-tight font-semibold tracking-[-0.03em]">
          {page?.title}
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">{page?.description}</p>
        <div className="doc-prose mt-10">{children}</div>

        <nav
          aria-label="More docs"
          className="mt-16 grid grid-cols-1 gap-3 border-t pt-8 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={prev.href}
              className="group rounded-xl border p-4 transition-colors hover:border-foreground/25"
            >
              <span className="label flex items-center gap-1.5 text-muted-foreground">
                <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />{" "}
                Previous
              </span>
              <span className="mt-1.5 block font-medium">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={next.href}
              className="group rounded-xl border p-4 text-right transition-colors hover:border-foreground/25"
            >
              <span className="label flex items-center justify-end gap-1.5 text-muted-foreground">
                Next{" "}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-1.5 block font-medium">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-10 grid gap-1 text-[13px]">
          {toc.length > 0 && (
            <>
              <p className="label mb-2 text-muted-foreground">On this page</p>
              {toc.map((t) => (
                <a
                  key={t.id}
                  href={`#${t.id}`}
                  className="py-1 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t.label}
                </a>
              ))}
            </>
          )}
          <a
            href={`${REPO}/issues/new`}
            className="mt-6 border-t pt-4 text-muted-foreground transition-colors hover:text-foreground"
          >
            Report an issue with this page
          </a>
        </div>
      </aside>
    </div>
  );
}

/** A heading the "On this page" list can point at. */
export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="group scroll-mt-10">
      <a href={`#${id}`} className="no-underline">
        {children}
        <span className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
          #
        </span>
      </a>
    </h2>
  );
}

export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="not-prose overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60">
          <tr>
            {head.map((h) => (
              <th key={h} className="label px-4 py-2.5 font-normal text-muted-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, ...rest]) => (
            <tr key={a} className="border-t">
              <td className="px-4 py-2.5 font-mono text-[0.85em] whitespace-nowrap">{a}</td>
              {rest.map((cell) => (
                <td key={cell} className="px-4 py-2.5 text-muted-foreground">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Code({ children, title }: { children: string; title?: string }) {
  return (
    <figure className="not-prose overflow-hidden rounded-xl border bg-[#0b1020] text-white">
      {title && (
        <figcaption className="label border-b border-white/10 px-4 py-2 text-white/50">
          {title}
        </figcaption>
      )}
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

export function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose rounded-xl border border-primary/25 bg-primary/[0.06] px-4 py-3 text-sm [&_code]:font-mono [&_code]:text-[0.9em]">
      {children}
    </div>
  );
}
