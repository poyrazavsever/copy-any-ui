"use client";

import { ArrowDownRight, ArrowUpRight, Minus, Plus } from "lucide-react";
import { useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Blockprint: a personal money app, neobrutalist. Thick outlines, hard ink shadows, square
 * corners, one flat colour block per card, serif numbers and small mono labels.
 */

const BOX = "border-2 border-foreground shadow-[5px_5px_0_var(--foreground)]";
const SMALL = "border-2 border-foreground shadow-[3px_3px_0_var(--foreground)]";
const PUSH =
  "transition-[translate,box-shadow] duration-100 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none";
const LABEL = "font-mono text-[11px] font-medium tracking-[0.08em] uppercase";
const BLOCK = {
  mustard: "bg-[#F6C944] text-[#111]",
  mint: "bg-[#B8F0CF] text-[#111]",
  sky: "bg-[#AEE3EC] text-[#111]",
  salmon: "bg-[#F4A49A] text-[#111]",
  teal: "bg-[#1E7A68] text-white",
} as const;
type Block = keyof typeof BLOCK;

const CATS: Array<{ key: string; name: string; block: Block; budget: number }> = [
  { key: "home", name: "Home", block: "sky", budget: 1200 },
  { key: "food", name: "Food", block: "mint", budget: 450 },
  { key: "going", name: "Going out", block: "salmon", budget: 200 },
  { key: "travel", name: "Getting about", block: "mustard", budget: 150 },
];

const gbp = (n: number) => `£${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;

function Money({ value, className }: { value: number; className?: string }) {
  return (
    <span
      key={value}
      className={cn("drape-swap inline-block font-heading tabular-nums", className)}
    >
      {gbp(value)}
    </span>
  );
}

const BILLS = [
  { id: "rent", name: "Rent", due: "Due Fri 12", amount: 1050 },
  { id: "phone", name: "Phone", due: "Due Mon 15", amount: 18 },
  { id: "gym", name: "Climbing gym", due: "Due Wed 17", amount: 42 },
];

function Month() {
  const notify = useContext(NotifyContext);
  const [paid, setPaid] = useState<Set<string>>(new Set());
  const spentByCat = { home: 96, food: 312, going: 188, travel: 64 };
  const paidTotal = BILLS.filter((b) => paid.has(b.id)).reduce((n, b) => n + b.amount, 0);
  const balance = 3420 - paidTotal;
  const left = 2000 - 660 - paidTotal;
  const spent = Object.values(spentByCat).reduce((a, b) => a + b, 0);

  return (
    <div className="grid gap-6 @3xl:grid-cols-[1.15fr_1fr]">
      <section className={cn(BOX, "drape-enter bg-card")} style={at(0)}>
        <div
          className={cn(
            BLOCK.teal,
            "flex items-center justify-between border-b-2 border-foreground px-4 py-2",
          )}
        >
          <span className={LABEL}>Current account</span>
          <span className={cn(LABEL, "border border-white/70 px-1.5")}>Joint</span>
        </div>
        <div className="p-5">
          <Money value={balance} className="text-6xl leading-none" />
          <dl className="mt-5 grid gap-2 text-sm">
            <div className="flex justify-between border-b border-dashed border-foreground/30 pb-2">
              <dt className="text-muted-foreground">Paid in this month</dt>
              <dd className="flex items-center gap-1 font-mono">
                <ArrowDownRight className="size-3.5" /> £2,000
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Gone out</dt>
              <dd className="flex items-center gap-1 font-mono">
                <ArrowUpRight className="size-3.5" /> {gbp(660 + paidTotal)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        className={cn(BOX, BLOCK.mustard, "drape-enter flex flex-col justify-between p-5")}
        style={at(1)}
      >
        <div className="flex items-start justify-between gap-3">
          <span className={LABEL}>Left to spend</span>
          <span className={cn(LABEL, "bg-[#111] px-1.5 py-0.5 text-white")}>19 days</span>
        </div>
        <div>
          <Money value={left} className="text-6xl leading-none" />
          <p className="mt-2 text-sm">
            About <b className="font-mono">{gbp(Math.round(left / 19))}</b> a day until payday.
          </p>
        </div>
      </section>

      <section className={cn(BOX, "drape-enter bg-card p-5")} style={at(2)}>
        <h2 className="font-heading text-2xl italic">Bills this week</h2>
        <ul className="mt-3 grid">
          {BILLS.map((b) => {
            const done = paid.has(b.id);
            return (
              <li
                key={b.id}
                className="flex items-center gap-3 border-t-2 border-foreground py-3 first:border-t-0"
              >
                <div className="min-w-0 flex-1">
                  <p className={cn("font-medium", done && "line-through decoration-2")}>{b.name}</p>
                  <p className={cn(LABEL, "text-muted-foreground")}>{done ? "Paid" : b.due}</p>
                </div>
                <span className="font-mono tabular-nums">{gbp(b.amount)}</span>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setPaid((s) => new Set(s).add(b.id));
                    notify(`${b.name} paid: ${gbp(b.amount)}`);
                  }}
                  className={cn(
                    SMALL,
                    PUSH,
                    LABEL,
                    "h-8 w-16 bg-primary text-primary-foreground disabled:translate-x-[3px] disabled:translate-y-[3px] disabled:bg-card disabled:text-foreground disabled:shadow-none",
                  )}
                >
                  {done ? "✓" : "Pay"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={cn(BOX, "drape-enter bg-card p-5")} style={at(3)}>
        <div className="flex items-baseline justify-between">
          <h2 className="font-heading text-2xl italic">Where it went</h2>
          <span className="font-mono text-sm">{gbp(spent)}</span>
        </div>
        <div className="mt-4 flex h-10 border-2 border-foreground">
          {CATS.map((c) => (
            <span
              key={c.key}
              className={cn(
                BLOCK[c.block],
                "drape-grow h-full origin-left border-r-2 border-foreground last:border-r-0",
              )}
              style={{ width: `${(spentByCat[c.key as keyof typeof spentByCat] / spent) * 100}%` }}
              title={c.name}
            />
          ))}
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {CATS.map((c) => (
            <li key={c.key} className="flex items-center gap-2">
              <span className={cn(BLOCK[c.block], "size-3 shrink-0 border-2 border-foreground")} />
              <span className="flex-1 truncate">{c.name}</span>
              <span className="font-mono tabular-nums">
                {gbp(spentByCat[c.key as keyof typeof spentByCat])}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const TXNS = [
  { id: 1, date: "11 Mar", who: "Corner Grocer", cat: "food", amount: -23.4 },
  { id: 2, date: "10 Mar", who: "The Fox & Hound", cat: "going", amount: -38 },
  { id: 3, date: "10 Mar", who: "City Bikes", cat: "travel", amount: -4.5 },
  { id: 4, date: "09 Mar", who: "Salary · Acme Ltd", cat: "in", amount: 2000 },
  { id: 5, date: "08 Mar", who: "Hardware Haus", cat: "home", amount: -61.99 },
  { id: 6, date: "08 Mar", who: "Noodle Bar", cat: "going", amount: -17.8 },
  { id: 7, date: "07 Mar", who: "Market Hall", cat: "food", amount: -42.15 },
  { id: 8, date: "06 Mar", who: "Rail Co", cat: "travel", amount: -27.6 },
  { id: 9, date: "05 Mar", who: "Picture House", cat: "going", amount: -22 },
  { id: 10, date: "04 Mar", who: "Corner Grocer", cat: "food", amount: -18.7 },
];

function Transactions() {
  const notify = useContext(NotifyContext);
  const [cats, setCats] = useState<Record<number, string>>(
    Object.fromEntries(TXNS.map((t) => [t.id, t.cat])),
  );
  const [only, setOnly] = useState<string | null>(null);
  const rows = useMemo(() => TXNS.filter((t) => !only || cats[t.id] === only), [only, cats]);
  const out = rows.filter((t) => t.amount < 0).reduce((n, t) => n + t.amount, 0);

  return (
    <div className="grid gap-5">
      <div className="drape-enter flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-heading text-4xl">March so far</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={only === null}
            onClick={() => setOnly(null)}
            className={cn(
              SMALL,
              PUSH,
              LABEL,
              "h-8 px-3",
              only === null ? "bg-primary text-primary-foreground" : "bg-card",
            )}
          >
            All
          </button>
          {CATS.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={only === c.key}
              onClick={() => setOnly((o) => (o === c.key ? null : c.key))}
              className={cn(
                SMALL,
                PUSH,
                LABEL,
                "h-8 px-3",
                only === c.key ? BLOCK[c.block] : "bg-card",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className={cn(BOX, "drape-enter overflow-x-auto bg-card")} style={at(1)}>
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className={cn(LABEL, "border-b-2 border-foreground bg-muted text-left")}>
              <th className="w-24 px-4 py-2.5 font-medium">Date</th>
              <th className="px-4 py-2.5 font-medium">Where</th>
              <th className="w-44 px-4 py-2.5 font-medium">Category</th>
              <th className="w-28 px-4 py-2.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const c = CATS.find((x) => x.key === cats[t.id]);
              return (
                <tr
                  key={t.id}
                  className="border-b border-foreground/20 last:border-b-0 hover:bg-muted/60"
                >
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{t.date}</td>
                  <td className="px-4 py-2.5 font-medium">{t.who}</td>
                  <td className="px-4 py-2">
                    {t.amount > 0 ? (
                      <span
                        className={cn(
                          LABEL,
                          BLOCK.teal,
                          "border-2 border-foreground px-1.5 py-0.5",
                        )}
                      >
                        Paid in
                      </span>
                    ) : (
                      <span className="relative inline-flex">
                        <span
                          className={cn(
                            LABEL,
                            c ? BLOCK[c.block] : "bg-card",
                            "pointer-events-none border-2 border-foreground py-0.5 pr-5 pl-1.5",
                          )}
                        >
                          {c?.name}
                        </span>
                        <select
                          aria-label={`Category for ${t.who}`}
                          value={cats[t.id]}
                          onChange={(e) => {
                            const next = e.target.value;
                            setCats((all) => ({ ...all, [t.id]: next }));
                            notify(`${t.who} moved to ${CATS.find((x) => x.key === next)?.name}`);
                          }}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        >
                          {CATS.map((x) => (
                            <option key={x.key} value={x.key}>
                              {x.name}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2 text-[9px]">
                          ▼
                        </span>
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-2.5 text-right font-mono tabular-nums",
                      t.amount > 0 && "font-semibold text-accent dark:text-[#6FD3B8]",
                    )}
                  >
                    {t.amount > 0 ? "+" : "−"}£{Math.abs(t.amount).toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-foreground bg-muted">
              <td colSpan={3} className={cn(LABEL, "px-4 py-2.5")}>
                {only
                  ? `${CATS.find((c) => c.key === only)?.name} · ${rows.length} payments`
                  : `Spent · ${rows.filter((t) => t.amount < 0).length} payments`}
              </td>
              <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                −£{Math.abs(out).toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Tap a category to move a payment somewhere else.
      </p>
    </div>
  );
}

function Budget() {
  const [budget, setBudget] = useState(Object.fromEntries(CATS.map((c) => [c.key, c.budget])));
  const spent: Record<string, number> = { home: 1146, food: 312, going: 238, travel: 64 };
  const total = Object.values(budget).reduce((a, b) => a + b, 0);
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div className="drape-enter">
        <h2 className="font-heading text-4xl">Monthly budget</h2>
        <p className="text-muted-foreground">
          Set how much each part of life gets. Tally warns you before you run over.
        </p>
      </div>
      <ul className="grid gap-4">
        {CATS.map((c, i) => {
          const b = budget[c.key];
          const s = spent[c.key];
          const over = s > b;
          return (
            <li key={c.key} className={cn(BOX, "drape-enter bg-card p-4")} style={at(i + 1)}>
              <div className="flex flex-wrap items-center gap-3">
                <span className={cn(BLOCK[c.block], "size-4 border-2 border-foreground")} />
                <span className="flex-1 font-medium">{c.name}</span>
                {over ? (
                  <span className={cn(LABEL, "drape-pop bg-destructive px-1.5 py-0.5 text-white")}>
                    Over by {gbp(s - b)}
                  </span>
                ) : null}
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-label={`Less for ${c.name}`}
                    onClick={() =>
                      setBudget((all) => ({ ...all, [c.key]: Math.max(0, all[c.key] - 25) }))
                    }
                    className="grid size-8 place-items-center border-2 border-foreground bg-card hover:bg-muted"
                  >
                    <Minus className="size-3.5" strokeWidth={3} />
                  </button>
                  <span className="grid h-8 w-20 place-items-center border-y-2 border-foreground font-mono text-sm tabular-nums">
                    {gbp(b)}
                  </span>
                  <button
                    type="button"
                    aria-label={`More for ${c.name}`}
                    onClick={() => setBudget((all) => ({ ...all, [c.key]: all[c.key] + 25 }))}
                    className="grid size-8 place-items-center border-2 border-foreground bg-card hover:bg-muted"
                  >
                    <Plus className="size-3.5" strokeWidth={3} />
                  </button>
                </div>
              </div>
              <div className="mt-3 h-4 border-2 border-foreground bg-muted">
                <div
                  className={cn(
                    "h-full border-r-2 border-foreground transition-[width] duration-150",
                    over ? "bg-destructive" : BLOCK[c.block],
                  )}
                  style={{ width: `${Math.min(100, (s / Math.max(b, 1)) * 100)}%` }}
                />
              </div>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                {gbp(s)} of {gbp(b)} spent
              </p>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-foreground pt-4">
        <p>
          <span className={cn(LABEL, "text-muted-foreground")}>Total a month </span>
          <Money value={total} className="ml-2 text-3xl" />
        </p>
        <ActionButton toast="Budget saved for April" done="Saved">
          Save budget
        </ActionButton>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Month" },
  { key: "customers", label: "Transactions" },
  { key: "settings", label: "Budget" },
];

export function BlockprintShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr]">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b-2 border-foreground px-5 py-3">
        <span className="flex items-center gap-2">
          <span className="grid size-7 place-items-center bg-foreground font-heading text-lg text-background">
            T
          </span>
          <span className="font-heading text-2xl">Tally</span>
        </span>
        <nav className="flex" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                LABEL,
                "-ml-0.5 h-9 border-2 border-foreground px-3.5 transition-colors first:ml-0",
                n.key === page ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <span className={cn(LABEL, "ml-auto hidden text-muted-foreground @xl:block")}>
          Thu 11 Mar
        </span>
      </header>
      <main
        className="min-h-0 overflow-y-auto px-5 pt-6 pb-10 @3xl:px-8"
        style={{ scrollbarWidth: "thin" }}
      >
        <div key={page} className="drape-page">
          {page === "overview" ? <Month /> : page === "customers" ? <Transactions /> : <Budget />}
        </div>
      </main>
    </div>
  );
}
