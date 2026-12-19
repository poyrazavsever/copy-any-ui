import Link from "next/link";
import { BUTTONS } from "./patterns";

export default function ButtonLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Button lab</h1>
      <p className="mt-2 text-muted-foreground">
        What a button does when it is pressed, rested on or working. Each pattern on its own page;
        try it with the mouse, with Tab and Space, and on a phone.
      </p>
      <ul className="mt-8 space-y-5">
        {BUTTONS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/button/${p.slug}`}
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
