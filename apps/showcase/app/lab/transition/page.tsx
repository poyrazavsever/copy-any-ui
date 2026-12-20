import Link from "next/link";
import { TRANSITIONS } from "./patterns";

export default function TransitionLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Page transition lab</h1>
      <p className="mt-2 text-muted-foreground">
        How one page turns into the next. Each pattern on its own page; click through it with the
        mouse and the keyboard, try reduced motion, and look on a phone.
      </p>
      <ul className="mt-8 space-y-5">
        {TRANSITIONS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/transition/${p.slug}`}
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
