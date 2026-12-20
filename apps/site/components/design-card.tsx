import Link from "next/link";
import { DemoApp } from "@/components/demo-app";
import { previewLabel } from "@/lib/design-layouts";
import type { Design } from "@/lib/designs";

/**
 * A still picture of the demo app wearing one design, in its own layout and its own mode. The app
 * is laid out at desktop width and zoomed down, so the thumbnail shows what a visitor gets.
 */
export function DesignThumb({ design }: { design: Design }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-lg" inert>
      <div
        data-design={design.name}
        className={`${design.base} absolute inset-0 bg-background`}
        style={{ zoom: 0.4 }}
      >
        <DemoApp design={design.name} static />
      </div>
    </div>
  );
}

export function DesignCard({ design }: { design: Design }) {
  const swatches = design.colors.slice(0, 8);
  return (
    <Link
      href={`/designs/${design.name}`}
      className="group block overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] p-1.5 transition-[border-color,background-color] hover:border-white/25 hover:bg-white/[0.04] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <DesignThumb design={design} />
      <div className="flex items-center gap-3 px-3 pt-3 pb-2">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] text-white">{design.title}</p>
          <p className="label truncate text-white/45">
            {previewLabel(design.name)} ·{" "}
            {[design.fonts.heading ?? design.fonts.sans, design.fonts.sans]
              .filter((f, i, a) => f && a.indexOf(f) === i)
              .join(" + ")}
          </p>
        </div>
        <div className="flex -space-x-1">
          {swatches.map((c) => (
            <span
              key={c.token}
              className="size-4 rounded-full ring-2 ring-[var(--ink)]"
              style={{ background: c.hex }}
            />
          ))}
        </div>
      </div>
    </Link>
  );
}
