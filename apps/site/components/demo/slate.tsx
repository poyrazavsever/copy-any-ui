"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, GripVertical, Plus, Search } from "lucide-react";
import { type DragEvent, useContext, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Slate: a CRM in the manner of Attio. Dense and neutral; blue for action, teal for data.
 * Deals drag between stages, the companies grid sorts by any column, and stages are edited in
 * settings with their win probability.
 */

type Stage = { id: string; name: string; p: number; color: string };
const STAGES: Stage[] = [
  { id: "lead", name: "Lead", p: 10, color: "#94A3B8" },
  { id: "qualified", name: "Qualified", p: 30, color: "#2F5BD3" },
  { id: "proposal", name: "Proposal", p: 60, color: "#8B5CF6" },
  { id: "won", name: "Won", p: 100, color: "#0E9F8E" },
];

type Deal = {
  id: string;
  company: string;
  value: number;
  owner: string;
  stage: string;
  days: number;
};
const DEALS: Deal[] = [
  { id: "d1", company: "Northwind", value: 24000, owner: "AL", stage: "lead", days: 2 },
  { id: "d2", company: "Globex", value: 8400, owner: "GH", stage: "lead", days: 9 },
  { id: "d3", company: "Initech", value: 15600, owner: "AT", stage: "lead", days: 18 },
  { id: "d4", company: "Umbrella", value: 42000, owner: "AL", stage: "qualified", days: 5 },
  { id: "d5", company: "Hooli", value: 31200, owner: "KJ", stage: "qualified", days: 3 },
  { id: "d6", company: "Stark Labs", value: 96000, owner: "GH", stage: "proposal", days: 11 },
  { id: "d7", company: "Wayne & Co", value: 54000, owner: "AT", stage: "proposal", days: 1 },
  { id: "d8", company: "Vandelay", value: 12000, owner: "KJ", stage: "won", days: 0 },
];

const money = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 ? 1 : 0)}k` : `$${n}`);

function Logo({ name, className }: { name: string; className?: string }) {
  const hue = (name.charCodeAt(0) * 47 + name.length * 13) % 360;
  return (
    <span
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[4px] text-[10px] font-bold text-white",
        className,
      )}
      style={{ background: `oklch(0.52 0.08 ${hue})` }}
    >
      {name[0]}
    </span>
  );
}

function Owner({ who }: { who: string }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-muted text-[9px] font-semibold text-muted-foreground ring-1 ring-border">
      {who}
    </span>
  );
}

function Pipeline() {
  const notify = useContext(NotifyContext);
  const [deals, setDeals] = useState(DEALS);
  const [over, setOver] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  const total = deals.filter((d) => d.stage !== "won").reduce((s, d) => s + d.value, 0);
  const weighted = deals.reduce(
    (s, d) => s + (d.value * (STAGES.find((x) => x.id === d.stage)?.p ?? 0)) / 100,
    0,
  );

  const drop = (stage: string) => (e: DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    setOver(null);
    setDragging(null);
    const deal = deals.find((d) => d.id === id);
    if (!deal || deal.stage === stage) return;
    setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, stage, days: 0 } : d)));
    notify(`${deal.company} moved to ${STAGES.find((s) => s.id === stage)?.name}`);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b px-4 py-2.5 text-[13px]">
        <span>
          <span className="text-muted-foreground">Open pipeline </span>
          <span className="font-semibold tabular-nums">{money(total)}</span>
        </span>
        <span>
          <span className="text-muted-foreground">Weighted </span>
          <span className="font-semibold tabular-nums">{money(Math.round(weighted))}</span>
        </span>
        <span>
          <span className="text-muted-foreground">Win rate </span>
          <span className="font-semibold text-[var(--chart-2)] tabular-nums">34%</span>
        </span>
        <span className="ml-auto text-xs text-muted-foreground">Drag a deal to move it</span>
      </div>

      <div
        className="grid min-h-0 flex-1 auto-cols-[minmax(12rem,1fr)] grid-flow-col gap-3 overflow-x-auto p-3"
        style={{ scrollbarWidth: "thin" }}
      >
        {STAGES.map((s) => {
          const list = deals.filter((d) => d.stage === s.id);
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: a drop target for dragged deals
            <div
              key={s.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(s.id);
              }}
              onDragLeave={() => setOver((o) => (o === s.id ? null : o))}
              onDrop={drop(s.id)}
              className={cn(
                "flex min-h-0 flex-col rounded-[var(--radius-lg)] bg-muted/60 transition-colors",
                over === s.id && "bg-primary/[0.07] ring-1 ring-primary/40",
              )}
            >
              <div className="flex items-center gap-2 px-3 pt-2.5 pb-2 text-[13px]">
                <span className="size-2 rounded-full" style={{ background: s.color }} />
                <span className="font-semibold">{s.name}</span>
                <span className="text-muted-foreground tabular-nums">{list.length}</span>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                  {money(list.reduce((n, d) => n + d.value, 0))}
                </span>
              </div>
              <div className="grid min-h-0 content-start gap-2 overflow-y-auto px-2 pb-2">
                {list.map((d, i) => (
                  <article
                    key={d.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", d.id);
                      e.dataTransfer.effectAllowed = "move";
                      setDragging(d.id);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setOver(null);
                    }}
                    className={cn(
                      "drape-enter cursor-grab rounded-[var(--radius-md)] border bg-card p-2.5 text-[13px] shadow-[0_1px_2px_rgba(18,26,38,0.05)] transition-[opacity,transform] active:cursor-grabbing",
                      dragging === d.id && "rotate-1 opacity-50",
                    )}
                    style={at(i)}
                  >
                    <div className="flex items-center gap-2">
                      <Logo name={d.company} />
                      <span className="truncate font-medium">{d.company}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        ${d.value.toLocaleString("en-US")}
                      </span>
                      {d.days > 14 && s.id !== "won" ? (
                        <span className="rounded-[var(--radius-sm)] bg-destructive/10 px-1.5 text-[11px] font-medium text-destructive">
                          {d.days}d stale
                        </span>
                      ) : null}
                      <span className="ml-auto">
                        <Owner who={d.owner} />
                      </span>
                    </div>
                  </article>
                ))}
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] px-2 py-1.5 text-[13px] text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground"
                >
                  <Plus className="size-3.5" /> Add deal
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const COMPANIES = [
  {
    name: "Stark Labs",
    domain: "starklabs.io",
    arr: 96000,
    employees: 420,
    owner: "GH",
    stage: "proposal",
    last: 1,
  },
  {
    name: "Umbrella",
    domain: "umbrella.co",
    arr: 42000,
    employees: 1200,
    owner: "AL",
    stage: "qualified",
    last: 3,
  },
  {
    name: "Wayne & Co",
    domain: "wayne.co",
    arr: 54000,
    employees: 860,
    owner: "AT",
    stage: "proposal",
    last: 0,
  },
  {
    name: "Hooli",
    domain: "hooli.com",
    arr: 31200,
    employees: 5400,
    owner: "KJ",
    stage: "qualified",
    last: 6,
  },
  {
    name: "Northwind",
    domain: "northwind.dev",
    arr: 24000,
    employees: 95,
    owner: "AL",
    stage: "lead",
    last: 2,
  },
  {
    name: "Initech",
    domain: "initech.com",
    arr: 15600,
    employees: 310,
    owner: "AT",
    stage: "lead",
    last: 18,
  },
  {
    name: "Vandelay",
    domain: "vandelay.biz",
    arr: 12000,
    employees: 40,
    owner: "KJ",
    stage: "won",
    last: 4,
  },
  {
    name: "Globex",
    domain: "globex.com",
    arr: 8400,
    employees: 2300,
    owner: "GH",
    stage: "lead",
    last: 9,
  },
];
type Col = "name" | "arr" | "employees" | "stage" | "last";

type Sort = { col: Col; dir: 1 | -1 };

function Head({
  col,
  children,
  right,
  sort,
  setSort,
}: {
  col: Col;
  children: string;
  right?: boolean;
  sort: Sort;
  setSort: (f: (s: Sort) => Sort) => void;
}) {
  const on = sort.col === col;
  const Icon = on ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ChevronsUpDown;
  return (
    <th
      className={cn(
        "border-r border-b bg-muted/50 p-0 font-medium last:border-r-0",
        right && "text-right",
      )}
    >
      <button
        type="button"
        onClick={() =>
          setSort((s) => ({
            col,
            dir: s.col === col ? (s.dir === 1 ? -1 : 1) : col === "name" ? 1 : -1,
          }))
        }
        className={cn(
          "flex w-full items-center gap-1 px-3 py-1.5 hover:bg-foreground/[0.04]",
          right && "flex-row-reverse",
          on ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {children}
        <Icon className={cn("size-3", !on && "opacity-50")} />
      </button>
    </th>
  );
}

function Companies() {
  const [sort, setSort] = useState<Sort>({ col: "arr", dir: -1 });
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const order = (c: (typeof COMPANIES)[number]) =>
      sort.col === "stage" ? STAGES.findIndex((s) => s.id === c.stage) : c[sort.col];
    return COMPANIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => {
      const x = order(a);
      const y = order(b);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
    });
  }, [sort, q]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b px-4 py-2">
        <div className="relative w-56">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Filter companies"
            placeholder="Filter companies"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-8 pl-8! text-[13px]"
          />
        </div>
        {picked.size ? (
          <span className="drape-swap text-[13px] text-muted-foreground">
            {picked.size} selected
          </span>
        ) : null}
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
          {rows.length} companies
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto" style={{ scrollbarWidth: "thin" }}>
        <table className="w-full min-w-[46rem] border-separate border-spacing-0 text-left text-[13px]">
          <thead className="sticky top-0 z-[1]">
            <tr>
              <th className="w-9 border-r border-b bg-muted/50 px-3">
                <Checkbox
                  aria-label="Select all"
                  checked={picked.size === COMPANIES.length}
                  onCheckedChange={() =>
                    setPicked((s) =>
                      s.size === COMPANIES.length
                        ? new Set()
                        : new Set(COMPANIES.map((c) => c.name)),
                    )
                  }
                />
              </th>
              <Head sort={sort} setSort={setSort} col="name">
                Company
              </Head>
              <Head sort={sort} setSort={setSort} col="arr" right>
                ARR
              </Head>
              <Head sort={sort} setSort={setSort} col="employees" right>
                Employees
              </Head>
              <Head sort={sort} setSort={setSort} col="stage">
                Stage
              </Head>
              <th className="border-r border-b bg-muted/50 px-3 py-1.5 font-medium text-muted-foreground">
                Owner
              </th>
              <Head sort={sort} setSort={setSort} col="last" right>
                Last contact
              </Head>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const st = STAGES.find((s) => s.id === c.stage) ?? STAGES[0];
              const on = picked.has(c.name);
              return (
                <tr
                  key={c.name}
                  className={cn(
                    "transition-colors hover:bg-foreground/[0.025]",
                    on && "bg-primary/[0.05]",
                  )}
                >
                  <td className="border-r border-b px-3">
                    <Checkbox
                      aria-label={`Select ${c.name}`}
                      checked={on}
                      onCheckedChange={() =>
                        setPicked((s) => {
                          const n = new Set(s);
                          n.has(c.name) ? n.delete(c.name) : n.add(c.name);
                          return n;
                        })
                      }
                    />
                  </td>
                  <td className="border-r border-b px-3 py-1.5">
                    <span className="flex items-center gap-2">
                      <Logo name={c.name} />
                      <span className="font-medium">{c.name}</span>
                      <span className="truncate text-muted-foreground">{c.domain}</span>
                    </span>
                  </td>
                  <td className="border-r border-b px-3 py-1.5 text-right font-mono text-[12px] tabular-nums">
                    ${c.arr.toLocaleString("en-US")}
                  </td>
                  <td className="border-r border-b px-3 py-1.5 text-right tabular-nums">
                    {c.employees.toLocaleString("en-US")}
                  </td>
                  <td className="border-r border-b px-3 py-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-1.5 py-px text-xs">
                      <span className="size-1.5 rounded-full" style={{ background: st.color }} />
                      {st.name}
                    </span>
                  </td>
                  <td className="border-r border-b px-3 py-1.5">
                    <Owner who={c.owner} />
                  </td>
                  <td
                    className={cn(
                      "border-b px-3 py-1.5 text-right tabular-nums",
                      c.last > 14 ? "text-destructive" : "text-muted-foreground",
                    )}
                  >
                    {c.last === 0 ? "Today" : `${c.last}d ago`}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="text-muted-foreground">
              <td className="border-r px-3 py-1.5" />
              <td className="border-r px-3 py-1.5 text-xs">Sum</td>
              <td className="border-r px-3 py-1.5 text-right font-mono text-[12px] text-foreground tabular-nums">
                ${rows.reduce((n, c) => n + c.arr, 0).toLocaleString("en-US")}
              </td>
              <td className="border-r px-3 py-1.5 text-right tabular-nums">
                {rows.reduce((n, c) => n + c.employees, 0).toLocaleString("en-US")}
              </td>
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function Stages() {
  const [stages, setStages] = useState(STAGES.map((s) => ({ ...s })));
  const [stale, setStale] = useState(14);
  return (
    <div className="h-full overflow-y-auto px-6 py-6" style={{ scrollbarWidth: "thin" }}>
      <div className="drape-enter mx-auto max-w-2xl">
        <h2 className="text-lg font-semibold">Deal stages</h2>
        <p className="text-sm text-muted-foreground">
          The columns of the pipeline, in order, with the chance a deal there closes.
        </p>

        <div className="mt-5 overflow-hidden rounded-[var(--radius-lg)] border bg-card text-[13px] shadow-[0_1px_2px_rgba(18,26,38,0.05)]">
          <div className="grid grid-cols-[1.5rem_1fr_7rem_3rem] items-center gap-3 border-b bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span />
            <span>Stage</span>
            <span>Probability</span>
            <span className="text-right">Deals</span>
          </div>
          {stages.map((s, i) => (
            <div
              key={s.id}
              className="drape-enter grid grid-cols-[1.5rem_1fr_7rem_3rem] items-center gap-3 border-b px-3 py-2 last:border-b-0"
              style={at(i)}
            >
              <GripVertical className="size-4 cursor-grab text-muted-foreground/60" />
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                <Input
                  aria-label={`Stage ${i + 1} name`}
                  value={s.name}
                  onChange={(e) =>
                    setStages((all) =>
                      all.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)),
                    )
                  }
                  className="h-7 border-transparent bg-transparent px-1.5 text-[13px] shadow-none hover:border-input dark:bg-transparent"
                />
              </span>
              <span className="flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={s.p}
                  aria-label={`${s.name} probability`}
                  onChange={(e) =>
                    setStages((all) =>
                      all.map((x) => (x.id === s.id ? { ...x, p: Number(e.target.value) } : x)),
                    )
                  }
                  className="w-16 accent-[var(--primary)]"
                />
                <span className="w-8 text-right tabular-nums">{s.p}%</span>
              </span>
              <span className="text-right text-muted-foreground tabular-nums">
                {DEALS.filter((d) => d.stage === s.id).length}
              </span>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" className="drape-press mt-2">
          <Plus /> Add stage
        </Button>

        <div className="mt-7 flex items-center justify-between gap-4 border-t pt-5">
          <div>
            <p className="text-[13px] font-medium">Mark deals as stale after</p>
            <p className="text-xs text-muted-foreground">Stale deals get a red tag on the board.</p>
          </div>
          <span className="flex items-center gap-2 text-[13px]">
            <Input
              aria-label="Days before a deal is stale"
              type="number"
              min={1}
              value={stale}
              onChange={(e) => setStale(Number(e.target.value))}
              className="h-8 w-16 text-right tabular-nums"
            />
            days
          </span>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            className="drape-press"
            onClick={() => setStages(STAGES.map((s) => ({ ...s })))}
          >
            Reset
          </Button>
          <ActionButton toast="Pipeline stages saved" done="Saved">
            Save stages
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Pipeline" },
  { key: "customers", label: "Companies" },
  { key: "settings", label: "Settings" },
];

export function SlateShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr] text-[13px]">
      <header className="flex items-center gap-4 border-b bg-card px-4 py-2">
        <span className="flex items-center gap-2 font-semibold">
          <span className="grid size-6 place-items-center rounded-[var(--radius-md)] bg-foreground text-[11px] font-bold text-background">
            A
          </span>
          Acme CRM
        </span>
        <nav className="flex gap-0.5" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-[var(--radius-md)] px-2.5 py-1 font-medium transition-colors",
                n.key === page
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ActionButton size="sm" toast="Deal created in Lead" done="Created">
            <Plus /> New deal
          </ActionButton>
        </div>
      </header>
      <div key={page} className="drape-page min-h-0">
        {page === "overview" ? <Pipeline /> : page === "customers" ? <Companies /> : <Stages />}
      </div>
    </div>
  );
}
