"use client";

import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  ChevronsUpDown,
  CircleHelp,
  Download,
  Home,
  Package,
  Plus,
  Search,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { type CSSProperties, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Ledger: a payments dashboard in the manner of Stripe's. A fixed sidebar and search bar; only
 * the content scrolls. Numbers in navy ink, links and the one primary action in violet-blue.
 */

const NAV: Array<{ key: Page | null; label: string; icon: typeof Home }> = [
  { key: "overview", label: "Home", icon: Home },
  { key: null, label: "Balances", icon: Wallet },
  { key: null, label: "Transactions", icon: ArrowLeftRight },
  { key: "customers", label: "Customers", icon: Users },
  { key: null, label: "Product catalog", icon: Package },
];

const CUSTOMERS = [
  {
    name: "Ada Lovelace",
    email: "ada@analytical.io",
    card: "Visa",
    last4: "4242",
    created: "Mar 4, 2:12 PM",
    spend: "$4,820.00",
  },
  {
    name: "Grace Hopper",
    email: "grace@cobol.dev",
    card: "Mastercard",
    last4: "5100",
    created: "Mar 3, 9:40 AM",
    spend: "$1,240.00",
  },
  {
    name: "Alan Turing",
    email: "alan@enigma.uk",
    card: "Amex",
    last4: "0005",
    created: "Mar 3, 8:02 AM",
    spend: "$980.50",
  },
  {
    name: "Katherine Johnson",
    email: "kj@orbit.space",
    card: "Visa",
    last4: "1881",
    created: "Mar 1, 6:15 PM",
    spend: "$3,115.00",
  },
  {
    name: "Linus Torvalds",
    email: "linus@kernel.org",
    card: "Visa",
    last4: "0077",
    created: "Feb 28, 11:30 AM",
    spend: "$0.00",
  },
  {
    name: "Margaret Hamilton",
    email: "margaret@apollo.gov",
    card: "Mastercard",
    last4: "4444",
    created: "Feb 27, 4:48 PM",
    spend: "$2,402.75",
  },
  {
    name: "Tim Berners-Lee",
    email: "tim@w3.org",
    card: "Visa",
    last4: "1993",
    created: "Feb 25, 10:05 AM",
    spend: "$615.00",
  },
];

const FILTERS = ["All", "Top customers", "First-time", "Repeat"];

/** Today against yesterday, hour by hour: Stripe's first chart. */
const TODAY = [0, 2, 3, 3, 6, 9, 14, 18, 22, 27, 31, 35];
const YESTERDAY = [
  0, 1, 3, 5, 7, 9, 12, 15, 17, 19, 23, 26, 29, 31, 33, 36, 38, 41, 42, 44, 45, 46, 47, 48,
];

const METRICS = [
  {
    label: "Gross volume",
    value: "$48,210.40",
    delta: "+14.2%",
    up: true,
    spark: [3, 4, 4, 6, 5, 7, 8, 9],
  },
  {
    label: "Net volume",
    value: "$46,318.12",
    delta: "+13.8%",
    up: true,
    spark: [3, 3, 5, 5, 6, 6, 8, 8],
  },
  {
    label: "New customers",
    value: "312",
    delta: "+6.1%",
    up: true,
    spark: [4, 5, 4, 6, 6, 5, 7, 7],
  },
  {
    label: "Successful payments",
    value: "1,284",
    delta: "+8.2%",
    up: true,
    spark: [5, 5, 6, 6, 7, 7, 7, 8],
  },
  {
    label: "Failed payments",
    value: "23",
    delta: "-12.0%",
    up: false,
    spark: [6, 5, 6, 4, 4, 3, 3, 2],
  },
  { label: "Disputes", value: "2", delta: "0.0%", up: null, spark: [2, 2, 3, 2, 2, 2, 2, 2] },
];

function path(values: number[], max: number, w: number, h: number, steps: number) {
  return values
    .map(
      (v, i) =>
        `${i ? "L" : "M"}${((i / (steps - 1)) * w).toFixed(1)} ${(h - (v / max) * h).toFixed(1)}`,
    )
    .join(" ");
}

function TodayChart() {
  const w = 600;
  const h = 140;
  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          className="h-36 w-full overflow-visible"
          aria-hidden
        >
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={0}
              x2={w}
              y1={(h / 3) * i}
              y2={(h / 3) * i}
              className="stroke-border"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path
            d={path(YESTERDAY, 50, w, h, 24)}
            className="fill-none stroke-muted-foreground/40"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={path(TODAY, 50, w, h, 24)}
            className="drape-draw fill-none stroke-primary"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="drape-fade absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-4 ring-primary/15"
          style={{ left: `${(11 / 23) * 100}%`, top: `${100 - (35 / 50) * 100}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
        <span>12:00 AM</span>
        <span>Now, 11:00 AM</span>
        <span>11:59 PM</span>
      </div>
    </div>
  );
}

function Spark({ values, up }: { values: number[]; up: boolean | null }) {
  const w = 80;
  const h = 24;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-6 w-20" aria-hidden>
      <path
        d={path(values, 10, w, h, values.length)}
        className={cn(
          "fill-none",
          up === false ? "stroke-destructive" : up ? "stroke-primary" : "stroke-muted-foreground",
        )}
        strokeWidth={1.5}
      />
    </svg>
  );
}

function Overview() {
  return (
    <div className="grid gap-8">
      <section className="drape-enter" style={at(0)}>
        <h2 className="text-xl font-semibold tracking-tight">Today</h2>
        <div className="mt-4 grid gap-6 @3xl:grid-cols-[1fr_13rem]">
          <div>
            <div className="flex flex-wrap gap-x-10 gap-y-3">
              <div>
                <button
                  type="button"
                  className="flex items-center gap-1 text-sm text-muted-foreground"
                >
                  Gross volume <ChevronDown className="size-3.5" />
                </button>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">$3,528.20</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Yesterday</p>
                <p className="mt-0.5 text-lg tabular-nums text-muted-foreground">$2,964.12</p>
              </div>
            </div>
            <div className="mt-4">
              <TodayChart />
            </div>
          </div>
          <div className="grid content-start gap-5 @3xl:border-l @3xl:pl-6">
            <div>
              <p className="text-sm text-muted-foreground">USD balance</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">$12,418.63</p>
              <button type="button" className="text-sm font-medium text-primary">
                View
              </button>
            </div>
            <div className="border-t pt-5">
              <p className="text-sm text-muted-foreground">Payouts</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums">$8,200.00</p>
              <p className="text-sm text-muted-foreground">Expected tomorrow</p>
            </div>
          </div>
        </div>
      </section>

      <section className="drape-enter" style={at(1)}>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">Your overview</h2>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="rounded-[var(--radius-sm)] border px-2 py-1">Last 7 days</span>
            <span className="text-muted-foreground">compared to previous period</span>
          </div>
        </div>
        <div className="mt-4 grid overflow-hidden rounded-[var(--radius-lg)] border @xl:grid-cols-2 @3xl:grid-cols-3">
          {METRICS.map((m, i) => (
            <div
              key={m.label}
              className="drape-enter -mt-px -ml-px border-t border-l p-4"
              style={at(i + 2)}
            >
              <p className="truncate text-sm text-muted-foreground">{m.label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{m.value}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs font-medium tabular-nums",
                    m.up === true && "bg-primary/10 text-primary",
                    m.up === false && "bg-destructive/10 text-destructive",
                    m.up === null && "bg-muted text-muted-foreground",
                  )}
                >
                  {m.delta}
                </span>
                <Spark values={m.spark} up={m.up} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function CardBrand({ card }: { card: string }) {
  return (
    <span className="inline-grid h-4 w-6 place-items-center rounded-[3px] border bg-background text-[8px] font-bold tracking-tight text-foreground/70">
      {card === "Mastercard" ? "MC" : card === "Amex" ? "AX" : "VISA"}
    </span>
  );
}

function Customers() {
  const [filter, setFilter] = useState("All");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const all = picked.size === CUSTOMERS.length;
  const toggle = (email: string) =>
    setPicked((s) => {
      const n = new Set(s);
      n.has(email) ? n.delete(email) : n.add(email);
      return n;
    });

  return (
    <div className="drape-enter">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold tracking-tight">Customers</h2>
        <div className="ml-auto flex gap-2">
          <ActionButton
            variant="outline"
            size="sm"
            toast="customers.csv downloaded"
            done="Exported"
          >
            <Download /> Export
          </ActionButton>
          <Button size="sm" className="drape-press">
            <Plus /> Add customer
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={f === filter}
            className={cn(
              "drape-press rounded-[var(--radius-sm)] border px-2.5 py-1 text-left text-xs transition-colors",
              f === filter
                ? "border-primary bg-primary/[0.06] text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="block">{f}</span>
            <span className="block text-sm font-semibold text-foreground tabular-nums">
              {f === "All"
                ? "1,284"
                : f === "Top customers"
                  ? "86"
                  : f === "First-time"
                    ? "312"
                    : "972"}
            </span>
          </button>
        ))}
      </div>

      <div className="relative mt-5">
        {picked.size ? (
          <div className="drape-swap absolute inset-x-0 -top-1 z-10 flex h-9 items-center gap-3 rounded-[var(--radius-sm)] bg-foreground px-3 text-sm text-background">
            {picked.size} selected
            <button type="button" className="ml-auto opacity-80 hover:opacity-100">
              Email
            </button>
            <button
              type="button"
              className="opacity-80 hover:opacity-100"
              onClick={() => setPicked(new Set())}
            >
              Clear
            </button>
          </div>
        ) : null}
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-muted-foreground">
              <th className="w-8 py-2 font-normal">
                <Checkbox
                  aria-label="Select all"
                  checked={all}
                  onCheckedChange={() =>
                    setPicked(all ? new Set() : new Set(CUSTOMERS.map((c) => c.email)))
                  }
                />
              </th>
              <th className="py-2 font-medium">Customer</th>
              <th className="hidden py-2 font-medium @2xl:table-cell">Default payment method</th>
              <th className="hidden py-2 font-medium @3xl:table-cell">Created</th>
              <th className="py-2 text-right font-medium">Total spend</th>
            </tr>
          </thead>
          <tbody>
            {CUSTOMERS.map((c, i) => (
              <tr
                key={c.email}
                className={cn(
                  "drape-enter border-b transition-colors hover:bg-muted/50",
                  picked.has(c.email) && "bg-primary/[0.04]",
                )}
                style={at(i)}
              >
                <td className="py-2.5">
                  <Checkbox
                    aria-label={`Select ${c.name}`}
                    checked={picked.has(c.email)}
                    onCheckedChange={() => toggle(c.email)}
                  />
                </td>
                <td className="py-2.5">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email}</p>
                </td>
                <td className="hidden py-2.5 @2xl:table-cell">
                  <span className="inline-flex items-center gap-2">
                    <CardBrand card={c.card} />
                    <span className="tabular-nums text-muted-foreground">•••• {c.last4}</span>
                  </span>
                </td>
                <td className="hidden py-2.5 text-muted-foreground tabular-nums @3xl:table-cell">
                  {c.created}
                </td>
                <td className="py-2.5 text-right font-medium tabular-nums">{c.spend}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">
            Showing <span className="font-medium text-foreground">1–7</span> of 1,284
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" className="drape-press">
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

const EMAILS = [
  {
    id: "successful",
    label: "Successful payments",
    hint: "A receipt for every charge that goes through.",
    on: true,
  },
  { id: "refunds", label: "Refunds", hint: "When you or a customer refunds a payment.", on: true },
  {
    id: "failed",
    label: "Failed payments",
    hint: "When a charge is declined, with the reason.",
    on: false,
  },
];

function SettingsPage() {
  const [descriptor, setDescriptor] = useState("ACME");
  return (
    <div className="drape-enter">
      <h2 className="text-xl font-semibold tracking-tight">Business settings</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        How Acme appears to customers, and what we email you.
      </p>

      <div className="mt-6 divide-y border-y">
        <section className="grid gap-4 py-6 @3xl:grid-cols-[13rem_1fr] @3xl:gap-8">
          <div>
            <h3 className="text-sm font-semibold">Public details</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Shown on receipts and the checkout page.
            </p>
          </div>
          <div className="grid max-w-md gap-4">
            <Field id="ledger-name" label="Business name">
              <Input id="ledger-name" defaultValue="Acme Inc." />
            </Field>
            <Field id="ledger-email" label="Support email">
              <Input id="ledger-email" type="email" defaultValue="support@acme.com" />
            </Field>
            <Field
              id="ledger-descriptor"
              label="Statement descriptor"
              hint={`Appears on card statements. ${descriptor.length}/22 characters.`}
            >
              <Input
                id="ledger-descriptor"
                value={descriptor}
                maxLength={22}
                onChange={(e) => setDescriptor(e.target.value.toUpperCase())}
                className="font-mono"
              />
            </Field>
          </div>
        </section>

        <section className="grid gap-4 py-6 @3xl:grid-cols-[13rem_1fr] @3xl:gap-8">
          <div>
            <h3 className="text-sm font-semibold">Email notifications</h3>
            <p className="mt-1 text-sm text-muted-foreground">Sent to the account owner.</p>
          </div>
          <div className="grid max-w-md gap-4">
            {EMAILS.map((e) => (
              <div key={e.id} className="flex gap-3">
                <Checkbox id={`ledger-${e.id}`} defaultChecked={e.on} className="mt-0.5" />
                <div>
                  <Label htmlFor={`ledger-${e.id}`}>{e.label}</Label>
                  <p className="text-sm text-muted-foreground">{e.hint}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" className="drape-press">
          Cancel
        </Button>
        <ActionButton toast="Settings saved" done="Saved">
          Save
        </ActionButton>
      </div>
    </div>
  );
}

export function LedgerShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  const items = [...NAV, { key: "settings" as Page, label: "Settings", icon: Settings }];
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr] @3xl:grid-cols-[13.5rem_1fr] @3xl:grid-rows-1">
      <aside className="flex items-center gap-2 overflow-x-auto border-b px-3 py-2 @3xl:flex-col @3xl:items-stretch @3xl:gap-0 @3xl:overflow-visible @3xl:border-r @3xl:border-b-0 @3xl:bg-muted/40 @3xl:py-3">
        <button
          type="button"
          className="flex shrink-0 items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-sm font-semibold hover:bg-muted @3xl:mb-3"
        >
          <span className="grid size-5 place-items-center rounded-[4px] bg-primary text-[10px] font-bold text-primary-foreground">
            A
          </span>
          Acme Inc.
          <ChevronsUpDown className="ml-auto hidden size-3.5 text-muted-foreground @3xl:block" />
        </button>
        {items.map((n) => {
          const on = n.key === page;
          const Icon = n.icon;
          return (
            <button
              key={n.label}
              type="button"
              onClick={() => n.key && onPage(n.key)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-sm transition-colors",
                on ? "font-medium text-primary" : "text-foreground/80 hover:bg-muted",
                !n.key && "hidden @3xl:flex",
                n.key === "settings" && "@3xl:mt-auto",
              )}
            >
              <Icon className={cn("size-4", on ? "text-primary" : "text-muted-foreground")} />
              {n.label}
            </button>
          );
        })}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-col">
        <header className="flex items-center gap-3 border-b px-5 py-2.5">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search"
              placeholder="Search"
              className="h-8 border-transparent bg-muted/60 pl-8! text-sm shadow-none"
            />
          </div>
          <div className="ml-auto flex items-center gap-1 text-muted-foreground">
            <Button variant="ghost" size="icon-sm" aria-label="Help">
              <CircleHelp />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications">
              <Bell />
            </Button>
          </div>
        </header>
        <main
          className="min-h-0 flex-1 overflow-y-auto px-5 py-6 @3xl:px-8"
          style={{ scrollbarWidth: "thin" } as CSSProperties}
        >
          <div key={page} className="drape-page">
            {page === "overview" ? (
              <Overview />
            ) : page === "customers" ? (
              <Customers />
            ) : (
              <SettingsPage />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
