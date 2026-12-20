import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Design } from "@/lib/designs";

/** A small sample of real components wearing one design, for the gallery grid. */
export function DesignSample({ design, mode }: { design: Design; mode: "light" | "dark" }) {
  return (
    <div data-design={design.name} className={`${mode} bg-background p-5 text-foreground`}>
      <div className="flex items-center gap-2">
        <Badge>New</Badge>
        <Badge variant="secondary">{design.motion.preset}</Badge>
      </div>
      <p className="mt-3 font-heading text-xl font-semibold">{design.title}</p>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{design.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" tabIndex={-1}>
          Get started
        </Button>
        <Button size="sm" variant="outline" tabIndex={-1}>
          Docs
        </Button>
      </div>
    </div>
  );
}

export function DesignCard({ design }: { design: Design }) {
  const swatches = design.colors.slice(0, 8);
  return (
    <Link
      href={`/designs/${design.name}`}
      className="group block overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="pointer-events-none grid grid-cols-2 border-b" aria-hidden>
        <DesignSample design={design} mode="light" />
        <DesignSample design={design} mode="dark" />
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{design.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {[design.fonts.heading ?? design.fonts.sans, design.fonts.sans]
              .filter((f, i, a) => f && a.indexOf(f) === i)
              .join(" + ")}
          </p>
        </div>
        <div className="flex -space-x-1">
          {swatches.map((c) => (
            <span
              key={c.token}
              className="size-4 rounded-full ring-2 ring-card"
              style={{ background: c.hex }}
            />
          ))}
        </div>
      </div>
    </Link>
  );
}
