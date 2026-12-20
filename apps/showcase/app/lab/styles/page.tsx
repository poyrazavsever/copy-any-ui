import Link from "next/link";
import { STYLES } from "./patterns";

export default function StylesLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Motion styles lab</h1>
      <p className="mt-2 text-muted-foreground">
        The three motion characters drapeui writes, calm, lively and springy, playing the same
        screen. Watch the dot, the rows, the switch and the toast; then the curves behind them.
      </p>
      <ul className="mt-8 space-y-5">
        {STYLES.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/styles/${p.slug}`}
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
