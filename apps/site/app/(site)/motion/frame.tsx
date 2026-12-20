/** A stand-in product screen built from theme tokens, so it follows every design. */
export function Frame({ label = "Dashboard" }: { label?: string }) {
  return (
    <div className="overflow-hidden rounded-[calc(var(--radius)*1.5)] border bg-card shadow-xl">
      <div className="flex items-center gap-1.5 border-b px-4 py-3">
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ml-3 text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="grid grid-cols-3 gap-3 p-5">
        {["Revenue", "Users", "Churn"].map((k) => (
          <div key={k} className="rounded-lg bg-muted p-3">
            <div className="text-xs text-muted-foreground">{k}</div>
            <div className="mt-1 h-5 w-16 rounded bg-primary/70" />
          </div>
        ))}
        <div className="col-span-3 flex h-40 items-end gap-2 rounded-lg bg-muted p-3">
          {[40, 65, 50, 80, 72, 95, 60, 88].map((h, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static bars
            <div key={i} className="flex-1 rounded-t bg-primary" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
