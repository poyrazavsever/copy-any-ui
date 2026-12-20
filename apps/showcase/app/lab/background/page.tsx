import Link from "next/link";
import { BACKGROUNDS } from "./patterns";

export default function BackgroundLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Background lab</h1>
      <p className="mt-2 text-muted-foreground">
        What moves behind the content. Each pattern on its own page; read the words over it, try
        reduced motion, and look on a phone.
      </p>
      <ul className="mt-8 space-y-5">
        {BACKGROUNDS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/background/${p.slug}`}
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
