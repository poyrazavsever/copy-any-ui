import Link from "next/link";
import { TEXTS } from "./patterns";

export default function TextLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Text lab</h1>
      <p className="mt-2 text-muted-foreground">
        Text that moves: types, decodes, rolls, streams and gets marked up. Each pattern on its own
        page; try it with a screen reader in mind, with reduced motion, and on a phone.
      </p>
      <ul className="mt-8 space-y-5">
        {TEXTS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/text/${p.slug}`}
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
