"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, type Page } from "./parts";

/*
 * Terminal: a text-mode dashboard in the manner of btop and k9s. Everything sits on the
 * character grid: panes drawn with 1px rules and a title in the top edge, columns measured in ch
 * so nothing stretches, and function keys along the bottom like htop.
 */

function Pane({
  title,
  right,
  children,
  className,
}: {
  title: string;
  right?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative min-w-0 rounded-[2px] border px-3 pt-3.5 pb-2.5", className)}>
      <span className="absolute -top-2.5 left-2 bg-background px-1 text-primary">{title}</span>
      {right ? (
        <span className="absolute -top-2.5 right-2 bg-background px-1 text-muted-foreground">
          {right}
        </span>
      ) : null}
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ overview */

function Gauge({
  label,
  value,
  text,
  warn,
}: {
  label: string;
  value: number;
  text: string;
  warn?: boolean;
}) {
  const cells = 22;
  const full = Math.round(value * cells);
  return (
    <div className="flex gap-2 whitespace-pre">
      <span className="w-[9ch] text-muted-foreground">{label}</span>
      <span>
        [<span className={warn ? "text-[var(--amber)]" : "text-primary"}>{"|".repeat(full)}</span>
        <span className="text-foreground/20">{"·".repeat(cells - full)}</span>]
      </span>
      <span className="w-[11ch] text-right tabular-nums">{text}</span>
    </div>
  );
}

/** Revenue an hour, drawn in block characters six rows high. */
const HOURS = [
  12, 9, 7, 6, 6, 8, 14, 22, 31, 38, 42, 45, 47, 44, 46, 49, 52, 50, 41, 35, 30, 24, 19, 15,
];
const BLOCKS = " ▁▂▃▄▅▆▇█";

function BlockChart() {
  const rows = 6;
  const max = 52;
  const lines = Array.from({ length: rows }, (_, r) => {
    const floor = ((rows - 1 - r) / rows) * max;
    return HOURS.map((v) => {
      const fill = (v - floor) / (max / rows);
      if (fill >= 1) return "█";
      if (fill <= 0) return " ";
      return BLOCKS[Math.round(fill * 8)];
    }).join(" ");
  });
  return (
    <div className="overflow-x-auto">
      <pre className="drape-fade leading-[1.05] text-primary">{lines.join("\n")}</pre>
      <pre className="mt-1 text-muted-foreground">
        {[0, 6, 12, 18].map((h) => String(h).padStart(2, "0").padEnd(12)).join("")}
      </pre>
    </div>
  );
}

type Log = { t: string; lvl: "INFO" | "WARN" | "ERR"; msg: string; id: number };
const FEED: Array<Omit<Log, "t" | "id">> = [
  { lvl: "INFO", msg: "invoice #1043 paid  $480.00" },
  { lvl: "INFO", msg: "signup  lisbon  plan=pro" },
  { lvl: "WARN", msg: "webhook retry 2/5  stripe" },
  { lvl: "INFO", msg: "upgrade  ada@analytical.io  pro→team" },
  { lvl: "ERR", msg: "card declined  cus_8f2a  insufficient_funds" },
  { lvl: "INFO", msg: "report sent  weekly  1,284 recipients" },
];

/** The demo keeps its own time, so the clock and the log agree and the server renders the same. */
const START_S = 11 * 3600 + 44 * 60 + 50;
function stamp(s: number) {
  const h = Math.floor(s / 3600) % 24;
  const m = Math.floor(s / 60) % 60;
  return [h, m, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
function useSeconds() {
  const [s, setS] = useState(START_S);
  useEffect(() => {
    const t = setInterval(() => setS((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return s;
}

function Events() {
  const [lines, setLines] = useState<Log[]>(() =>
    FEED.concat(FEED)
      .slice(0, 9)
      .map((f, i) => ({ ...f, id: i, t: stamp(START_S - (9 - i) * 23) })),
  );
  const n = useRef(9);
  const born = useRef(START_S);
  useEffect(() => {
    const t = setInterval(() => {
      const f = FEED[n.current % FEED.length];
      n.current += 1;
      born.current += 3;
      setLines((l) => [...l.slice(-11), { ...f, id: n.current, t: stamp(born.current) }]);
    }, 3000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="grid">
      {lines.map((l) => (
        <div key={l.id} className="drape-enter flex gap-2 whitespace-pre">
          <span className="text-muted-foreground">{l.t}</span>
          <span
            className={cn(
              "w-[4ch]",
              l.lvl === "INFO" && "text-primary",
              l.lvl === "WARN" && "text-[var(--amber)]",
              l.lvl === "ERR" && "text-destructive",
            )}
          >
            {l.lvl}
          </span>
          <span className="truncate">{l.msg}</span>
        </div>
      ))}
    </div>
  );
}

function Overview() {
  return (
    <div className="grid h-full gap-4 @3xl:grid-cols-[auto_1fr] @3xl:grid-rows-[auto_1fr]">
      <Pane title="metrics" right="7d">
        <div className="grid gap-0.5">
          <Gauge label="revenue" value={0.81} text="$48,210" />
          <Gauge label="goal" value={0.81} text="81%" />
          <Gauge label="users" value={0.64} text="3,842" />
          <Gauge label="churn" value={0.19} text="1.9%" warn />
          <Gauge label="orders" value={0.52} text="1,284" />
        </div>
      </Pane>
      <Pane title="revenue/h" right="today">
        <BlockChart />
      </Pane>
      <Pane title="events" right="tail -f" className="@3xl:col-span-2">
        <Events />
      </Pane>
    </div>
  );
}

/* ----------------------------------------------------------------- customers */

const ROWS = [
  { name: "ada-lovelace", plan: "team", mrr: 480, status: "active", age: "2y" },
  { name: "grace-hopper", plan: "pro", mrr: 120, status: "active", age: "1y" },
  { name: "alan-turing", plan: "pro", mrr: 120, status: "past_due", age: "8mo" },
  { name: "katherine-johnson", plan: "team", mrr: 960, status: "active", age: "3y" },
  { name: "linus-torvalds", plan: "free", mrr: 0, status: "trial", age: "6d" },
  { name: "margaret-hamilton", plan: "team", mrr: 480, status: "active", age: "1y" },
  { name: "tim-berners-lee", plan: "pro", mrr: 120, status: "canceled", age: "4y" },
  { name: "radia-perlman", plan: "pro", mrr: 120, status: "active", age: "5mo" },
];
const COLS = "grid-cols-[18ch_6ch_8ch_9ch_4ch]";

function Customers() {
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => ROWS.filter((r) => r.name.includes(q.toLowerCase())), [q]);
  const filter = useRef<HTMLInputElement>(null);
  const cur = rows[Math.min(at, rows.length - 1)];
  const described = ROWS.find((r) => r.name === open);

  return (
    <div className="grid gap-4">
      <Pane title={`customers(${q ? `/${q}` : "all"})[${rows.length}]`} right="<enter> describe">
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the table takes j/k like k9s
          tabIndex={0}
          aria-label="Customers"
          onKeyDown={(e) => {
            if (e.key === "j" || e.key === "ArrowDown")
              setAt((a) => Math.min(a + 1, rows.length - 1));
            else if (e.key === "k" || e.key === "ArrowUp") setAt((a) => Math.max(a - 1, 0));
            else if (e.key === "Enter" && cur) setOpen((o) => (o === cur.name ? null : cur.name));
            else if (e.key === "Escape") setOpen(null);
            else if (e.key === "/") filter.current?.focus();
            else return;
            e.preventDefault();
          }}
          className="overflow-x-auto outline-none focus-visible:ring-1 focus-visible:ring-primary"
        >
          <div className="w-max">
            <div className={cn("grid gap-x-3 px-1 text-muted-foreground", COLS)}>
              <span>NAME</span>
              <span>PLAN</span>
              <span className="text-right">MRR</span>
              <span>STATUS</span>
              <span className="text-right">AGE</span>
            </div>
            {rows.map((r, i) => {
              const here = r === cur;
              return (
                // biome-ignore lint/a11y/useKeyWithClickEvents: the table itself takes the keys
                // biome-ignore lint/a11y/noStaticElementInteractions: rows follow the table's cursor
                <div
                  key={r.name}
                  onClick={() => {
                    setAt(i);
                    setOpen((o) => (o === r.name && here ? null : r.name));
                  }}
                  className={cn(
                    "grid cursor-default gap-x-3 px-1",
                    COLS,
                    here ? "bg-primary text-primary-foreground" : "hover:bg-foreground/[0.06]",
                  )}
                >
                  <span className="truncate">{r.name}</span>
                  <span>{r.plan}</span>
                  <span className="text-right tabular-nums">{r.mrr.toFixed(2)}</span>
                  <span
                    className={cn(
                      !here && r.status === "past_due" && "text-[var(--amber)]",
                      !here && r.status === "canceled" && "text-destructive",
                      !here && r.status === "trial" && "text-muted-foreground",
                    )}
                  >
                    {r.status}
                  </span>
                  <span className="text-right">{r.age}</span>
                </div>
              );
            })}
            {rows.length === 0 ? <p className="px-1 text-muted-foreground">no matches</p> : null}
          </div>
        </section>
        <label className="mt-3 flex items-center gap-1 border-t pt-2">
          <span className="text-primary">/</span>
          <input
            ref={filter}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAt(0);
            }}
            onKeyDown={(e) => e.key === "Escape" && setQ("")}
            placeholder="filter"
            aria-label="Filter customers"
            className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </label>
      </Pane>

      {described ? (
        <Pane
          key={described.name}
          title={`describe ${described.name}`}
          right="<esc>"
          className="drape-enter"
        >
          <pre className="whitespace-pre-wrap">
            {[
              ["Name", described.name],
              ["Plan", described.plan],
              ["MRR", `$${described.mrr.toFixed(2)}`],
              ["Status", described.status],
              ["Customer since", described.age],
              ["Payment", described.mrr ? "visa ····4242" : "none"],
            ]
              .map(([k, v]) => `${`${k}:`.padEnd(16)}${v}`)
              .join("\n")}
          </pre>
        </Pane>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------- config */

type Value = boolean | number | string;
const REGIONS = ["eu-west-1", "us-east-1", "ap-south-1"];
const START: Array<[string, string, Value] | [string]> = [
  ["# acme dashboard"],
  ["[notify]"],
  ["notify", "weekly_summary", true],
  ["notify", "product_news", false],
  ["notify", "send_copy", true],
  [""],
  ["[server]"],
  ["server", "region", "eu-west-1"],
  ["server", "replicas", 3],
  ["server", "maintenance", false],
];

function Config() {
  const [lines, setLines] = useState(START);
  const [dirty, setDirty] = useState(false);
  const change = (i: number) => {
    setLines((ls) =>
      ls.map((l, n) => {
        if (n !== i || l.length !== 3) return l;
        const v = l[2];
        const next =
          typeof v === "boolean"
            ? !v
            : typeof v === "number"
              ? (v % 5) + 1
              : REGIONS[(REGIONS.indexOf(v) + 1) % REGIONS.length];
        return [l[0], l[1], next];
      }),
    );
    setDirty(true);
  };

  return (
    <div className="grid gap-3">
      <Pane
        title={`~/.config/acme/config.toml${dirty ? " [+]" : ""}`}
        right="<click> a value to change it"
      >
        <div className="grid">
          {lines.map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a line number is the key, as in an editor
            <div key={i} className="flex gap-3 whitespace-pre">
              <span className="w-[3ch] text-right text-muted-foreground select-none">{i + 1}</span>
              {l.length === 1 ? (
                <span
                  className={
                    l[0].startsWith("#") ? "text-muted-foreground italic" : "text-[var(--amber)]"
                  }
                >
                  {l[0]}
                </span>
              ) : (
                <span>
                  {l[1].padEnd(15)}={" "}
                  <button
                    type="button"
                    onClick={() => change(i)}
                    className={cn(
                      "drape-press rounded-[2px] px-0.5 hover:bg-foreground/10",
                      typeof l[2] === "boolean"
                        ? l[2]
                          ? "text-primary"
                          : "text-destructive"
                        : "text-foreground",
                    )}
                  >
                    {typeof l[2] === "string" ? `"${l[2]}"` : String(l[2])}
                  </button>
                </span>
              )}
            </div>
          ))}
          {["~", "~"].map((t, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: empty lines past the end, like vim
            <span key={i} className="text-primary/40">
              {t}
            </span>
          ))}
        </div>
      </Pane>
      <div className="flex flex-wrap items-center gap-3">
        <span className="bg-foreground/10 px-1.5">{dirty ? "-- MODIFIED --" : "-- NORMAL --"}</span>
        <span className="text-muted-foreground">{lines.length}L</span>
        <span onClickCapture={() => setDirty(false)} className="ml-auto">
          <ActionButton size="sm" toast={`"config.toml" ${lines.length}L written`} done="written">
            :w write
          </ActionButton>
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- shell */

const KEYS: Array<{ key: Page; n: string; label: string }> = [
  { key: "overview", n: "1", label: "Overview" },
  { key: "customers", n: "2", label: "Customers" },
  { key: "settings", n: "3", label: "Config" },
];

function Clock() {
  return <span className="tabular-nums">{stamp(useSeconds())} UTC</span>;
}

export function TerminalShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: 1, 2, 3 switch screens, like a TUI
    <div
      className="grid h-[38rem] grid-rows-[auto_1fr_auto] font-mono text-[12.5px] leading-5 [--amber:#8A6100] dark:[--amber:#F2C14E]"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === "INPUT") return;
        const k = KEYS.find((x) => x.n === e.key);
        if (k) onPage(k.key);
      }}
    >
      <header className="flex items-center gap-3 overflow-hidden bg-foreground/[0.07] px-3 py-1 whitespace-nowrap">
        <span className="font-bold text-primary">acme-ops</span>
        <span className="text-muted-foreground">v2.4.1</span>
        <span className="text-muted-foreground">│</span>
        <span>
          ctx:<span className="text-[var(--amber)]">prod-eu</span>
        </span>
        <span className="hidden text-muted-foreground @xl:inline">│</span>
        <span className="hidden @xl:inline">
          <span className="drape-blink text-primary">●</span> live
        </span>
        <span className="ml-auto text-muted-foreground">
          <Clock />
        </span>
      </header>

      <main className="min-h-0 overflow-y-auto px-3 pt-5 pb-3" style={{ scrollbarWidth: "thin" }}>
        <div key={page} className="drape-page h-full">
          {page === "overview" ? <Overview /> : page === "customers" ? <Customers /> : <Config />}
        </div>
      </main>

      <footer className="flex flex-wrap whitespace-nowrap">
        {KEYS.map((k) => (
          <button
            key={k.key}
            type="button"
            onClick={() => onPage(k.key)}
            aria-current={k.key === page ? "page" : undefined}
            className="drape-press flex"
          >
            <span className="bg-foreground/10 px-1 text-foreground">{k.n}</span>
            <span
              className={cn(
                "w-[11ch] px-1 text-left",
                k.key === page
                  ? "bg-primary text-primary-foreground"
                  : "bg-primary/20 text-foreground",
              )}
            >
              {k.label}
            </span>
          </button>
        ))}
        <span className="flex">
          <span className="bg-foreground/10 px-1">/</span>
          <span className="w-[9ch] bg-primary/20 px-1">Filter</span>
        </span>
        <span className="hidden @2xl:flex">
          <span className="bg-foreground/10 px-1">j k</span>
          <span className="w-[7ch] bg-primary/20 px-1">Move</span>
        </span>
        <span className="flex-1 bg-primary/20" />
      </footer>
    </div>
  );
}
