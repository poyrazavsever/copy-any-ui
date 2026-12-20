"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface Feature {
  title: string;
  body: string;
}

/** A side list of what changes: one row open at a time, opened on hover, focus or click. */
export function FeatureList({ features }: { features: Feature[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="divide-y divide-black/10 border-y border-black/10">
      {features.map((f, i) => {
        const on = i === open;
        return (
          <li key={f.title}>
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              onFocus={() => setOpen(i)}
              className={cn(
                "relative grid w-full gap-2 py-4 pr-2 pl-4 text-left transition-colors",
                on ? "text-[var(--ink)]" : "text-black/45 hover:text-black/70",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-0 bottom-0 left-0 w-px origin-top bg-[var(--ink)] transition-transform duration-[var(--dui-duration-slow)] ease-[var(--dui-ease-out)]",
                  on ? "scale-y-100" : "scale-y-0",
                )}
              />
              <span className="label">{f.title}</span>
              <span
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-[var(--dui-duration-slow)] ease-[var(--dui-ease-out)]",
                  on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <span className="overflow-hidden font-mono text-xs leading-5 text-black/60">
                  {f.body}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
