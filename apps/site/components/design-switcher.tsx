"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import type { Design } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { CopyCommand } from "./copy-command";

type Choice = Pick<Design, "name" | "title" | "description" | "swatches">;

/**
 * The same app, wearing whichever design is picked. Every design's theme is already on the
 * page, scoped to `[data-design]`, so switching is only an attribute change.
 */
export function DesignSwitcher({
  designs,
  initial = "harbor",
  children,
}: {
  designs: Choice[];
  initial?: string;
  children: ReactNode;
}) {
  const [name, setName] = useState(initial);
  const [dark, setDark] = useState(false);
  const current = designs.find((d) => d.name === name) ?? designs[0];

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Design" className="flex flex-wrap gap-1.5">
          {designs.map((d) => {
            const on = d.name === name;
            const bg = d.swatches.find((s) => s.key === "background")?.light;
            const primary = d.swatches.find((s) => s.key === "primary")?.light;
            return (
              // biome-ignore lint/a11y/useSemanticElements: a styled radio group of buttons
              <button
                key={d.name}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setName(d.name)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                  on
                    ? "border-foreground bg-foreground text-background"
                    : "bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className="size-3.5 rounded-full ring-1 ring-black/10"
                  style={{ background: `linear-gradient(135deg, ${bg} 50%, ${primary} 50%)` }}
                />
                {d.title}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setDark((v) => !v)}
          aria-pressed={dark}
          className="ml-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
          {dark ? "Dark" : "Light"}
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_30px_80px_-30px_rgb(11_22_64/0.35)]">
        <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="ml-3 truncate font-mono text-xs text-muted-foreground">
            localhost:3000 · {current.title}
          </span>
        </div>
        <div key={name} data-design={name} className={dark ? "dark" : "light"}>
          {children}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <CopyCommand command={`npx drapeui apply ${name}`} className="min-w-0 flex-1 sm:max-w-md" />
        <p className="text-sm text-muted-foreground">
          {current.description}{" "}
          <Link href={`/designs/${name}`} className="text-foreground underline underline-offset-4">
            See {current.title}
          </Link>
        </p>
      </div>
    </div>
  );
}
