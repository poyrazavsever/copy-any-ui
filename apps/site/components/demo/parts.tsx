"use client";

import { Check, Loader2 } from "lucide-react";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ data */

export type Page = "overview" | "customers" | "settings";

export const PAGES: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "customers", label: "Customers" },
  { key: "settings", label: "Settings" },
];

export const stats = [
  { label: "Revenue", value: "$48,210", delta: "+12.4%", progress: 72 },
  { label: "Active users", value: "3,842", delta: "+5.1%", progress: 58 },
  { label: "Churn", value: "1.9%", delta: "-0.3%", progress: 19 },
  { label: "Orders", value: "1,284", delta: "+8.2%", progress: 64 },
];

export const bars = [40, 52, 48, 61, 70, 66, 78, 84];
export const line = [22, 30, 27, 38, 35, 46, 44, 52, 58, 55, 66, 74];

export const customers = [
  { name: "Ada Lovelace", email: "ada@analytical.io", plan: "Team", mrr: "$480", status: "Active" },
  { name: "Grace Hopper", email: "grace@cobol.dev", plan: "Pro", mrr: "$120", status: "Active" },
  { name: "Alan Turing", email: "alan@enigma.uk", plan: "Team", mrr: "$480", status: "Trial" },
  {
    name: "Katherine Johnson",
    email: "kj@orbit.space",
    plan: "Pro",
    mrr: "$120",
    status: "Active",
  },
  { name: "Linus Torvalds", email: "linus@kernel.org", plan: "Free", mrr: "$0", status: "Paused" },
];

export const activity = [
  { time: "09:42", text: "Ada upgraded to Team" },
  { time: "09:17", text: "Invoice #1042 paid" },
  { time: "08:55", text: "New sign-up from Lisbon" },
  { time: "08:30", text: "Weekly report sent" },
];

export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

/** The stagger index every entering element reads. */
export const at = (i: number) => ({ "--drape-index": i }) as CSSProperties;

/* ------------------------------------------------------------- feedback */

export const NotifyContext = createContext<(text: string) => void>(() => {});
export const NotifyProvider = NotifyContext.Provider;

/**
 * The button that shows a design's motion best: press it and it squashes by the design's press
 * scale, spins while it works, lands on a check, and a toast slides into the corner.
 */
export function ActionButton({
  children,
  done = "Done",
  toast,
  className,
  variant,
  size,
}: {
  children: ReactNode;
  done?: string;
  toast: string;
  className?: string;
  variant?: "default" | "secondary" | "outline";
  size?: "sm" | "default";
}) {
  const notify = useContext(NotifyContext);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  return (
    <Button
      variant={variant}
      size={size}
      aria-live="polite"
      className={cn("drape-press drape-action", className)}
      data-state={state}
      onClick={() => {
        if (state !== "idle") return;
        setState("busy");
        setTimeout(() => {
          setState("done");
          notify(toast);
          setTimeout(() => setState("idle"), 1600);
        }, 900);
      }}
    >
      <span key={state} className="drape-swap inline-flex items-center gap-1.5">
        {state === "busy" ? <Loader2 className="animate-spin" /> : null}
        {state === "done" ? <Check /> : null}
        {state === "done" ? done : children}
      </span>
    </Button>
  );
}

/* ------------------------------------------------------------ navigation */

/**
 * A row (or column) of page links with one indicator that slides to the active one, on the
 * design's spring. The indicator is measured, so it fits any label in any font.
 */
export function Nav({
  page,
  onPage,
  vertical = false,
  variant = "pill",
  className,
}: {
  page: Page;
  onPage: (p: Page) => void;
  vertical?: boolean;
  variant?: "pill" | "underline";
  className?: string;
}) {
  const refs = useRef<Partial<Record<Page, HTMLButtonElement | null>>>({});
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[page];
      if (el) setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    measure();
    // Webfonts change label widths after the first paint.
    document.fonts?.ready.then(measure);
  }, [page]);
  return (
    <nav
      className={cn(
        "relative flex",
        vertical ? "flex-col gap-0.5" : "items-center gap-1",
        variant === "pill" && !vertical && "rounded-lg bg-muted p-1",
        className,
      )}
    >
      {box ? (
        <span
          aria-hidden
          className={cn(
            "drape-indicator absolute",
            variant === "pill" ? "rounded-md bg-background shadow-sm" : "h-0.5 bg-foreground",
            vertical && "bg-muted shadow-none",
          )}
          style={
            variant === "underline"
              ? { left: box.x, top: box.y + box.h - 2, width: box.w }
              : { left: box.x, top: box.y, width: box.w, height: box.h }
          }
        />
      ) : null}
      {PAGES.map((p) => (
        <button
          key={p.key}
          ref={(el) => {
            refs.current[p.key] = el;
          }}
          type="button"
          aria-current={p.key === page ? "page" : undefined}
          onClick={() => onPage(p.key)}
          className={cn(
            "drape-press relative z-10 rounded-md text-sm whitespace-nowrap transition-colors",
            vertical ? "px-3 py-2 text-left" : "px-3 py-1.5",
            p.key === page ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            variant === "underline" && "px-0 py-2 not-first:ml-5",
          )}
        >
          {p.label}
        </button>
      ))}
    </nav>
  );
}

/* ---------------------------------------------------------------- charts */

/** Bars that grow from the baseline one after another. */
export function Bars({ className, values = bars }: { className?: string; values?: number[] }) {
  return (
    <div className={cn("flex h-32 items-end gap-2", className)} aria-hidden>
      {values.map((h, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of bars
          key={i}
          className="drape-grow flex-1 rounded-t-[min(var(--radius),6px)] bg-chart-1"
          style={{ height: `${h}%`, opacity: 0.45 + i * 0.07, ...at(i) }}
        />
      ))}
    </div>
  );
}

/** A line that draws itself in, with a soft area under it. */
export function LineChart({ className, area = true }: { className?: string; area?: boolean }) {
  const w = 300;
  const h = 100;
  const max = Math.max(...line);
  const pts = line.map((v, i) => [(i / (line.length - 1)) * w, h - (v / max) * (h - 8)]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={cn("h-32 w-full overflow-visible", className)}
      aria-hidden
    >
      {area ? (
        <path d={`${d} L${w} ${h} L0 ${h} Z`} className="drape-fade fill-chart-1 opacity-15" />
      ) : null}
      <path
        d={d}
        className="drape-draw fill-none stroke-chart-1"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** A ring that fills to `value` percent. */
export function Ring({ value, label }: { value: number; label: string }) {
  return (
    <div className="relative grid size-24 place-items-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r="15.5" className="fill-none stroke-muted" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          pathLength={100}
          className="drape-ring fill-none stroke-primary"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ "--ring-value": value } as CSSProperties}
        />
      </svg>
      <span className="font-heading text-lg font-semibold">{label}</span>
    </div>
  );
}

/* ---------------------------------------------------------------- tables */

export function StatusDot({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "Active" && "bg-primary",
          status === "Trial" && "bg-chart-2",
          status === "Paused" && "bg-muted-foreground",
        )}
      />
      {status}
    </span>
  );
}

/** The customers, as rows that enter one after another. */
export function CustomerRows({ dense = false, mono = false }: { dense?: boolean; mono?: boolean }) {
  return (
    <table className={cn("w-full text-left text-sm", mono && "font-mono text-xs")}>
      <thead className="text-xs text-muted-foreground">
        <tr className="border-b">
          <th className={cn("font-medium", dense ? "py-1.5" : "py-2.5")}>Name</th>
          <th className="hidden font-medium @xl:table-cell">Email</th>
          <th className="font-medium">Plan</th>
          <th className="text-right font-medium">MRR</th>
          <th className="hidden pl-4 font-medium @md:table-cell">Status</th>
        </tr>
      </thead>
      <tbody>
        {customers.map((c, i) => (
          <tr key={c.email} className="drape-enter border-b last:border-0" style={at(i)}>
            <td className={cn("font-medium", dense ? "py-1.5" : "py-3")}>{c.name}</td>
            <td className="hidden text-muted-foreground @xl:table-cell">{c.email}</td>
            <td>{c.plan}</td>
            <td className="text-right tabular-nums">{c.mrr}</td>
            <td className="hidden pl-4 @md:table-cell">
              <StatusDot status={c.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* -------------------------------------------------------------- settings */

export function SettingsFields() {
  return (
    <div className="grid gap-4 text-sm">
      <Tabs defaultValue="email">
        <TabsList>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="push">Push</TabsTrigger>
        </TabsList>
        <TabsContent value="email" className="mt-3 grid gap-3">
          <Label className="justify-between font-normal">
            Weekly summary <Switch defaultChecked />
          </Label>
          <Label className="justify-between font-normal">
            Product news <Switch />
          </Label>
        </TabsContent>
        <TabsContent value="push" className="mt-3 grid gap-3">
          <Label className="justify-between font-normal">
            New orders <Switch defaultChecked />
          </Label>
        </TabsContent>
      </Tabs>
      <Label className="font-normal">
        <Checkbox defaultChecked /> Send me a copy
      </Label>
    </div>
  );
}
