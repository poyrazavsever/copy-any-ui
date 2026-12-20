"use client";

import { Check, Copy, Pause, Play, RotateCcw, Search, ShieldCheck, Trash2 } from "lucide-react";
import {
  type CSSProperties,
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { BulkBar } from "@/components/motion/bulk-bar";
import { CellFlash } from "@/components/motion/cell-flash";
import { NumberRoll } from "@/components/motion/number-roll";
import { type PageDirection, PageSkeleton, PageSlide } from "@/components/motion/page-slide";
import { PresenceRow, usePresence } from "@/components/motion/presence-rows";
import { RowChevron, RowDetails } from "@/components/motion/row-details";
import { ScrollShadow } from "@/components/motion/scroll-shadow";
import {
  ariaSort,
  SortButton,
  type SortDirection,
  useFlipRows,
} from "@/components/motion/sort-rows";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

/* ---------- shared look ---------- */

const frame =
  "relative w-full overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs";
const head =
  "grid h-10 items-center gap-4 border-b bg-muted/50 px-4 text-xs font-medium text-muted-foreground";
const row =
  "grid h-12 items-center gap-4 border-b px-4 text-sm transition-colors hover:bg-muted/40";
const num = "text-right tabular-nums";
/** Rows that fold away keep their height on a box inside each cell (see PresenceRow). */
const prow = "grid gap-4 border-b px-4 text-sm transition-colors hover:bg-muted/40";
const cellBox = "flex h-12 items-center";
const usd = (n: number, cents = true) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(n);

type Tone = "green" | "amber" | "red" | "blue" | "grey";
const TONES: Record<Tone, string> = {
  green: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  amber: "bg-amber-500/12 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  red: "bg-red-500/10 text-red-700 dark:bg-red-400/10 dark:text-red-300",
  blue: "bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  grey: "bg-muted text-muted-foreground",
};

function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

const AVATAR = [
  "bg-[oklch(0.86_0.06_250)] text-[oklch(0.35_0.1_250)] dark:bg-[oklch(0.38_0.08_250)] dark:text-[oklch(0.9_0.04_250)]",
  "bg-[oklch(0.88_0.07_150)] text-[oklch(0.36_0.09_150)] dark:bg-[oklch(0.38_0.07_150)] dark:text-[oklch(0.9_0.05_150)]",
  "bg-[oklch(0.88_0.07_60)] text-[oklch(0.4_0.09_60)] dark:bg-[oklch(0.4_0.07_60)] dark:text-[oklch(0.92_0.05_60)]",
  "bg-[oklch(0.87_0.06_330)] text-[oklch(0.38_0.1_330)] dark:bg-[oklch(0.38_0.07_330)] dark:text-[oklch(0.9_0.04_330)]",
  "bg-[oklch(0.88_0.05_200)] text-[oklch(0.36_0.08_200)] dark:bg-[oklch(0.38_0.06_200)] dark:text-[oklch(0.9_0.04_200)]",
];

function Avatar({ name, i }: { name: string; i: number }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.7rem] font-semibold ${AVATAR[i % AVATAR.length]}`}
    >
      {initials}
    </span>
  );
}

/** The card a demo sits in: a title bar, the table, and a line of help underneath. */
function Shell({
  title,
  actions,
  children,
  note,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full min-w-0 max-w-3xl gap-3">
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading text-base font-semibold">{title}</h3>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

/* ---------- 1. sort ---------- */

interface Invoice {
  id: string;
  customer: string;
  email: string;
  issued: string;
  issuedLabel: string;
  status: "Paid" | "Open" | "Overdue";
  amount: number;
}

const INVOICES: Invoice[] = [
  {
    id: "INV-2041",
    customer: "Harbor & Pine",
    email: "billing@harborpine.co",
    issued: "2026-03-04",
    issuedLabel: "Mar 4",
    status: "Paid",
    amount: 4280,
  },
  {
    id: "INV-2042",
    customer: "Lumen Dental",
    email: "accounts@lumendental.com",
    issued: "2026-03-06",
    issuedLabel: "Mar 6",
    status: "Open",
    amount: 960,
  },
  {
    id: "INV-2043",
    customer: "Okafor Studio",
    email: "ada@okafor.studio",
    issued: "2026-03-09",
    issuedLabel: "Mar 9",
    status: "Overdue",
    amount: 12450,
  },
  {
    id: "INV-2044",
    customer: "Brightwater Co-op",
    email: "finance@brightwater.coop",
    issued: "2026-03-11",
    issuedLabel: "Mar 11",
    status: "Paid",
    amount: 2175.5,
  },
  {
    id: "INV-2045",
    customer: "Vela Logistics",
    email: "ap@velalogistics.com",
    issued: "2026-03-14",
    issuedLabel: "Mar 14",
    status: "Open",
    amount: 7820,
  },
  {
    id: "INV-2046",
    customer: "Cask & Barrel",
    email: "hello@caskbarrel.bar",
    issued: "2026-03-17",
    issuedLabel: "Mar 17",
    status: "Paid",
    amount: 540,
  },
  {
    id: "INV-2047",
    customer: "Northfield Clinic",
    email: "billing@northfield.health",
    issued: "2026-03-19",
    issuedLabel: "Mar 19",
    status: "Overdue",
    amount: 3310.25,
  },
];

const STATUS_TONE: Record<Invoice["status"], Tone> = {
  Paid: "green",
  Open: "blue",
  Overdue: "red",
};
type SortKey = "customer" | "issued" | "amount" | "status";

export function SortDemo() {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "issued",
    dir: "desc",
  });
  const body = useRef<HTMLTableSectionElement>(null);
  const rows = useMemo(() => {
    const out = [...INVOICES].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const c =
        typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return c === 0 ? a.id.localeCompare(b.id) : c;
    });
    return sort.dir === "asc" ? out : out.reverse();
  }, [sort]);
  const capture = useFlipRows(body, `${sort.key}-${sort.dir}`);

  const by =
    (key: SortKey, first: "asc" | "desc" = "asc") =>
    () => {
      capture();
      setSort((s) =>
        s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: first },
      );
    };
  const dir = (key: SortKey): SortDirection => (sort.key === key ? sort.dir : null);
  const cols = "grid-cols-[5.5rem_minmax(9rem,1fr)_4.5rem_6rem_7rem]";

  return (
    <Shell
      title="Invoices · March"
      note="Sort by customer, date, status or amount. Press the same header again to reverse."
    >
      <div className={frame}>
        <div className="overflow-x-auto">
          <table aria-label="Invoices" className="block w-full min-w-[580px]">
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th className="text-left font-medium">Invoice</th>
                <th aria-sort={ariaSort(dir("customer"))} className="text-left font-medium">
                  <SortButton
                    label="Customer"
                    direction={dir("customer")}
                    onSort={by("customer")}
                  />
                </th>
                <th aria-sort={ariaSort(dir("issued"))} className="text-left font-medium">
                  <SortButton
                    label="Issued"
                    direction={dir("issued")}
                    onSort={by("issued", "desc")}
                  />
                </th>
                <th aria-sort={ariaSort(dir("status"))} className="text-left font-medium">
                  <SortButton label="Status" direction={dir("status")} onSort={by("status")} />
                </th>
                <th aria-sort={ariaSort(dir("amount"))} className="text-right font-medium">
                  <SortButton
                    label="Amount"
                    direction={dir("amount")}
                    onSort={by("amount", "desc")}
                    align="end"
                  />
                </th>
              </tr>
            </thead>
            <tbody ref={body} className="relative block">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  data-flip-key={r.id}
                  className={`${row} ${cols} relative bg-card last:border-b-0`}
                >
                  <td className="font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="min-w-0">
                    <span className="block truncate font-medium">{r.customer}</span>
                    <span className="block truncate text-xs text-muted-foreground">{r.email}</span>
                  </td>
                  <td className="tabular-nums text-muted-foreground">{r.issuedLabel}</td>
                  <td>
                    <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                  </td>
                  <td className={`${num} font-medium`}>{usd(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 2. expand ---------- */

interface Deploy {
  id: string;
  message: string;
  branch: string;
  env: "Production" | "Preview";
  state: "Ready" | "Error" | "Canceled";
  duration: string;
  age: string;
  author: string;
  hash: string;
  steps: [string, number][];
  error?: string;
}

const DEPLOYS: Deploy[] = [
  {
    id: "d1",
    message: "Cache product images at the edge",
    branch: "main",
    env: "Production",
    state: "Ready",
    duration: "1m 24s",
    age: "8m ago",
    author: "Mira Castell",
    hash: "a41f9c2",
    steps: [
      ["Install", 18],
      ["Build", 52],
      ["Upload", 11],
      ["Assign domains", 3],
    ],
  },
  {
    id: "d2",
    message: "Checkout: show tax before the last step",
    branch: "feat/tax-preview",
    env: "Preview",
    state: "Error",
    duration: "47s",
    age: "26m ago",
    author: "Tomás Reyes",
    hash: "7be03d1",
    steps: [
      ["Install", 17],
      ["Build", 30],
    ],
    error: "Type error in checkout/summary.tsx:88 — 'rate' is possibly undefined.",
  },
  {
    id: "d3",
    message: "Bump image library to 4.2",
    branch: "deps/images-4.2",
    env: "Preview",
    state: "Ready",
    duration: "1m 09s",
    age: "1h ago",
    author: "Ines Achterberg",
    hash: "c09e7a4",
    steps: [
      ["Install", 24],
      ["Build", 35],
      ["Upload", 8],
      ["Assign domains", 2],
    ],
  },
  {
    id: "d4",
    message: "Rename plans page to pricing",
    branch: "main",
    env: "Production",
    state: "Canceled",
    duration: "12s",
    age: "3h ago",
    author: "Mira Castell",
    hash: "2d5b81f",
    steps: [["Install", 12]],
  },
];

const DEPLOY_TONE: Record<Deploy["state"], Tone> = {
  Ready: "green",
  Error: "red",
  Canceled: "grey",
};

function CopyHash({ hash }: { hash: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        navigator.clipboard?.writeText(hash).catch(() => {});
        setCopied(true);
      }}
    >
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : "Copy commit"}
    </Button>
  );
}

export function ExpandDemo() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(["d2"]));
  const base = useId();
  const cols = "grid-cols-[minmax(13rem,1fr)_7rem_5.5rem_5rem]";
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <Shell
      title="Deployments"
      note="Click a row to open its build summary. Several can be open at once."
    >
      <div className={frame}>
        <div className="overflow-x-auto">
          <table aria-label="Deployments" className="block w-full min-w-[540px]">
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th className="pl-6 font-medium text-left">Commit</th>
                <th className="text-left font-medium">Status</th>
                <th className="text-right font-medium">Duration</th>
                <th className="text-right font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="block">
              {DEPLOYS.map((d) => {
                const isOpen = open.has(d.id);
                const id = `${base}-${d.id}`;
                const total = d.steps.reduce((t, [, s]) => t + s, 0);
                const tint = `transition-colors ${isOpen ? "bg-muted/30" : ""}`;
                return (
                  <Fragment key={d.id}>
                    <tr
                      className={`relative grid text-sm ${cols} gap-x-4 px-4 ${tint} ${isOpen ? "" : "hover:bg-muted/40"}`}
                    >
                      <td className="flex h-14 min-w-0 items-center">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={id}
                          onClick={() => toggle(d.id)}
                          className="flex min-w-0 items-center gap-2 text-left outline-none after:absolute after:inset-x-0 after:top-0 after:h-14 focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring/60"
                        >
                          <RowChevron open={isOpen} className="size-4 text-muted-foreground" />
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{d.message}</span>
                            <span className="block truncate font-mono text-xs text-muted-foreground">
                              {d.branch} · {d.env}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="flex items-center">
                        <Badge tone={DEPLOY_TONE[d.state]}>{d.state}</Badge>
                      </td>
                      <td className={`${num} flex items-center justify-end`}>{d.duration}</td>
                      <td className="flex items-center justify-end text-muted-foreground">
                        {d.age}
                      </td>
                    </tr>
                    <tr className={`block border-b px-4 last:border-b-0 ${tint}`}>
                      <td colSpan={4} className="block">
                        <RowDetails open={isOpen} id={id} className="pb-4 pl-6">
                          <div className="grid gap-3 rounded-lg border bg-card p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                              <span>
                                <span className="font-medium text-foreground">{d.author}</span>{" "}
                                pushed <span className="font-mono">{d.hash}</span>
                              </span>
                              <span className="tabular-nums">{total}s of build time</span>
                            </div>
                            <ol className="grid gap-1.5">
                              {d.steps.map(([step, s], i) => {
                                const failed = d.state === "Error" && i === d.steps.length - 1;
                                return (
                                  <li
                                    key={step}
                                    className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-xs"
                                  >
                                    <span
                                      className={failed ? "text-red-600 dark:text-red-400" : ""}
                                    >
                                      {step}
                                    </span>
                                    <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                                      <span
                                        className={`block h-full rounded-full ${failed ? "bg-red-500" : "bg-foreground/60"}`}
                                        style={{ width: `${Math.round((s / total) * 100)}%` }}
                                      />
                                    </span>
                                    <span className={`${num} text-muted-foreground`}>{s}s</span>
                                  </li>
                                );
                              })}
                            </ol>
                            {d.error && (
                              <p className="rounded-md bg-red-500/8 px-2.5 py-2 font-mono text-xs text-red-700 dark:text-red-300">
                                {d.error}
                              </p>
                            )}
                            <div>
                              <CopyHash hash={d.hash} />
                            </div>
                          </div>
                        </RowDetails>
                      </td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 3. select + bulk bar ---------- */

interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Guest";
  teams: number;
  active: string;
}

const MEMBERS: Member[] = [
  {
    id: "m1",
    name: "Aylin Kaya",
    email: "aylin@fieldnote.app",
    role: "Owner",
    teams: 6,
    active: "Now",
  },
  {
    id: "m2",
    name: "Jonah Whitlock",
    email: "jonah@fieldnote.app",
    role: "Admin",
    teams: 4,
    active: "12m ago",
  },
  {
    id: "m3",
    name: "Priya Raman",
    email: "priya@fieldnote.app",
    role: "Member",
    teams: 3,
    active: "1h ago",
  },
  {
    id: "m4",
    name: "Samuel Osei",
    email: "sam@fieldnote.app",
    role: "Member",
    teams: 2,
    active: "Yesterday",
  },
  {
    id: "m5",
    name: "Lea Brandt",
    email: "lea@fieldnote.app",
    role: "Member",
    teams: 5,
    active: "2d ago",
  },
  {
    id: "m6",
    name: "Diego Marín",
    email: "diego@contractors.io",
    role: "Guest",
    teams: 1,
    active: "6d ago",
  },
];

export function SelectDemo() {
  const [members, setMembers] = useState(MEMBERS);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const allBox = useRef<HTMLTableCellElement>(null);
  const shown = usePresence(members, (m) => m.id);
  const cols = "grid-cols-[1.25rem_minmax(12rem,1fr)_5.5rem_3.5rem_5.5rem]";
  const all = members.length > 0 && members.every((m) => selected.has(m.id));
  const some = !all && members.some((m) => selected.has(m.id));

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });

  return (
    <Shell
      title="Workspace members"
      actions={
        members.length < MEMBERS.length && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMembers(MEMBERS);
              setSelected(new Set());
            }}
          >
            <RotateCcw />
            Restore members
          </Button>
        )
      }
      note="Tick a few rows. The bar rises with the count; Make admin changes their role, Remove folds the rows away."
    >
      <div className={frame}>
        <div className="overflow-x-auto">
          <table aria-label="Workspace members" className="block w-full min-w-[560px]">
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th ref={allBox} className="flex items-center">
                  <Checkbox
                    aria-label="Select all members"
                    checked={all}
                    indeterminate={some}
                    onCheckedChange={(on) =>
                      setSelected(on ? new Set(members.map((m) => m.id)) : new Set())
                    }
                  />
                </th>
                <th className="text-left font-medium">Member</th>
                <th className="text-left font-medium">Role</th>
                <th className="text-right font-medium">Teams</th>
                <th className="text-right font-medium">Last active</th>
              </tr>
            </thead>
            <tbody className="block">
              {shown.map(({ item: m, key, state }) => {
                const on = selected.has(m.id);
                return (
                  <PresenceRow
                    key={key}
                    as="tr"
                    state={state}
                    aria-selected={on}
                    className={`${prow} ${cols} ${on ? "bg-primary/[0.06] hover:bg-primary/[0.09]" : ""}`}
                  >
                    <td>
                      <div className={cellBox}>
                        <Checkbox
                          aria-label={`Select ${m.name}`}
                          checked={on}
                          onCheckedChange={(v) => toggle(m.id, v)}
                        />
                      </div>
                    </td>
                    <td className="min-w-0">
                      <div className={`${cellBox} gap-2.5`}>
                        <Avatar name={m.name} i={Number(m.id.slice(1))} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{m.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {m.email}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className={cellBox}>
                        <CellFlash value={m.role} tone="saved">
                          {m.role}
                        </CellFlash>
                      </div>
                    </td>
                    <td>
                      <div className={`${cellBox} justify-end tabular-nums`}>{m.teams}</div>
                    </td>
                    <td>
                      <div className={`${cellBox} justify-end text-muted-foreground`}>
                        {m.active}
                      </div>
                    </td>
                  </PresenceRow>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex h-14 items-center px-4 text-xs text-muted-foreground">
          {members.length} members · 2 pending invites
        </div>
        <BulkBar
          count={selected.size}
          noun="member"
          onClear={() => setSelected(new Set())}
          returnFocus={() => allBox.current?.querySelector<HTMLElement>('[role="checkbox"]')}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMembers((ms) =>
                ms.map((m) =>
                  selected.has(m.id) && m.role !== "Owner" ? { ...m, role: "Admin" } : m,
                ),
              );
            }}
          >
            <ShieldCheck />
            <span className="max-sm:sr-only">Make admin</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
            onClick={() => {
              setMembers((ms) => ms.filter((m) => !selected.has(m.id)));
              setSelected(new Set());
            }}
          >
            <Trash2 />
            <span className="max-sm:sr-only">Remove</span>
          </Button>
        </BulkBar>
      </div>
    </Shell>
  );
}

/* ---------- 4. inline edit ---------- */

interface Product {
  sku: string;
  name: string;
  stock: number;
  price: number;
}

const PRODUCTS: Product[] = [
  { sku: "MUG-012", name: "Stoneware mug, oat", stock: 148, price: 24 },
  { sku: "TEA-204", name: "Smoked lapsang, 100 g", stock: 62, price: 14.5 },
  { sku: "KTL-310", name: "Gooseneck kettle", stock: 9, price: 89 },
  { sku: "CUP-041", name: "Glass cup, set of 4", stock: 37, price: 32 },
  { sku: "FLT-118", name: "Paper filters, 100", stock: 410, price: 6.75 },
];

function EditableCell({
  value,
  label,
  onSave,
  format,
  integer,
}: {
  value: number;
  label: string;
  onSave: (n: number) => void;
  format: (n: number) => string;
  integer?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [saves, setSaves] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const errorId = useId();
  const parsed = Number(draft.replace(/[$,\s]/g, ""));
  const valid =
    draft.trim() !== "" &&
    Number.isFinite(parsed) &&
    parsed >= 0 &&
    (!integer || Number.isInteger(parsed));

  const close = (commit: boolean) => {
    if (closing.current) return;
    if (commit && !valid) return;
    closing.current = true;
    setEditing(false);
    requestAnimationFrame(() => {
      button.current?.focus();
      closing.current = false;
    });
    if (!commit || parsed === value) return;
    setSaving(true);
    setTimeout(() => {
      onSave(parsed);
      setSaving(false);
      setSaves((s) => s + 1);
    }, 450);
  };

  if (editing) {
    return (
      <span className="relative block">
        <input
          // biome-ignore lint/a11y/noAutofocus: the field opens because the person asked to edit it
          autoFocus
          aria-label={label}
          aria-invalid={!valid}
          aria-describedby={valid ? undefined : errorId}
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => close(valid)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") close(true);
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              close(false);
            }
          }}
          className="h-8 w-full rounded-md border bg-background px-2 text-right text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-red-500 aria-invalid:ring-red-500/25"
        />
        {!valid && (
          <span id={errorId} className="sr-only">
            {integer ? "Enter a whole number" : "Enter an amount"}
          </span>
        )}
      </span>
    );
  }
  return (
    <button
      ref={button}
      type="button"
      aria-label={`${label}: ${format(value)}. Edit`}
      onClick={() => {
        setDraft(String(value));
        setEditing(true);
      }}
      className={`flex h-8 w-full items-center justify-end rounded-md px-2 tabular-nums outline-none transition-[background-color,opacity] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 ${saving ? "opacity-50" : ""}`}
    >
      <CellFlash value={saves} tone="saved">
        {format(value)}
      </CellFlash>
    </button>
  );
}

export function EditDemo() {
  const [products, setProducts] = useState(PRODUCTS);
  const cols = "grid-cols-[5rem_minmax(10rem,1fr)_5.5rem_6.5rem_7rem]";
  const total = products.reduce((t, p) => t + p.stock * p.price, 0);
  const update = (sku: string, patch: Partial<Product>) =>
    setProducts((ps) => ps.map((p) => (p.sku === sku ? { ...p, ...patch } : p)));

  return (
    <Shell
      title="Inventory"
      note="Click a stock count or a price to edit it. Enter or clicking away saves, Esc cancels. Stock takes whole numbers only."
    >
      <div className={frame}>
        <div className="overflow-x-auto">
          <table aria-label="Inventory" className="block w-full min-w-[580px]">
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th className="text-left font-medium">SKU</th>
                <th className="text-left font-medium">Product</th>
                <th className="text-right font-medium">In stock</th>
                <th className="text-right font-medium">Unit price</th>
                <th className="text-right font-medium">Stock value</th>
              </tr>
            </thead>
            <tbody className="block">
              {products.map((p) => (
                <tr key={p.sku} className={`${row} ${cols} hover:bg-transparent`}>
                  <td className="font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="truncate font-medium">{p.name}</td>
                  <td className="-mx-2">
                    <EditableCell
                      value={p.stock}
                      integer
                      label={`Stock for ${p.name}`}
                      format={(n) => n.toLocaleString("en-US")}
                      onSave={(stock) => update(p.sku, { stock })}
                    />
                  </td>
                  <td className="-mx-2">
                    <EditableCell
                      value={p.price}
                      label={`Price for ${p.name}`}
                      format={(n) => usd(n)}
                      onSave={(price) => update(p.sku, { price })}
                    />
                  </td>
                  <td
                    className={`${num} ${p.stock < 10 ? "text-amber-700 dark:text-amber-300" : ""}`}
                  >
                    <NumberRoll
                      value={p.stock * p.price}
                      format={{ style: "currency", currency: "USD" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex h-11 items-center justify-between border-t bg-muted/30 px-4 text-sm">
          <span className="text-muted-foreground">Total on hand</span>
          <span className="font-semibold tabular-nums">
            <NumberRoll value={total} format={{ style: "currency", currency: "USD" }} />
          </span>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 5. live ---------- */

interface Service {
  id: string;
  name: string;
  region: string;
  status: "Healthy" | "Degraded" | "Deploying";
  rpm: number;
  p95: number;
  errors: number;
}

const SERVICES: Service[] = [
  {
    id: "s1",
    name: "api-gateway",
    region: "eu-west",
    status: "Healthy",
    rpm: 18420,
    p95: 142,
    errors: 0.12,
  },
  {
    id: "s2",
    name: "checkout",
    region: "eu-west",
    status: "Healthy",
    rpm: 2310,
    p95: 318,
    errors: 0.4,
  },
  {
    id: "s3",
    name: "search",
    region: "us-east",
    status: "Degraded",
    rpm: 9875,
    p95: 812,
    errors: 2.31,
  },
  {
    id: "s4",
    name: "media-resize",
    region: "us-east",
    status: "Healthy",
    rpm: 4402,
    p95: 96,
    errors: 0.05,
  },
  {
    id: "s5",
    name: "notifications",
    region: "ap-south",
    status: "Healthy",
    rpm: 1268,
    p95: 205,
    errors: 0.21,
  },
];

const SERVICE_TONE: Record<Service["status"], Tone> = {
  Healthy: "green",
  Degraded: "amber",
  Deploying: "blue",
};
const jitter = (n: number, spread: number) => n * (1 + (Math.random() * 2 - 1) * spread);

export function LiveDemo() {
  const [services, setServices] = useState(SERVICES);
  const [running, setRunning] = useState(true);
  const cols = "grid-cols-[minmax(9rem,1fr)_6.5rem_6rem_5rem_4.5rem]";

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setServices((list) =>
        list.map((s, i) => {
          if (Math.random() < 0.45) return s;
          const base = SERVICES[i];
          let status = s.status;
          if (status === "Deploying") status = "Healthy";
          else if (Math.random() < 0.08) status = "Deploying";
          else if (status === "Degraded" && Math.random() < 0.3) status = "Healthy";
          else if (status === "Healthy" && Math.random() < 0.05) status = "Degraded";
          // Each value wanders around its usual level; a degraded service runs slow and failing.
          const bad = status === "Degraded";
          const toward = (now: number, usual: number) => now * 0.7 + usual * 0.3;
          return {
            ...s,
            status,
            rpm: Math.round(jitter(toward(s.rpm, base.rpm), 0.05)),
            p95: Math.round(jitter(toward(s.p95, base.p95 * (bad ? 2.4 : 1)), 0.1)),
            errors: Math.round(jitter(toward(s.errors, bad ? 2.4 : 0.2), 0.25) * 100) / 100,
          };
        }),
      );
    }, 1600);
    return () => clearInterval(t);
  }, [running]);

  return (
    <Shell
      title="Services"
      actions={
        <>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden
              className={`size-2 rounded-full ${running ? "bg-emerald-500 motion-safe:animate-pulse" : "bg-muted-foreground/40"}`}
            />
            {running ? "Live" : "Paused"}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRunning((r) => !r)}
            aria-pressed={!running}
          >
            {running ? <Pause /> : <Play />}
            {running ? "Pause" : "Resume"}
          </Button>
        </>
      }
      note="Every second or so a few numbers change. Each changed cell tints for a moment: green for better, red for worse. Request counts roll to their new value."
    >
      <div className={frame}>
        <div className="overflow-x-auto">
          <table aria-label="Services" className="block w-full min-w-[560px]">
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th className="text-left font-medium">Service</th>
                <th className="text-left font-medium">Status</th>
                <th className="text-right font-medium">Req / min</th>
                <th className="text-right font-medium">p95</th>
                <th className="text-right font-medium">Errors</th>
              </tr>
            </thead>
            <tbody className="block">
              {services.map((s) => {
                return (
                  <tr key={s.id} className={`${row} ${cols}`}>
                    <td className="min-w-0">
                      <span className="block truncate font-mono text-[0.8rem] font-medium">
                        {s.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">{s.region}</span>
                    </td>
                    <td>
                      <CellFlash
                        value={s.status}
                        tone={
                          s.status === "Degraded"
                            ? "down"
                            : s.status === "Deploying"
                              ? "saved"
                              : "up"
                        }
                      >
                        <Badge tone={SERVICE_TONE[s.status]}>{s.status}</Badge>
                      </CellFlash>
                    </td>
                    <td className={num}>
                      <CellFlash value={s.rpm}>
                        <NumberRoll value={s.rpm} />
                      </CellFlash>
                    </td>
                    <td className={num}>
                      <CellFlash value={s.p95} invert>
                        <span className={s.p95 > 500 ? "text-amber-700 dark:text-amber-300" : ""}>
                          {s.p95} ms
                        </span>
                      </CellFlash>
                    </td>
                    <td className={num}>
                      <CellFlash value={s.errors} invert>
                        {s.errors.toFixed(2)}%
                      </CellFlash>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 6. filter ---------- */

interface Order {
  id: string;
  customer: string;
  date: string;
  items: number;
  status: "Paid" | "Pending" | "Refunded";
  total: number;
}

const ORDERS: Order[] = [
  { id: "#4821", customer: "Elif Demir", date: "Dec 18", items: 3, status: "Paid", total: 128 },
  {
    id: "#4820",
    customer: "Marcus Lindqvist",
    date: "Dec 18",
    items: 1,
    status: "Pending",
    total: 46.5,
  },
  { id: "#4819", customer: "Hana Sato", date: "Dec 17", items: 5, status: "Paid", total: 312.4 },
  { id: "#4818", customer: "Kofi Mensah", date: "Dec 17", items: 2, status: "Refunded", total: 89 },
  { id: "#4817", customer: "Clara Vidal", date: "Dec 16", items: 4, status: "Paid", total: 204 },
  { id: "#4816", customer: "Ravi Iyer", date: "Dec 16", items: 1, status: "Pending", total: 19.99 },
  { id: "#4815", customer: "Nora Fitzgerald", date: "Dec 15", items: 2, status: "Paid", total: 74 },
  {
    id: "#4814",
    customer: "Mateo Rossi",
    date: "Dec 15",
    items: 6,
    status: "Refunded",
    total: 410.2,
  },
  { id: "#4813", customer: "Yara Haddad", date: "Dec 14", items: 3, status: "Pending", total: 151 },
];

const ORDER_TONE: Record<Order["status"], Tone> = {
  Paid: "green",
  Pending: "amber",
  Refunded: "grey",
};
const FILTERS = ["All", "Paid", "Pending", "Refunded"] as const;
type Filter = (typeof FILTERS)[number];
type OrderRow = Order | { id: "empty" };

export function FilterDemo() {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const searchId = useId();
  const cols = "grid-cols-[4rem_minmax(9rem,1fr)_4rem_3.5rem_6rem_5.5rem]";
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ORDERS.filter(
      (o) =>
        (filter === "All" || o.status === filter) &&
        (!q || o.customer.toLowerCase().includes(q) || o.id.includes(q)),
    );
  }, [filter, query]);
  const list = useMemo<OrderRow[]>(() => (matches.length ? matches : [{ id: "empty" }]), [matches]);
  const shown = usePresence(list, (o) => o.id);
  const counts = (f: Filter) =>
    f === "All" ? ORDERS.length : ORDERS.filter((o) => o.status === f).length;

  return (
    <Shell title="Orders">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={searchId} className="relative min-w-0 flex-1 basis-48">
          <span className="sr-only">Search orders</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Customer or order number"
            className="h-8 w-full rounded-lg border bg-background pr-2 pl-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </label>
        <fieldset className="flex flex-wrap gap-1">
          <legend className="sr-only">Status</legend>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {f}
              <span className="tabular-nums opacity-60">{counts(f)}</span>
            </button>
          ))}
        </fieldset>
      </div>
      <div className={frame}>
        <div className="overflow-x-auto">
          <table aria-label="Orders" className="block w-full min-w-[580px]">
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th className="text-left font-medium">Order</th>
                <th className="text-left font-medium">Customer</th>
                <th className="text-left font-medium">Date</th>
                <th className="text-right font-medium">Items</th>
                <th className="text-left font-medium">Status</th>
                <th className="text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="block">
              {shown.map(({ item: o, key, state }) =>
                "customer" in o ? (
                  <PresenceRow key={key} as="tr" state={state} className={`${prow} ${cols}`}>
                    <td>
                      <div className={`${cellBox} font-mono text-xs text-muted-foreground`}>
                        {o.id}
                      </div>
                    </td>
                    <td className="min-w-0">
                      <div className={`${cellBox} font-medium`}>
                        <span className="truncate">{o.customer}</span>
                      </div>
                    </td>
                    <td>
                      <div className={`${cellBox} text-muted-foreground`}>{o.date}</div>
                    </td>
                    <td>
                      <div className={`${cellBox} justify-end tabular-nums`}>{o.items}</div>
                    </td>
                    <td>
                      <div className={cellBox}>
                        <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge>
                      </div>
                    </td>
                    <td>
                      <div className={`${cellBox} justify-end font-medium tabular-nums`}>
                        {usd(o.total)}
                      </div>
                    </td>
                  </PresenceRow>
                ) : (
                  <PresenceRow
                    key={key}
                    as="tr"
                    state={state}
                    className="grid grid-cols-1 border-b"
                  >
                    <td colSpan={6}>
                      <div className="grid justify-items-center gap-2 px-4 py-8 text-center text-sm">
                        <span className="font-medium">No orders match</span>
                        <span className="text-muted-foreground">
                          Try another name, or clear the filters.
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setQuery("");
                            setFilter("All");
                          }}
                        >
                          Clear filters
                        </Button>
                      </div>
                    </td>
                  </PresenceRow>
                ),
              )}
            </tbody>
          </table>
        </div>
        <div
          className="-mt-px flex h-11 items-center border-t bg-card px-4 text-xs text-muted-foreground"
          aria-live="polite"
        >
          <span>
            Showing <NumberRoll value={matches.length} className="font-medium text-foreground" /> of{" "}
            {ORDERS.length} orders
          </span>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 7. pagination ---------- */

const PAYEES = [
  ["Greenline Grocers", "Groceries", -64.18],
  ["Salary · Northpass Ltd", "Income", 3820],
  ["Metro card top-up", "Transport", -40],
  ["Corner Bakery", "Eating out", -8.6],
  ["Riverside Electric", "Bills", -92.4],
  ["Refund · Atlas Outdoor", "Shopping", 59.99],
  ["Pilates Loft", "Health", -35],
  ["Bookshop on Vine", "Shopping", -22.5],
  ["Water utility", "Bills", -31.8],
  ["Lunch · Noodle Bar", "Eating out", -14.2],
  ["Transfer from savings", "Transfer", 250],
] as const;
const DAYS = [
  "Dec 21",
  "Dec 20",
  "Dec 19",
  "Dec 18",
  "Dec 17",
  "Dec 16",
  "Dec 15",
  "Dec 14",
  "Dec 13",
  "Dec 12",
  "Dec 11",
  "Dec 10",
  "Dec 9",
  "Dec 8",
];
const TRANSACTIONS = Array.from({ length: 42 }, (_, i) => {
  const [payee, category, base] = PAYEES[(i * 7) % PAYEES.length];
  const amount = base > 1000 ? base : Math.round(base * (1 + ((i * 37) % 9) / 40) * 100) / 100;
  return { id: `t${i}`, date: DAYS[Math.floor(i / 3)], payee, category, amount };
});
const PER_PAGE = 6;
const PAGES = Math.ceil(TRANSACTIONS.length / PER_PAGE);

export function PaginationDemo() {
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dir, setDir] = useState<PageDirection>("none");
  const request = useRef(0);
  const cols = "grid-cols-[4rem_minmax(10rem,1fr)_6.5rem_6.5rem]";
  const rowCls = `grid h-12 items-center gap-4 border-b px-4 last:border-b-0 ${cols}`;

  const go = (next: number) => {
    if (next < 0 || next >= PAGES || next === page) return;
    const id = ++request.current;
    setDir(next > page ? "next" : "prev");
    setPage(next);
    setLoading(true);
    setTimeout(() => {
      if (request.current === id) setLoading(false);
    }, 500);
  };

  const rows = TRANSACTIONS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const from = page * PER_PAGE + 1;
  const to = Math.min(TRANSACTIONS.length, from + PER_PAGE - 1);

  return (
    <Shell
      title="Transactions"
      note="Move between pages. The page waits half a second for its rows, holding their height, then slides in from the side you went."
    >
      <div className={frame}>
        <div className="overflow-x-auto">
          <table
            aria-label="Transactions"
            className="block w-full min-w-[480px] overflow-hidden"
            aria-busy={loading}
          >
            <thead className="block">
              <tr className={`${head} ${cols}`}>
                <th className="text-left font-medium">Date</th>
                <th className="text-left font-medium">Description</th>
                <th className="text-left font-medium">Category</th>
                <th className="text-right font-medium">Amount</th>
              </tr>
            </thead>
            {loading ? (
              <PageSkeleton
                as="tbody"
                className="block"
                rows={PER_PAGE}
                rowClassName={rowCls}
                widths={["80%", "70%", "75%", "70%"]}
                cellClassNames={["", "", "", "justify-end"]}
              />
            ) : (
              <PageSlide as="tbody" className="block" pageKey={page} direction={dir}>
                {rows.map((t) => (
                  <tr key={t.id} className={`${rowCls} text-sm`}>
                    <td className="tabular-nums text-muted-foreground">{t.date}</td>
                    <td className="truncate font-medium">{t.payee}</td>
                    <td className="truncate text-muted-foreground">{t.category}</td>
                    <td
                      className={`${num} font-medium ${t.amount > 0 ? "text-emerald-700 dark:text-emerald-300" : ""}`}
                    >
                      {t.amount > 0 ? "+" : "−"}
                      {usd(Math.abs(t.amount))}
                    </td>
                  </tr>
                ))}
              </PageSlide>
            )}
          </table>
        </div>
        <nav
          aria-label="Pages"
          className="flex h-12 items-center justify-between gap-2 border-t bg-muted/30 px-3 text-xs"
        >
          <span className="text-muted-foreground tabular-nums">
            {from}–{to} of {TRANSACTIONS.length}
            <span className="sr-only" aria-live="polite">
              {loading ? `Loading page ${page + 1}` : `Page ${page + 1} of ${PAGES}`}
            </span>
          </span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => go(page - 1)} disabled={page === 0}>
              Previous
            </Button>
            <span className="hidden items-center gap-0.5 sm:flex">
              {Array.from({ length: PAGES }, (_, p) => (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: page numbers are their own identity
                  key={p}
                  type="button"
                  aria-current={p === page ? "page" : undefined}
                  aria-label={`Page ${p + 1}`}
                  onClick={() => go(p)}
                  className="grid size-7 place-items-center rounded-md tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none aria-[current=page]:bg-foreground aria-[current=page]:text-background"
                >
                  {p + 1}
                </button>
              ))}
            </span>
            <span className="px-1 text-muted-foreground tabular-nums sm:hidden">
              {page + 1} / {PAGES}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => go(page + 1)}
              disabled={page === PAGES - 1}
            >
              Next
            </Button>
          </div>
        </nav>
      </div>
    </Shell>
  );
}

/* ---------- 8. columns ---------- */

const COLUMNS = [
  { key: "plan", label: "Plan", width: 6.5, align: "left" },
  { key: "seats", label: "Seats", width: 4.5, align: "right" },
  { key: "mrr", label: "MRR", width: 6, align: "right" },
  { key: "region", label: "Region", width: 7, align: "left" },
  { key: "joined", label: "Joined", width: 6.5, align: "right" },
] as const;
type ColKey = (typeof COLUMNS)[number]["key"];

const ACCOUNTS: ({ name: string; domain: string } & Record<ColKey, string>)[] = [
  {
    name: "Quarry Labs",
    domain: "quarrylabs.io",
    plan: "Scale",
    seats: "84",
    mrr: "$4,620",
    region: "Frankfurt",
    joined: "Feb 2023",
  },
  {
    name: "Tidewater Health",
    domain: "tidewater.health",
    plan: "Business",
    seats: "36",
    mrr: "$1,980",
    region: "Virginia",
    joined: "Jun 2024",
  },
  {
    name: "Saffron & Salt",
    domain: "saffronsalt.com",
    plan: "Starter",
    seats: "5",
    mrr: "$95",
    region: "Mumbai",
    joined: "Oct 2025",
  },
  {
    name: "Kilnworks",
    domain: "kilnworks.co",
    plan: "Business",
    seats: "22",
    mrr: "$1,210",
    region: "Dublin",
    joined: "Jan 2025",
  },
  {
    name: "Polar Freight",
    domain: "polarfreight.no",
    plan: "Scale",
    seats: "140",
    mrr: "$7,700",
    region: "Stockholm",
    joined: "Aug 2022",
  },
];

export function ColumnsDemo() {
  const [visible, setVisible] = useState<Record<ColKey, boolean>>({
    plan: true,
    seats: true,
    mrr: true,
    region: false,
    joined: false,
  });
  const template = [
    "minmax(11rem, 1fr)",
    ...COLUMNS.map((c) => (visible[c.key] ? `${c.width}rem` : "0rem")),
  ].join(" ");
  const minWidth = `${11 + COLUMNS.reduce((t, c) => t + (visible[c.key] ? c.width : 0), 0) + 1}rem`;
  const gridStyle = { gridTemplateColumns: template } as CSSProperties;
  const anim =
    "transition-[grid-template-columns] duration-[calc(var(--dui-duration-slow,400ms)*1.1)] ease-[var(--dui-ease-in-out,cubic-bezier(0.65,0,0.35,1))] motion-reduce:transition-none";

  const cell = (c: (typeof COLUMNS)[number], content: ReactNode, Cell: "td" | "th") => (
    <Cell
      key={c.key}
      aria-hidden={!visible[c.key] || undefined}
      className={`min-w-0 overflow-hidden whitespace-nowrap text-left font-[inherit] transition-opacity duration-[var(--dui-duration-base,200ms)] motion-reduce:transition-none ${visible[c.key] ? "opacity-100 delay-100" : "opacity-0"}`}
    >
      <span className={`block px-3 ${c.align === "right" ? "text-right tabular-nums" : ""}`}>
        {content}
      </span>
    </Cell>
  );

  return (
    <Shell title="Accounts">
      <fieldset className="flex flex-wrap items-center gap-1.5">
        <legend className="sr-only">Columns</legend>
        <span aria-hidden className="mr-1 text-xs text-muted-foreground">
          Columns
        </span>
        {COLUMNS.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={visible[c.key]}
            onClick={() => setVisible((v) => ({ ...v, [c.key]: !v[c.key] }))}
            className="group inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            <span
              aria-hidden
              className="grid size-3.5 place-items-center rounded-[4px] border transition-colors group-aria-pressed:border-foreground group-aria-pressed:bg-foreground group-aria-pressed:text-background"
            >
              <Check className="size-2.5 scale-50 opacity-0 transition-[opacity,scale] duration-150 group-aria-pressed:scale-100 group-aria-pressed:opacity-100" />
            </span>
            {c.label}
          </button>
        ))}
      </fieldset>
      <div className={frame}>
        <div className="overflow-x-auto">
          <table
            aria-label="Accounts"
            className="block w-full transition-[min-width] duration-[calc(var(--dui-duration-slow,400ms)*1.1)] ease-[var(--dui-ease-in-out,cubic-bezier(0.65,0,0.35,1))] motion-reduce:transition-none"
            style={{ minWidth }}
          >
            <thead className="block">
              <tr
                style={gridStyle}
                className={`grid h-10 items-center border-b bg-muted/50 px-1 text-xs font-medium text-muted-foreground ${anim}`}
              >
                <th className="px-3 font-medium text-left">Account</th>
                {COLUMNS.map((c) => cell(c, c.label, "th"))}
              </tr>
            </thead>
            <tbody className="block">
              {ACCOUNTS.map((a, i) => (
                <tr
                  key={a.name}
                  style={gridStyle}
                  className={`grid h-12 items-center border-b px-1 text-sm last:border-b-0 hover:bg-muted/40 ${anim}`}
                >
                  <td className="flex min-w-0 items-center gap-2.5 px-3">
                    <Avatar name={a.name} i={i + 1} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{a.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {a.domain}
                      </span>
                    </span>
                  </td>
                  {COLUMNS.map((c) =>
                    cell(
                      c,
                      c.key === "plan" ? (
                        <Badge
                          tone={
                            a.plan === "Scale" ? "blue" : a.plan === "Business" ? "green" : "grey"
                          }
                        >
                          {a.plan}
                        </Badge>
                      ) : c.key === "region" || c.key === "joined" ? (
                        <span className="text-muted-foreground">{a[c.key]}</span>
                      ) : (
                        a[c.key]
                      ),
                      "td",
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 9. sticky header and column ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PROJECTS = [
  "storefront-web",
  "storefront-api",
  "admin-console",
  "image-proxy",
  "search-indexer",
  "mail-worker",
  "billing-sync",
  "docs-site",
  "mobile-bff",
  "analytics-ingest",
  "status-page",
  "auth-service",
  "feature-flags",
  "export-jobs",
];
const USAGE = PROJECTS.map((name, p) => {
  const base = 40 + ((p * 53) % 170);
  const months = MONTHS.map(
    (_, m) => Math.round((base * (1 + m * 0.045) + ((p * 31 + m * 17) % 23)) * 10) / 10,
  );
  return { name, months, total: Math.round(months.reduce((t, v) => t + v, 0) * 10) / 10 };
});
const k = (n: number) => `${n.toFixed(1)}k`;

export function StickyDemo() {
  const cols = "grid-cols-[10.5rem_repeat(12,4.75rem)_5.5rem]";
  const cellBg = "bg-card group-hover:bg-muted";
  return (
    <Shell
      title="Requests by project, 2026"
      note="Scroll sideways and down. The project names and the month row stay put; their shadows only appear once something has slid under them."
    >
      <div className={frame}>
        <ScrollShadow label="Requests by project and month" className="max-h-[22rem]">
          <table
            aria-label="Requests by project and month"
            className="block w-max min-w-full text-sm"
          >
            <thead data-sticky-head className="block">
              <tr className={`grid h-10 items-center border-b bg-muted ${cols}`}>
                <th
                  data-sticky-col
                  className="flex h-full items-center bg-muted px-4 text-xs font-medium text-muted-foreground"
                >
                  Project
                </th>
                {MONTHS.map((m) => (
                  <th key={m} className="px-3 text-right text-xs font-medium text-muted-foreground">
                    {m}
                  </th>
                ))}
                <th className="px-4 text-right text-xs font-medium text-foreground">Total</th>
              </tr>
            </thead>
            <tbody className="block">
              {USAGE.map((u) => (
                <tr
                  key={u.name}
                  className={`group grid h-11 items-center border-b last:border-b-0 hover:bg-muted ${cols}`}
                >
                  <th
                    scope="row"
                    data-sticky-col
                    className={`flex h-full items-center px-4 text-left font-mono text-[0.8rem] font-medium ${cellBg}`}
                  >
                    {u.name}
                  </th>
                  {u.months.map((v, m) => (
                    <td
                      key={MONTHS[m]}
                      className="px-3 text-right tabular-nums text-muted-foreground"
                    >
                      {k(v)}
                    </td>
                  ))}
                  <td className="px-4 text-right font-medium tabular-nums">{k(u.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollShadow>
      </div>
    </Shell>
  );
}
