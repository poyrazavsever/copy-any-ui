"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

interface Item {
  topic: string;
  slug: string;
  title: string;
  hint: string;
  anti: boolean;
}

interface Topic {
  key: string;
  name: string;
  items: Item[];
}

type Notes = Record<string, string>;
const STORE = "lab-review-notes";
const idOf = (i: Item) => `${i.topic}/${i.slug}`;

/**
 * One pattern at a time in a frame, with the list beside it. Arrow keys move through every
 * pattern; B marks the one in view as broken, with an optional note. The marks stay in this
 * browser, and Copy puts them on the clipboard as a list to send back.
 */
export function Review({ topics }: { topics: Topic[] }) {
  const all = useMemo(() => topics.flatMap((t) => t.items), [topics]);
  const params = useSearchParams();
  const router = useRouter();
  const current = Math.max(
    0,
    all.findIndex((i) => idOf(i) === params.get("p")),
  );
  const item = all[current];
  const [notes, setNotes] = useState<Notes>({});
  const [copied, setCopied] = useState(false);
  const [phone, setPhone] = useState(false);
  const listRef = useRef<HTMLElement>(null);
  const noteRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setNotes(JSON.parse(localStorage.getItem(STORE) ?? "{}"));
    } catch {}
  }, []);
  const save = (next: Notes) => {
    setNotes(next);
    localStorage.setItem(STORE, JSON.stringify(next));
  };

  const go = (index: number) => {
    const next = all[(index + all.length) % all.length];
    router.replace(`/lab/review?p=${idOf(next)}`, { scroll: false });
  };
  const broken = item ? idOf(item) in notes : false;
  const toggle = () => {
    if (!item) return;
    const next = { ...notes };
    if (broken) delete next[idOf(item)];
    else next[idOf(item)] = "";
    save(next);
    if (!broken) requestAnimationFrame(() => noteRef.current?.focus());
  };

  // Keys work anywhere but in the note field.
  // biome-ignore lint/correctness/useExhaustiveDependencies: rebinds with the current pattern
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "j") go(current + 1);
      else if (e.key === "ArrowLeft" || e.key === "k") go(current - 1);
      else if (e.key === "b") toggle();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, notes]);

  // Keep the current row in view in the list.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the pattern changes
  useEffect(() => {
    listRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const marked = all.filter((i) => idOf(i) in notes);
  const copy = async () => {
    const text = marked
      .map((i) => `- ${i.topic} / ${i.title}${notes[idOf(i)] ? `: ${notes[idOf(i)]}` : ""}`)
      .join("\n");
    await navigator.clipboard.writeText(text || "Nothing marked.");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!item) return null;
  const topic = topics.find((t) => t.key === item.topic);
  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[18rem_minmax(0,1fr)] md:grid-rows-1">
      <nav
        ref={listRef}
        aria-label="Patterns"
        className="max-h-48 overflow-y-auto border-b bg-muted/40 p-3 text-sm md:max-h-none md:border-r md:border-b-0"
      >
        <Link
          href="/lab"
          className="mb-3 block px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          ← All topics
        </Link>
        {topics.map((t) => (
          <div key={t.key} className="mb-3">
            <p className="px-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t.name}
            </p>
            <ul>
              {t.items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/lab/review?p=${idOf(i)}`}
                    scroll={false}
                    replace
                    aria-current={i === item ? "page" : undefined}
                    className={`flex items-center gap-2 rounded px-2 py-1 ${
                      i === item ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                    } ${i.anti && i !== item ? "text-muted-foreground" : ""}`}
                  >
                    <span className="min-w-0 flex-1 truncate">{i.title}</span>
                    {idOf(i) in notes && (
                      <span className="size-2 shrink-0 rounded-full bg-destructive">
                        <span className="sr-only">marked broken</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <main className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)]">
        <header className="grid gap-2 border-b p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {topic?.name} · {current + 1} / {all.length}
            </span>
            <span className="ml-auto flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => go(current - 1)}
                className="rounded-md border px-2.5 py-1 text-sm"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => go(current + 1)}
                className="rounded-md border px-2.5 py-1 text-sm"
              >
                Next →
              </button>
              <button
                type="button"
                aria-pressed={phone}
                onClick={() => setPhone(!phone)}
                className={`rounded-md border px-2.5 py-1 text-sm ${phone ? "bg-muted" : ""}`}
              >
                Phone width
              </button>
              <a
                href={`/lab/${idOf(item)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border px-2.5 py-1 text-sm"
              >
                Open alone
              </a>
            </span>
          </div>
          <h1 className="font-heading text-xl font-semibold">{item.title}</h1>
          <p className="max-w-3xl text-sm text-foreground/75">{item.hint}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={broken}
              onClick={toggle}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                broken ? "bg-destructive text-white" : "border"
              }`}
            >
              {broken ? "Marked broken" : "Mark broken (B)"}
            </button>
            {broken && (
              <input
                ref={noteRef}
                aria-label="What's wrong"
                placeholder="What's wrong? (optional)"
                value={notes[idOf(item)] ?? ""}
                onChange={(e) => save({ ...notes, [idOf(item)]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
                }}
                className="h-8 min-w-60 flex-1 rounded-md border bg-background px-2 text-sm"
              />
            )}
            <span className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
              {marked.length} marked
              <button
                type="button"
                onClick={copy}
                className="rounded-md border px-2.5 py-1 text-sm text-foreground"
              >
                {copied ? "Copied" : "Copy the list"}
              </button>
            </span>
          </div>
        </header>
        <div className="min-h-0 overflow-hidden bg-muted/30 p-3">
          <iframe
            key={idOf(item)}
            title={item.title}
            src={`/lab/${idOf(item)}`}
            className="mx-auto h-full rounded-lg border bg-background shadow-sm"
            style={{ width: phone ? 390 : "100%" }}
          />
        </div>
      </main>
    </div>
  );
}
