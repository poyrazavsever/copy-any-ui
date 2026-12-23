"use client";

import {
  BookOpen,
  Home,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { GitHubIcon } from "@/components/icons";
import { REPO } from "@/lib/designs";
import { DOC_GROUPS } from "@/lib/docs-nav";
import facts from "@/lib/facts.generated.json";
import { cn } from "@/lib/utils";

const top = [
  { href: "/docs", label: "Home", icon: Home },
  { href: "/docs/introduction", label: "Guides", icon: BookOpen },
  { href: "/designs", label: "Designs", icon: LayoutGrid },
  { href: "/motion", label: "Motion", icon: Sparkles },
];

/** The docs sidebar: a search that filters the pages, the main places, then the page groups. */
export function DocsSidebar() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // A new page closes the drawer on small screens.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on navigation
  useEffect(() => setOpen(false), [pathname]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_GROUPS;
    return DOC_GROUPS.map((g) => ({
      ...g,
      pages: g.pages.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(q)),
    })).filter((g) => g.pages.length > 0);
  }, [query]);

  const link = (href: string) =>
    cn(
      "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors",
      pathname === href
        ? "bg-black/[0.07] font-medium text-foreground dark:bg-white/10"
        : "text-foreground/75 hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/5",
    );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed top-3 left-3 z-40 grid size-9 place-items-center rounded-md border bg-background shadow-sm md:hidden"
        aria-label="Open the docs menu"
      >
        <PanelLeftOpen className="size-4" />
      </button>
      {open && (
        <button
          type="button"
          aria-label="Close the docs menu"
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-4 overflow-y-auto bg-sidebar px-3 py-4 transition-transform md:sticky md:top-0 md:h-svh md:translate-x-0",
          open ? "translate-x-0 shadow-xl" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-1.5">
          <Link href="/" className="flex items-center gap-2 text-[15px] font-medium">
            {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
            <img src="/brand/icon.svg" alt="" width={20} height={20} className="size-5" />
            <span className="text-muted-foreground">/</span>
            Docs
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-black/5 md:hidden"
            aria-label="Close the docs menu"
          >
            <PanelLeftClose className="size-4" />
          </button>
        </div>

        <label className="flex items-center gap-2 rounded-lg border bg-background px-2.5 py-1.5 text-sm shadow-[0_1px_0_rgb(0_0_0/0.03)] focus-within:ring-2 focus-within:ring-ring/40">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search docs"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          />
          <kbd className="font-mono text-[11px] text-muted-foreground">⌘K</kbd>
        </label>

        {!query && (
          <nav aria-label="Places" className="grid gap-0.5">
            {top.map((t) => (
              <Link key={t.label} href={t.href} className={link(t.href)}>
                <t.icon className="size-4 text-muted-foreground" />
                {t.label}
              </Link>
            ))}
            <a href={REPO} className={link("")}>
              <GitHubIcon className="size-4 text-muted-foreground" />
              GitHub
            </a>
          </nav>
        )}

        <nav aria-label="Docs" className="grid gap-5">
          {groups.map((g) => (
            <div key={g.title} className="grid gap-0.5">
              <p className="label px-2.5 pb-1 text-muted-foreground">{g.title}</p>
              {g.pages.map((p) => (
                <Link key={p.href} href={p.href} className={link(p.href)}>
                  {p.title}
                </Link>
              ))}
            </div>
          ))}
          {groups.length === 0 && (
            <p className="px-2.5 text-sm text-muted-foreground">Nothing matches “{query}”.</p>
          )}
        </nav>

        <div className="mt-auto rounded-lg border bg-background p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">
            drapeui {facts.version.replace(/\.\d+$/, "")}
          </p>
          <p className="mt-1">
            Questions or ideas?{" "}
            <a
              href={`${REPO}/discussions`}
              className="text-foreground underline underline-offset-2"
            >
              Start a discussion
            </a>
            .
          </p>
        </div>
      </aside>
    </>
  );
}
