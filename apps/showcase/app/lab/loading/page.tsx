import Link from "next/link";
import { LOADING } from "./patterns";

export default function LoadingLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Loading and state lab</h1>
      <p className="mt-2 text-muted-foreground">
        What happens while you wait, and when things change: loading, saving, failing, succeeding.
        Each pattern on its own page; try the fast and the slow cases, and reduced motion.
      </p>
      <ul className="mt-8 space-y-5">
        {LOADING.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/loading/${p.slug}`}
            >
              {p.title}
            </Link>
            <p className="text-sm text-muted-foreground">{p.hint}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
