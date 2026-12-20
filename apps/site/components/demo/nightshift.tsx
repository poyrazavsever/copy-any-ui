"use client";

import {
  ChevronDown,
  CircleDot,
  Inbox,
  Layers,
  Plus,
  Search,
  SlidersHorizontal,
  SquarePen,
} from "lucide-react";
import { type KeyboardEvent, useContext, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Nightshift: an issue tracker in the manner of Linear. Dense rows, greyscale except for status
 * and action, and a keyboard: j/k to move, x to select, ⌘K for commands.
 */

type Status = "backlog" | "todo" | "progress" | "review" | "done";
type Issue = {
  id: string;
  title: string;
  status: Status;
  priority: 0 | 1 | 2 | 3 | 4;
  labels: string[];
  who: string;
  due: string;
};

const STATUS: Record<Status, { label: string; color: string }> = {
  progress: { label: "In Progress", color: "#F2C94C" },
  review: { label: "In Review", color: "#4CB782" },
  todo: { label: "Todo", color: "currentColor" },
  backlog: { label: "Backlog", color: "currentColor" },
  done: { label: "Done", color: "var(--primary)" },
};
const ORDER: Status[] = ["progress", "review", "todo", "backlog", "done"];
const NEXT: Record<Status, Status> = {
  backlog: "todo",
  todo: "progress",
  progress: "review",
  review: "done",
  done: "backlog",
};

const LABEL_COLOR: Record<string, string> = {
  Bug: "#EB5757",
  Feature: "#BB87FC",
  Performance: "#4EA7FC",
  Design: "#F2994A",
};

const ISSUES: Issue[] = [
  {
    id: "ENG-142",
    title: "Sync drafts across tabs without a reload",
    status: "progress",
    priority: 1,
    labels: ["Feature"],
    who: "AL",
    due: "Mar 12",
  },
  {
    id: "ENG-139",
    title: "Search drops results with accents",
    status: "progress",
    priority: 2,
    labels: ["Bug"],
    who: "GH",
    due: "Mar 11",
  },
  {
    id: "ENG-147",
    title: "Cache the cycle graph between visits",
    status: "review",
    priority: 3,
    labels: ["Performance"],
    who: "AT",
    due: "Mar 10",
  },
  {
    id: "ENG-151",
    title: "Keyboard shortcut sheet on ?",
    status: "todo",
    priority: 3,
    labels: ["Feature", "Design"],
    who: "KJ",
    due: "Mar 14",
  },
  {
    id: "ENG-150",
    title: "Empty state for archived projects",
    status: "todo",
    priority: 4,
    labels: ["Design"],
    who: "AL",
    due: "Mar 15",
  },
  {
    id: "ENG-148",
    title: "Rate-limit webhook retries",
    status: "todo",
    priority: 2,
    labels: ["Bug"],
    who: "LT",
    due: "Mar 13",
  },
  {
    id: "ENG-131",
    title: "Bulk edit labels from the list",
    status: "backlog",
    priority: 0,
    labels: ["Feature"],
    who: "MH",
    due: "",
  },
  {
    id: "ENG-128",
    title: "Dark mode for embedded views",
    status: "backlog",
    priority: 4,
    labels: ["Design"],
    who: "GH",
    due: "",
  },
  {
    id: "ENG-137",
    title: "Crash when pasting a 10 MB image",
    status: "done",
    priority: 1,
    labels: ["Bug"],
    who: "AT",
    due: "Mar 6",
  },
];

function StatusIcon({ status, className }: { status: Status; className?: string }) {
  const c = STATUS[status].color;
  return (
    <svg viewBox="0 0 14 14" className={cn("size-3.5 shrink-0", className)} aria-hidden>
      {status === "backlog" ? (
        <circle
          cx="7"
          cy="7"
          r="5.5"
          fill="none"
          stroke={c}
          strokeWidth="1.5"
          strokeDasharray="1.6 1.9"
          opacity="0.6"
        />
      ) : status === "todo" ? (
        <circle cx="7" cy="7" r="5.5" fill="none" stroke={c} strokeWidth="1.5" opacity="0.75" />
      ) : status === "done" ? (
        <>
          <circle cx="7" cy="7" r="6.25" fill={c} />
          <path
            d="M4.4 7.2 6.2 9l3.4-3.6"
            fill="none"
            stroke="var(--primary-foreground)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="7" cy="7" r="5.5" fill="none" stroke={c} strokeWidth="1.5" />
          <path
            d={
              status === "progress"
                ? "M7 3.5A3.5 3.5 0 0 1 7 10.5Z"
                : "M7 3.5A3.5 3.5 0 1 1 3.5 7H7Z"
            }
            fill={c}
          />
        </>
      )}
    </svg>
  );
}

function PriorityIcon({ p }: { p: Issue["priority"] }) {
  if (p === 1)
    return (
      <span
        className="grid size-3.5 place-items-center rounded-[3px] bg-[#F2994A] text-[10px] leading-none font-bold text-black"
        role="img"
        aria-label="Urgent"
      >
        !
      </span>
    );
  if (p === 0)
    return (
      <svg viewBox="0 0 14 14" className="size-3.5" role="img" aria-label="No priority">
        {[3, 7, 11].map((cx) => (
          <circle key={cx} cx={cx} cy="7" r="1.1" fill="currentColor" />
        ))}
      </svg>
    );
  const level = 5 - p; // high 3, medium 2, low 1
  return (
    <svg
      viewBox="0 0 14 14"
      className="size-3.5"
      role="img"
      aria-label={["", "", "High", "Medium", "Low"][p]}
    >
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={1.5 + i * 4.25}
          y={9 - i * 3}
          width="2.75"
          height={3.5 + i * 3}
          rx="0.75"
          fill="currentColor"
          opacity={i < level ? 1 : 0.28}
        />
      ))}
    </svg>
  );
}

function Avatar({ who }: { who: string }) {
  const hue = (who.charCodeAt(0) * 37 + who.charCodeAt(1) * 11) % 360;
  return (
    <span
      className="grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-semibold text-white"
      style={{ background: `oklch(0.55 0.09 ${hue})` }}
    >
      {who}
    </span>
  );
}

const VIEWS = ["All issues", "Active", "Backlog"] as const;

function Issues() {
  const notify = useContext(NotifyContext);
  const [issues, setIssues] = useState(ISSUES);
  const [view, setView] = useState<(typeof VIEWS)[number]>("All issues");
  const [cursor, setCursor] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const list = useRef<HTMLElement>(null);

  const groups = useMemo(() => {
    const keep = (s: Status) =>
      view === "All issues"
        ? true
        : view === "Active"
          ? s === "progress" || s === "review" || s === "todo"
          : s === "backlog";
    return ORDER.filter(keep)
      .map((s) => ({ status: s, items: issues.filter((i) => i.status === s) }))
      .filter((g) => g.items.length);
  }, [issues, view]);
  const flat = groups.flatMap((g) => g.items);

  const advance = (id: string) => {
    const issue = issues.find((i) => i.id === id);
    if (!issue) return;
    const to = NEXT[issue.status];
    setIssues((all) => all.map((i) => (i.id === id ? { ...i, status: to } : i)));
    notify(`${id} moved to ${STATUS[to].label}`);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "j" || e.key === "ArrowDown") setCursor((c) => Math.min(c + 1, flat.length - 1));
    else if (e.key === "k" || e.key === "ArrowUp") setCursor((c) => Math.max(c - 1, 0));
    else if (e.key === "x" && flat[cursor]) {
      const id = flat[cursor].id;
      setPicked((s) => {
        const n = new Set(s);
        n.has(id) ? n.delete(id) : n.add(id);
        return n;
      });
    } else if (e.key === "s" && flat[cursor]) advance(flat[cursor].id);
    else return;
    e.preventDefault();
  };

  let row = -1;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-1 border-b px-4 py-2">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => {
              setView(v);
              setCursor(0);
            }}
            aria-pressed={v === view}
            className={cn(
              "drape-press rounded-[var(--radius-md)] border px-2 py-0.5 text-xs font-medium transition-colors",
              v === view
                ? "border-border bg-foreground/[0.07] text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {v}
          </button>
        ))}
        <button
          type="button"
          className="ml-auto flex items-center gap-1.5 rounded-[var(--radius-md)] border px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <SlidersHorizontal className="size-3" /> Display
        </button>
      </div>

      <section
        ref={list}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the list takes j/k like Linear's
        tabIndex={0}
        onKeyDown={onKey}
        aria-label="Issues"
        className="min-h-0 flex-1 overflow-y-auto text-[13px] outline-none"
        style={{ scrollbarWidth: "thin" }}
      >
        {groups.map((g) => (
          <div key={g.status}>
            <div className="sticky top-0 z-[1] flex items-center gap-2 bg-muted/80 px-4 py-1.5 backdrop-blur">
              <StatusIcon status={g.status} />
              <span className="font-medium">{STATUS[g.status].label}</span>
              <span className="text-muted-foreground">{g.items.length}</span>
              <Plus className="ml-auto size-3.5 text-muted-foreground" />
            </div>
            {g.items.map((it) => {
              row += 1;
              const r = row;
              const here = r === cursor;
              const on = picked.has(it.id);
              return (
                // biome-ignore lint/a11y/noStaticElementInteractions: same, rows follow the list's cursor
                <div
                  key={it.id}
                  data-selected={on || undefined}
                  onClick={() => {
                    setCursor(r);
                    list.current?.focus();
                  }}
                  onKeyDown={undefined}
                  className={cn(
                    "drape-enter group relative flex h-9 cursor-default items-center gap-3 border-b border-border/50 px-4",
                    here ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.035]",
                    on && "bg-primary/10",
                  )}
                  style={at(r)}
                >
                  {here ? <span className="absolute inset-y-0 left-0 w-0.5 bg-primary" /> : null}
                  <span className="text-muted-foreground">
                    <PriorityIcon p={it.priority} />
                  </span>
                  <span className="hidden w-16 shrink-0 font-mono text-xs text-muted-foreground @xl:block">
                    {it.id}
                  </span>
                  <button
                    type="button"
                    aria-label={`Move ${it.id} on from ${STATUS[it.status].label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      advance(it.id);
                    }}
                    className="drape-press -m-1 rounded p-1 hover:bg-foreground/10"
                  >
                    <StatusIcon status={it.status} />
                  </button>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      it.status === "done" && "text-muted-foreground",
                    )}
                  >
                    {it.title}
                  </span>
                  <span className="hidden items-center gap-1.5 @3xl:flex">
                    {it.labels.map((l) => (
                      <span
                        key={l}
                        className="flex items-center gap-1.5 rounded-full border px-2 py-px text-xs text-muted-foreground"
                      >
                        <span
                          className="size-1.5 rounded-full"
                          style={{ background: LABEL_COLOR[l] }}
                        />
                        {l}
                      </span>
                    ))}
                  </span>
                  <span className="hidden w-12 text-right text-xs text-muted-foreground @2xl:block">
                    {it.due}
                  </span>
                  <Avatar who={it.who} />
                </div>
              );
            })}
          </div>
        ))}
      </section>

      <div className="flex items-center gap-4 border-t px-4 py-1.5 text-[11px] text-muted-foreground">
        {picked.size ? (
          <span className="text-foreground">{picked.size} selected</span>
        ) : (
          <span>{flat.length} issues</span>
        )}
        <span className="ml-auto hidden gap-3 @2xl:flex">
          {[
            ["j k", "move"],
            ["x", "select"],
            ["s", "status"],
            ["⌘K", "commands"],
          ].map(([k, v]) => (
            <span key={k} className="flex items-center gap-1">
              <kbd className="rounded border bg-foreground/[0.05] px-1 font-mono text-[10px]">
                {k}
              </kbd>
              {v}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/** Scope and completed issues, day by day over a two-week cycle. */
const SCOPE = [26, 26, 28, 28, 29, 30, 30, 31, 32, 32, 33, 34, 34, 34];
const DONE = [0, 1, 3, 4, 6, 8, 9, 11, 13, 14, 16, 18];

function CycleChart() {
  const w = 640;
  const h = 170;
  const max = 36;
  const x = (i: number) => (i / 13) * w;
  const y = (v: number) => h - (v / max) * h;
  const scope = SCOPE.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const done = DONE.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="h-44 w-full overflow-visible"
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
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <line
          x1={0}
          y1={h}
          x2={w}
          y2={y(34)}
          className="stroke-muted-foreground/40"
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={scope}
          className="fill-none stroke-muted-foreground"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`${done} L${x(DONE.length - 1)} ${h} L0 ${h} Z`}
          className="drape-fade fill-primary/15"
        />
        <path
          d={done}
          className="drape-draw fill-none stroke-primary"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
        <span>Mar 3</span>
        <span>Today</span>
        <span>Mar 16</span>
      </div>
    </div>
  );
}

const PEOPLE = [
  { who: "AL", name: "Ada Lovelace", done: 6, of: 9 },
  { who: "GH", name: "Grace Hopper", done: 4, of: 8 },
  { who: "AT", name: "Alan Turing", done: 5, of: 6 },
  { who: "KJ", name: "Katherine Johnson", done: 2, of: 6 },
  { who: "LT", name: "Linus Torvalds", done: 1, of: 5 },
];

function Cycles() {
  return (
    <div className="h-full overflow-y-auto px-6 py-6" style={{ scrollbarWidth: "thin" }}>
      <div className="drape-enter flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-lg font-semibold">Cycle 24</h2>
        <span className="text-sm text-muted-foreground">Mar 3 – Mar 16 · 5 days left</span>
      </div>
      <dl className="drape-enter mt-5 flex flex-wrap gap-x-10 gap-y-3 text-sm" style={at(1)}>
        {[
          ["Scope", "34", "+8 since start"],
          ["Started", "9", "26%"],
          ["Completed", "18", "53%"],
        ].map(([k, v, n]) => (
          <div key={k}>
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={cn(
                  "size-2 rounded-full",
                  k === "Scope"
                    ? "bg-muted-foreground"
                    : k === "Started"
                      ? "bg-[#F2C94C]"
                      : "bg-primary",
                )}
              />
              {k}
            </dt>
            <dd className="mt-0.5 text-2xl font-semibold tabular-nums">
              {v} <span className="text-xs font-normal text-muted-foreground">{n}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="drape-enter mt-6" style={at(2)}>
        <CycleChart />
      </div>

      <h3 className="drape-enter mt-8 mb-2 text-xs font-medium text-muted-foreground" style={at(3)}>
        Assignees
      </h3>
      <ul
        className="drape-enter divide-y divide-border/60 border-y border-border/60 text-[13px]"
        style={at(3)}
      >
        {PEOPLE.map((p, i) => (
          <li key={p.who} className="flex items-center gap-3 py-2">
            <Avatar who={p.who} />
            <span className="w-40 truncate">{p.name}</span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <span
                className="drape-grow block h-full origin-left rounded-full bg-primary"
                style={{ width: `${(p.done / p.of) * 100}%`, ...at(i) }}
              />
            </span>
            <span className="w-24 text-right text-xs text-muted-foreground tabular-nums">
              {p.done} of {p.of} · {Math.round((p.done / p.of) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-3.5">
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {children}
    </div>
  );
}

function TeamSettings() {
  const notify = useContext(NotifyContext);
  return (
    <div className="h-full overflow-y-auto px-6 py-6" style={{ scrollbarWidth: "thin" }}>
      <div className="drape-enter mx-auto max-w-2xl">
        <h2 className="text-lg font-semibold">Engineering</h2>
        <p className="text-sm text-muted-foreground">Team settings</p>

        <h3 className="mt-7 text-xs font-medium text-muted-foreground">General</h3>
        <div className="mt-2 divide-y rounded-[var(--radius-lg)] border px-4">
          <Row title="Name" hint="Shown in the sidebar and in mentions.">
            <Input aria-label="Team name" defaultValue="Engineering" className="h-8 w-48" />
          </Row>
          <Row title="Identifier" hint="Starts every issue ID: ENG-142.">
            <Input
              aria-label="Identifier"
              defaultValue="ENG"
              maxLength={5}
              className="h-8 w-20 font-mono uppercase"
            />
          </Row>
        </div>

        <h3 className="mt-7 text-xs font-medium text-muted-foreground">Workflow</h3>
        <ul className="mt-2 divide-y rounded-[var(--radius-lg)] border text-[13px]">
          {ORDER.map((s) => (
            <li key={s} className="flex items-center gap-3 px-4 py-2.5">
              <StatusIcon status={s} />
              <span>{STATUS[s].label}</span>
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                {ISSUES.filter((i) => i.status === s).length}{" "}
                {ISSUES.filter((i) => i.status === s).length === 1 ? "issue" : "issues"}
              </span>
            </li>
          ))}
        </ul>

        <h3 className="mt-7 text-xs font-medium text-muted-foreground">Cycles</h3>
        <div className="mt-2 divide-y rounded-[var(--radius-lg)] border px-4">
          <Row title="Enable cycles" hint="Two-week cycles, starting on Mondays.">
            <Switch
              defaultChecked
              onCheckedChange={(on) => notify(on ? "Cycles on" : "Cycles off")}
              aria-label="Enable cycles"
            />
          </Row>
          <Row title="Carry over unfinished issues" hint="Move what's left into the next cycle.">
            <Switch
              defaultChecked
              onCheckedChange={() => notify("Saved")}
              aria-label="Carry over unfinished issues"
            />
          </Row>
          <Row title="Auto-archive" hint="Archive closed issues after three months.">
            <Switch onCheckedChange={() => notify("Saved")} aria-label="Auto-archive" />
          </Row>
        </div>

        <div className="mt-6 flex justify-end">
          <ActionButton size="sm" toast="Team updated" done="Updated">
            Update team
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

const COMMANDS = [
  "Create new issue",
  "Assign to me",
  "Change status…",
  "Set priority…",
  "Add label…",
  "Go to cycle",
];

function Palette({ onClose }: { onClose: () => void }) {
  const notify = useContext(NotifyContext);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const shown = COMMANDS.filter((c) => c.toLowerCase().includes(q.toLowerCase()));
  const run = (c: string) => {
    onClose();
    notify(c.replace("…", ""));
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: clicking the backdrop closes the palette
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape is handled on the input
    <div className="absolute inset-0 z-20 flex justify-center bg-black/30 pt-20" onClick={onClose}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled on the input */}
      <div
        role="dialog"
        aria-label="Commands"
        onClick={(e) => e.stopPropagation()}
        className="drape-pop h-fit w-[28rem] max-w-[90%] overflow-hidden rounded-[var(--radius-lg)] border bg-popover text-popover-foreground shadow-2xl"
      >
        <input
          // biome-ignore lint/a11y/noAutofocus: a palette opens ready to type
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setI(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowDown") setI((n) => Math.min(n + 1, shown.length - 1));
            else if (e.key === "ArrowUp") setI((n) => Math.max(n - 1, 0));
            else if (e.key === "Enter" && shown[i]) run(shown[i]);
            else return;
            e.preventDefault();
          }}
          placeholder="Type a command or search…"
          className="w-full border-b bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground"
        />
        <ul className="p-1.5 text-[13px]">
          {shown.map((c, n) => (
            <li key={c}>
              <button
                type="button"
                onMouseEnter={() => setI(n)}
                onClick={() => run(c)}
                className={cn(
                  "w-full rounded-[var(--radius-md)] px-2.5 py-1.5 text-left",
                  n === i && "bg-foreground/[0.07]",
                )}
              >
                {c}
              </button>
            </li>
          ))}
          {shown.length === 0 ? (
            <li className="px-2.5 py-1.5 text-muted-foreground">No commands</li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}

const TEAM: Array<{ key: Page; label: string; icon: typeof Layers }> = [
  { key: "overview", label: "Issues", icon: CircleDot },
  { key: "customers", label: "Cycles", icon: Layers },
  { key: "settings", label: "Settings", icon: SlidersHorizontal },
];
const TITLES: Record<Page, string> = {
  overview: "Issues",
  customers: "Cycles",
  settings: "Settings",
};

export function NightshiftShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  const [palette, setPalette] = useState(false);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: ⌘K anywhere inside the app opens the palette
    <div
      className="relative grid h-[38rem] text-[13px] @3xl:grid-cols-[13rem_1fr]"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          setPalette(true);
        }
      }}
    >
      <aside className="hidden flex-col gap-0.5 border-r bg-muted/40 p-2 @3xl:flex">
        <div className="mb-2 flex items-center gap-1">
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-md)] px-1.5 py-1 hover:bg-foreground/[0.05]"
          >
            <span className="grid size-5 place-items-center rounded-[4px] bg-primary text-[10px] font-bold text-primary-foreground">
              A
            </span>
            <span className="truncate font-medium">Acme</span>
            <ChevronDown className="size-3 text-muted-foreground" />
          </button>
          <button
            type="button"
            aria-label="Search"
            onClick={() => setPalette(true)}
            className="grid size-7 place-items-center rounded-[var(--radius-md)] text-muted-foreground hover:bg-foreground/[0.05]"
          >
            <Search className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="New issue"
            className="grid size-7 place-items-center rounded-[var(--radius-md)] border bg-background text-muted-foreground hover:text-foreground"
          >
            <SquarePen className="size-3.5" />
          </button>
        </div>
        <span className="flex items-center gap-2 rounded-[var(--radius-md)] px-2 py-1 text-muted-foreground">
          <Inbox className="size-3.5" /> Inbox
          <span className="ml-auto rounded-full bg-foreground/10 px-1.5 text-[11px] text-foreground">
            3
          </span>
        </span>
        <span className="flex items-center gap-2 rounded-[var(--radius-md)] px-2 py-1 text-muted-foreground">
          <CircleDot className="size-3.5" /> My issues
        </span>
        <p className="mt-4 mb-1 flex items-center gap-1.5 px-2 text-xs text-muted-foreground">
          <span className="grid size-4 place-items-center rounded-[3px] bg-[#4CB782]/20 text-[9px] text-[#4CB782]">
            E
          </span>
          Engineering
        </p>
        {TEAM.map((t) => {
          const Icon = t.icon;
          const on = t.key === page;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onPage(t.key)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-[var(--radius-md)] py-1 pr-2 pl-5 transition-colors",
                on
                  ? "bg-foreground/[0.08] text-foreground"
                  : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {t.label}
            </button>
          );
        })}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-col">
        <header className="flex items-center gap-2 border-b px-4 py-2.5">
          <span className="text-muted-foreground">Engineering</span>
          <span className="text-muted-foreground">›</span>
          <span className="font-medium">{TITLES[page]}</span>
          <nav className="ml-3 flex gap-1 @3xl:hidden" aria-label="Team">
            {TEAM.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => onPage(t.key)}
                className={cn(
                  "rounded px-1.5 text-xs",
                  t.key === page ? "bg-foreground/10" : "text-muted-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="ml-auto hidden items-center gap-1.5 rounded-[var(--radius-md)] border px-2 py-1 text-xs text-muted-foreground hover:text-foreground @2xl:flex"
          >
            Commands <kbd className="font-mono text-[10px]">⌘K</kbd>
          </button>
          <ActionButton
            size="sm"
            toast="ENG-152 created"
            done="Created"
            className="ml-auto @2xl:ml-0"
          >
            <Plus /> New issue
          </ActionButton>
        </header>
        <div key={page} className="drape-page min-h-0 flex-1">
          {page === "overview" ? <Issues /> : page === "customers" ? <Cycles /> : <TeamSettings />}
        </div>
      </div>

      {palette ? <Palette onClose={() => setPalette(false)} /> : null}
    </div>
  );
}
