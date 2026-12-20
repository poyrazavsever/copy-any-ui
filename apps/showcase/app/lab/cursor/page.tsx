import Link from "next/link";
import { CURSORS } from "./patterns";

export default function CursorLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Cursor lab</h1>
      <p className="mt-2 text-muted-foreground">
        What happens around the pointer. Each pattern on its own page; try it with a mouse, then
        with the keyboard and on a phone, where most of these should quietly step aside.
      </p>
      <ul className="mt-8 space-y-5">
        {CURSORS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/cursor/${p.slug}`}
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
