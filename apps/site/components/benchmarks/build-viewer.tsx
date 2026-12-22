"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Build } from "@/lib/benchmarks";
import { cn } from "@/lib/utils";

const choice =
  "label min-h-11 rounded-md px-3.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sky)]";

/** The finished pages, whole. Pick a build, then scroll inside the frame. */
export function BuildViewer({ builds, title }: { builds: Build[]; title: string }) {
  const [key, setKey] = useState(builds[0]?.key);
  const [size, setSize] = useState<"desktop" | "phone">("desktop");
  const frame = useRef<HTMLElement>(null);
  const build = builds.find((b) => b.key === key) ?? builds[0];
  if (!build) return null;
  const image = build[size];

  const pick = (next: () => void) => {
    next();
    frame.current?.scrollTo({ top: 0 });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex min-w-0 flex-wrap gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
          <legend className="sr-only">Which build</legend>
          {builds.map((b) => (
            <button
              key={b.key}
              type="button"
              aria-pressed={b.key === build.key}
              onClick={() => pick(() => setKey(b.key))}
              className={cn(
                choice,
                b.key === build.key
                  ? "bg-white text-[var(--ink)]"
                  : "text-white/65 hover:bg-white/10 hover:text-white",
              )}
            >
              {b.name}
            </button>
          ))}
        </fieldset>
        <fieldset className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
          <legend className="sr-only">Screen</legend>
          {(["desktop", "phone"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === size}
              onClick={() => pick(() => setSize(s))}
              className={cn(
                choice,
                s === size
                  ? "bg-white/15 text-white"
                  : "text-white/65 hover:bg-white/10 hover:text-white",
              )}
            >
              {s}
            </button>
          ))}
        </fieldset>
      </div>
      <p className="mt-4 text-white/60">
        {build.setup} Scroll inside the picture to see all of it.
      </p>
      <section
        ref={frame}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must be reachable by keyboard
        tabIndex={0}
        aria-label={`${title}, ${build.name}, ${size}`}
        className={cn(
          "mx-auto mt-4 h-[min(78svh,50rem)] overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sky)]",
          size === "phone" && "max-w-[23.5rem]",
        )}
      >
        <Image
          key={image.src}
          src={image.src}
          width={image.width}
          height={image.height}
          alt={`The whole page of the ${title.toLowerCase()} site: ${build.name}, on a ${size} screen.`}
          className="h-auto w-full"
          unoptimized
          loading="eager"
        />
      </section>
    </div>
  );
}
