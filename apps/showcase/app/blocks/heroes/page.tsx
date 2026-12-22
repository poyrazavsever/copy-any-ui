import Link from "next/link";
import { heroes } from "./heroes";

export const metadata = { title: "Hero blocks · drapeui" };

export default function HeroesIndex() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Hero blocks</h1>
      <p className="mt-2 text-muted-foreground">
        Each opens full screen. Try it at phone width too.
      </p>
      <ol className="mt-10 divide-y border-y">
        {heroes.map((h, i) => (
          <li key={h.slug}>
            <Link
              href={`/blocks/heroes/${h.slug}`}
              className="flex items-baseline gap-6 py-4 hover:bg-muted/50"
            >
              <span className="w-8 font-mono text-sm text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-medium">{h.name}</span>
              <span className="ml-auto text-sm text-muted-foreground">{h.fits}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
