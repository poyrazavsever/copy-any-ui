"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { previewLabel } from "@/lib/design-layouts";
import type { Design } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { DemoApp } from "./demo-app";
import { CommandButton } from "./landing/command-button";
import { NavPill } from "./motion/nav-pill";

type Choice = Pick<Design, "name" | "title" | "description" | "swatches">;

/**
 * The same app, wearing whichever design is picked. Every design's theme is already on the
 * page, scoped to `[data-design]`, so switching is only an attribute change; the preview also
 * changes layout to suit the design.
 */
export function DesignSwitcher({
  designs,
  initial = "harbor",
}: {
  designs: Choice[];
  initial?: string;
}) {
  const [name, setName] = useState(initial);
  const [dark, setDark] = useState(false);
  const current = designs.find((d) => d.name === name) ?? designs[0];

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="mx-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03] p-1 [scrollbar-width:none]">
        <NavPill className="flex shrink-0 gap-0.5">
          {designs.map((d) => {
            const on = d.name === name;
            const bg = d.swatches.find((s) => s.key === "background")?.light;
            const primary = d.swatches.find((s) => s.key === "primary")?.light;
            return (
              <button
                key={d.name}
                type="button"
                aria-pressed={on}
                onClick={() => setName(d.name)}
                className={cn(
                  "label relative inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 whitespace-nowrap transition-colors",
                  on
                    ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]"
                    : "text-white/55 hover:text-white",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 rounded-full ring-1 ring-black/20 transition-shadow",
                    on && "shadow-[0_0_0_3px_rgb(255_255_255/0.12)]",
                  )}
                  style={{ background: `linear-gradient(135deg, ${bg} 50%, ${primary} 50%)` }}
                />
                {d.title}
              </button>
            );
          })}
        </NavPill>
        <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-white/10" />
        <button
          type="button"
          onClick={() => setDark((v) => !v)}
          aria-pressed={dark}
          aria-label={dark ? "Showing dark mode" : "Showing light mode"}
          className="label inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-white/60 transition-colors hover:text-white"
        >
          {dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
          {dark ? "Dark" : "Light"}
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 shadow-[0_40px_120px_-40px_rgb(86_175_248/0.45)]">
        <div className="overflow-hidden rounded-xl">
          <div className="flex items-center gap-2 bg-[#0b1020] px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="label ml-3 truncate text-white/40 normal-case tracking-normal">
              localhost:3000 · wearing {current.title} · {previewLabel(name).toLowerCase()}
            </span>
          </div>
          <div key={name} data-design={name} className={dark ? "dark" : "light"}>
            <DemoApp design={name} />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:text-left">
        <CommandButton command={`npx drapeui apply ${name}`} />
        <p className="max-w-md text-sm text-white/50">
          {current.description}{" "}
          <Link href={`/designs/${name}`} className="text-white underline underline-offset-4">
            See {current.title}
          </Link>
        </p>
      </div>
    </div>
  );
}
