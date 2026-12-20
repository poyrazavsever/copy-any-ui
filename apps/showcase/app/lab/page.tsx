import Link from "next/link";
import { TOPICS } from "./topics";

export const metadata = { title: "Lab · drapeui" };

export default function LabIndex() {
  const total = TOPICS.reduce((n, t) => n + t.items.length, 0);
  return (
    <main className="mx-auto grid max-w-5xl gap-12 px-6 py-16">
      <header className="grid gap-4">
        <h1 className="font-heading text-4xl font-bold tracking-tight">Lab</h1>
        <p className="max-w-2xl text-lg text-foreground/80">
          Every motion pattern behind the guides, {total} pages in {TOPICS.length} topics. Each was
          built and measured in Chromium, Firefox and WebKit.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/lab/review"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Review them one by one
          </Link>
        </div>
      </header>
      {TOPICS.map((t) => (
        <section key={t.key} id={t.key} className="grid gap-4">
          <div className="flex items-baseline justify-between gap-4 border-b pb-2">
            <h2 className="font-heading text-2xl font-semibold">
              <Link href={`/lab/${t.key}`} className="hover:underline">
                {t.name}
              </Link>
            </h2>
            <span className="text-sm text-muted-foreground">{t.items.length} patterns</span>
          </div>
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {t.items.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/lab/review?p=${t.key}/${p.slug}`}
                  className={`block rounded-md px-2 py-1.5 text-sm hover:bg-muted ${p.anti ? "text-muted-foreground" : ""}`}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
