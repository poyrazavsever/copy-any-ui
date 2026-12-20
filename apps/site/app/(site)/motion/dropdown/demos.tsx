"use client";

import {
  ArrowDownUp,
  BookOpen,
  Bot,
  Copy,
  CopyPlus,
  CreditCard,
  Download,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HelpCircle,
  Keyboard,
  Layers,
  Link2,
  Lock,
  LogOut,
  MoreHorizontal,
  Paperclip,
  PenLine,
  Plus,
  Send,
  Settings,
  Share2,
  SquareDashed,
  StickyNote,
  Trash2,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { ChipSelect } from "@/components/motion/chip-select";
import { type ComboItem, ComboSearch } from "@/components/motion/combo-search";
import { ContextMenu } from "@/components/motion/context-menu";
import { type DrillItem, DrillMenu } from "@/components/motion/drill-menu";
import { IrisMenu } from "@/components/motion/iris-menu";
import { MegaNav, type MegaNavItem } from "@/components/motion/mega-nav";
import { MenuPop, type MenuPopItem } from "@/components/motion/menu-pop";
import { MorphMenu } from "@/components/motion/morph-menu";
import { SignalBars } from "@/components/motion/signal-bars";
import { SlideSelect } from "@/components/motion/slide-select";

/** An app window mock; menus open inside it, so they work in the demo modal too. */
function Window({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-2xl min-w-0 overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="flex items-center gap-2 border-b px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-muted-foreground/25" />
        <span className="size-2.5 rounded-full bg-muted-foreground/25" />
        <span className="size-2.5 rounded-full bg-muted-foreground/25" />
        <span className="ml-2 truncate text-xs font-medium text-muted-foreground">{title}</span>
      </div>
      <div className={`relative min-w-0 ${className}`}>{children}</div>
    </div>
  );
}

/** A quiet line that says what the last choice did. */
function Status({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="min-h-5 text-xs text-muted-foreground">
      {children}
    </p>
  );
}

const triggerBtn =
  "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted";

/* 1 ─ Menu that grows from its button */

const FILES = [
  { name: "Q3 budget.xlsx", size: "84 KB", when: "Today, 09:12", icon: <FileSpreadsheet /> },
  { name: "Offsite agenda.docx", size: "22 KB", when: "Yesterday", icon: <FileText /> },
  { name: "Vendor contracts", size: "12 files", when: "Mon", icon: <FolderOpen /> },
  { name: "Onboarding checklist.md", size: "6 KB", when: "Sep 14", icon: <FileText /> },
];
const SORTS = ["Name", "Date modified", "Size", "Kind"];

export function GrowDemo() {
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("Date modified");
  const file = FILES[0]?.name ?? "";
  const fileItems: MenuPopItem[] = [
    {
      label: "New file",
      icon: <FilePlus2 />,
      shortcut: "⌘N",
      onSelect: () => setStatus("Created Untitled.txt"),
    },
    {
      label: "Open",
      icon: <FolderOpen />,
      shortcut: "⌘O",
      onSelect: () => setStatus(`Opened ${file}`),
    },
    {
      label: "Duplicate",
      icon: <CopyPlus />,
      shortcut: "⌘D",
      onSelect: () => setStatus(`Duplicated ${file}`),
    },
    { label: "Rename", icon: <PenLine />, onSelect: () => setStatus(`Renaming ${file}…`) },
    {
      label: "Download",
      icon: <Download />,
      divider: true,
      onSelect: () => setStatus(`Downloading ${file} (84 KB)`),
    },
    {
      label: "Move to trash",
      icon: <Trash2 />,
      shortcut: "⌘⌫",
      danger: true,
      divider: true,
      onSelect: () => setStatus(`Moved ${file} to trash`),
    },
  ];
  const sortItems: MenuPopItem[] = SORTS.map((s, i) => ({
    label: s,
    checked: s === sort,
    section: i === 0 ? "Sort by" : undefined,
    onSelect: () => setSort(s),
  }));
  return (
    <Window title="Shared drive" className="min-h-[24rem]">
      <div className="flex items-center gap-1 border-b px-3 py-2">
        <MenuPop
          label="File"
          trigger="File"
          items={fileItems}
          triggerClassName={triggerBtn}
          menuClassName="w-56"
        />
        <span className="ml-1 hidden text-xs text-muted-foreground sm:inline">{file} selected</span>
        <span className="ml-auto" />
        <MenuPop
          label="Sort"
          align="end"
          trigger={
            <>
              <ArrowDownUp className="size-4" aria-hidden />
              <span className="hidden sm:inline">{sort}</span>
            </>
          }
          items={sortItems}
          triggerClassName={triggerBtn}
          menuClassName="w-48"
        />
      </div>
      <ul className="divide-y px-1">
        {FILES.map((f, i) => (
          <li
            key={f.name}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm ${i === 0 ? "bg-primary/5" : ""}`}
          >
            <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
              {f.icon}
            </span>
            <span className="min-w-0 flex-1 truncate">{f.name}</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">{f.when}</span>
            <span className="w-14 text-right text-xs text-muted-foreground">{f.size}</span>
          </li>
        ))}
      </ul>
      <div className="px-4 py-3">
        <Status>{status}</Status>
      </div>
    </Window>
  );
}

/* 2 ─ A pill that becomes the menu */

const MODELS = [
  { id: "quill", name: "Quill 4", note: "Thorough, for long documents" },
  { id: "quill-mini", name: "Quill 4 Mini", note: "Quick answers, lower cost" },
  { id: "ledger", name: "Ledger", note: "Tables, numbers and sums" },
  { id: "draft", name: "Draft 2", note: "Short replies and rewrites" },
];
const EFFORTS = ["Low", "Medium", "High"];

/** Arrow keys move between options in a small list; Enter or Space picks. */
function rovingKeys(e: KeyboardEvent<HTMLElement>, next: "vertical" | "horizontal") {
  const keys = next === "vertical" ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  const items = [...(e.currentTarget.querySelectorAll<HTMLElement>("[data-roving]") ?? [])];
  const at = items.indexOf(document.activeElement as HTMLElement);
  const d = e.key === keys[0] ? 1 : -1;
  items[(at + d + items.length) % items.length]?.click();
  items[(at + d + items.length) % items.length]?.focus();
}

export function MorphDemo() {
  const id = useId();
  const [model, setModel] = useState("quill");
  const [effort, setEffort] = useState(1);
  const current = MODELS.find((m) => m.id === model) ?? MODELS[0];
  return (
    <Window title="Assistant" className="flex min-h-[27rem] flex-col justify-end gap-4 p-4">
      <div className="grid gap-3 text-sm">
        <p className="max-w-[85%] justify-self-end rounded-2xl rounded-br-md bg-muted px-3.5 py-2">
          Which March invoices are still unpaid?
        </p>
        <p className="max-w-[85%] rounded-2xl rounded-bl-md border px-3.5 py-2 text-muted-foreground">
          Three: #1043 to Halden Print (€1,240), #1047 to Ostrova Studio (€380) and #1051 to Marrow
          &amp; Co (€2,015).
        </p>
      </div>
      <div className="rounded-2xl border bg-background p-2.5">
        <p className="px-1.5 pt-1 pb-3 text-sm text-muted-foreground">
          Draft a reminder for the oldest one…
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Attach a file"
            className="grid size-8 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Paperclip className="size-4" aria-hidden />
          </button>
          <MorphMenu
            side="top"
            label="Model and effort"
            pill={
              <>
                <Bot className="size-3.5 text-muted-foreground" aria-hidden />
                {current?.name}
                <span className="text-muted-foreground">· {EFFORTS[effort]}</span>
              </>
            }
            pillClassName="bg-muted hover:bg-muted/70"
            panelClassName="w-[min(17rem,calc(100vw-8rem))] p-1.5 pb-2"
          >
            {(close) => (
              <div className="grid gap-1">
                <p
                  id={`${id}-models`}
                  className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"
                >
                  Model
                </p>
                <div
                  role="listbox"
                  aria-labelledby={`${id}-models`}
                  onKeyDown={(e) => rovingKeys(e, "vertical")}
                >
                  {MODELS.map((m) => (
                    <div
                      key={m.id}
                      data-roving
                      role="option"
                      aria-selected={m.id === model}
                      tabIndex={m.id === model ? 0 : -1}
                      onClick={(e) => {
                        setModel(m.id);
                        if (e.detail > 0) close();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setModel(m.id);
                          close();
                        }
                      }}
                      className="flex cursor-default items-center gap-2 rounded-lg px-2 py-1.5 outline-none select-none hover:bg-accent focus-visible:bg-accent"
                    >
                      <span className="grid min-w-0 flex-1">
                        <span className="text-sm font-medium">{m.name}</span>
                        <span className="truncate text-xs text-muted-foreground">{m.note}</span>
                      </span>
                      {m.id === model && (
                        <svg
                          aria-hidden
                          viewBox="0 0 16 16"
                          className="size-4 shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mx-0.5 my-1 h-px bg-border" />
                <p
                  id={`${id}-effort`}
                  className="px-2 pb-1 text-xs font-medium text-muted-foreground"
                >
                  Effort
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby={`${id}-effort`}
                  onKeyDown={(e) => rovingKeys(e, "horizontal")}
                  className="relative mx-1 grid grid-cols-3 rounded-lg bg-muted p-0.5"
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-md bg-background shadow-sm transition-transform duration-(--dui-duration-base) ease-(--dui-ease-out) motion-reduce:transition-none"
                    style={{ transform: `translateX(${effort * 100}%)` }}
                  />
                  {EFFORTS.map((label, i) => (
                    // biome-ignore lint/a11y/useSemanticElements: a segmented switch styled as buttons, with radio semantics.
                    <button
                      key={label}
                      type="button"
                      data-roving
                      role="radio"
                      aria-checked={i === effort}
                      tabIndex={i === effort ? 0 : -1}
                      onClick={() => setEffort(i)}
                      className={`relative rounded-md py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        i === effort ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </MorphMenu>
          <button
            type="button"
            aria-label="Send"
            className="ml-auto grid size-8 place-items-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Send className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </Window>
  );
}

/* 3 ─ A highlight that slides between options */

const DIGESTS = [
  { value: "hourly", label: "Every hour", hint: "Only if something changed" },
  { value: "daily", label: "Daily at 9:00", hint: "One email each morning" },
  { value: "weekly", label: "Weekly on Monday", hint: "A summary of the week" },
  { value: "mentions", label: "Only when mentioned", hint: "Replies and @mentions" },
  { value: "never", label: "Never", hint: "You can still check the inbox" },
];

export function SlideSelectDemo() {
  const [digest, setDigest] = useState("daily");
  return (
    <Window title="Settings · Notifications" className="min-h-[27rem] p-5 sm:p-6">
      <div className="grid max-w-sm gap-5">
        <div className="grid gap-1">
          <h3 className="font-heading text-lg font-semibold">Email digest</h3>
          <p className="text-sm text-muted-foreground">
            How often we gather comments and assignments into one email.
          </p>
        </div>
        <SlideSelect
          label="Send me a digest"
          options={DIGESTS}
          value={digest}
          onChange={setDigest}
        />
        <p className="text-xs text-muted-foreground">
          Next one:{" "}
          {digest === "never"
            ? "none scheduled"
            : digest === "hourly"
              ? "in 40 minutes"
              : digest === "weekly"
                ? "Monday, 9:00"
                : digest === "mentions"
                  ? "when someone mentions you"
                  : "tomorrow, 9:00"}
        </p>
      </div>
    </Window>
  );
}

/* 4 ─ Priority bars that move */

type Level = 0 | 1 | 2 | 3 | 4;
const LEVELS: { label: string; tone: string }[] = [
  { label: "No priority", tone: "text-muted-foreground" },
  { label: "Low", tone: "text-foreground/70" },
  { label: "Medium", tone: "text-foreground/80" },
  { label: "High", tone: "text-foreground" },
  { label: "Urgent", tone: "text-[oklch(0.65_0.19_45)] dark:text-[oklch(0.75_0.16_55)]" },
];
const ISSUES = [
  { key: "FIN-214", title: "Refund webhook retries twice", level: 4 as Level },
  { key: "FIN-209", title: "Export invoices as CSV", level: 2 as Level },
  { key: "FIN-198", title: "Tax rate missing for Norway", level: 3 as Level },
  { key: "FIN-187", title: "Tidy up the payout emails", level: 0 as Level },
];

function PriorityPicker({ level, onChange }: { level: Level; onChange: (l: Level) => void }) {
  const items: MenuPopItem[] = LEVELS.map((l, i) => ({
    label: l.label,
    checked: i === level,
    icon: <SignalBars level={i as Level} className={l.tone} />,
    onSelect: () => onChange(i as Level),
  }));
  const tone = LEVELS[level]?.tone ?? "";
  return (
    <MenuPop
      label="Priority"
      motion="drop"
      trigger={
        <>
          <SignalBars level={level} className={tone} />
          <span className="sr-only">Priority: {LEVELS[level]?.label}</span>
        </>
      }
      items={items}
      triggerClassName="drape-bars-host grid size-8 place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted"
      menuClassName="w-44"
    />
  );
}

export function PriorityDemo() {
  const [levels, setLevels] = useState<Level[]>(ISSUES.map((i) => i.level));
  return (
    <Window title="Payments · Backlog" className="min-h-[24rem]">
      <ul className="divide-y">
        {ISSUES.map((issue, i) => (
          <li key={issue.key} className="flex items-center gap-2 px-3 py-2 text-sm">
            <PriorityPicker
              level={levels[i] ?? 0}
              onChange={(l) => setLevels((ls) => ls.map((x, j) => (j === i ? l : x)))}
            />
            <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">
              {issue.key}
            </span>
            <span className="min-w-0 flex-1 truncate">{issue.title}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

/* 5 ─ A submenu that slides in */

const PROJECTS = ["Billing revamp", "Onboarding", "Q3 roadmap", "Mobile app", "Design system"];

export function DrillDemo() {
  const [status, setStatus] = useState("");
  const doc = "Brand guidelines v3.pdf";
  const items: DrillItem[] = [
    { label: "Open", icon: <FolderOpen />, meta: "⌘O", onSelect: () => setStatus(`Opened ${doc}`) },
    { label: "Rename", icon: <PenLine />, onSelect: () => setStatus(`Renaming ${doc}…`) },
    {
      label: "Move to",
      icon: <Layers />,
      children: PROJECTS.map((p, i) => ({
        label: p,
        meta: `${[12, 4, 9, 21, 7][i]}`,
        onSelect: () => setStatus(`Moved to ${p}`),
      })),
    },
    {
      label: "Share",
      icon: <Share2 />,
      children: [
        { label: "Copy link", icon: <Link2 />, onSelect: () => setStatus("Link copied") },
        {
          label: "Invite people",
          icon: <UserPlus />,
          onSelect: () => setStatus("Invite dialog would open"),
        },
        {
          label: "Export as",
          icon: <Download />,
          children: ["PDF", "PNG images", "Markdown"].map((f) => ({
            label: f,
            onSelect: () => setStatus(`Exporting as ${f}`),
          })),
        },
      ],
    },
    {
      label: "Delete",
      icon: <Trash2 />,
      danger: true,
      onSelect: () => setStatus(`Deleted ${doc}`),
    },
  ];
  return (
    <Window title="Brand · Files" className="min-h-[22rem] p-3">
      <div className="flex items-center gap-3 rounded-xl border px-3 py-2.5">
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
        >
          <FileText className="size-4" />
        </span>
        <span className="grid min-w-0 flex-1">
          <span className="truncate text-sm font-medium">{doc}</span>
          <span className="truncate text-xs text-muted-foreground">
            4.2 MB · edited by Jonah Reyes
          </span>
        </span>
        <DrillMenu
          label={`Actions for ${doc}`}
          trigger={<MoreHorizontal className="size-4" aria-hidden />}
          items={items}
          triggerClassName="grid size-8 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted"
        />
      </div>
      <div className="px-1 pt-3">
        <Status>{status}</Status>
      </div>
    </Window>
  );
}

/* 6 ─ Account menu that opens like an iris */

export function ProfileDemo() {
  const [status, setStatus] = useState("");
  const say = (s: string) => () => setStatus(s);
  const items: MenuPopItem[] = [
    { label: "Profile", icon: <User />, shortcut: "⌘P", onSelect: say("Opened your profile") },
    { label: "Settings", icon: <Settings />, shortcut: "⌘,", onSelect: say("Opened settings") },
    { label: "Billing", icon: <CreditCard />, onSelect: say("Opened billing") },
    { label: "Invite teammates", icon: <Users />, onSelect: say("Opened invites"), divider: true },
    {
      label: "Keyboard shortcuts",
      icon: <Keyboard />,
      shortcut: "?",
      onSelect: say("Showing shortcuts"),
    },
    { label: "Help center", icon: <HelpCircle />, onSelect: say("Opened help") },
    {
      label: "Sign out",
      icon: <LogOut />,
      shortcut: "⇧⌘Q",
      divider: true,
      onSelect: say("Signed out (not really)"),
    },
  ];
  const avatar = (size: string) => (
    <span
      aria-hidden
      className={`grid ${size} shrink-0 place-items-center rounded-full bg-[oklch(0.82_0.08_200)] text-xs font-semibold text-[oklch(0.3_0.06_220)] dark:bg-[oklch(0.45_0.08_210)] dark:text-[oklch(0.95_0.02_200)]`}
    >
      MO
    </span>
  );
  return (
    <Window title="Studio dashboard" className="min-h-[27rem]">
      <div className="flex items-center gap-3 border-b px-4 py-2.5">
        <span className="text-sm font-semibold">Overview</span>
        <span className="hidden text-sm text-muted-foreground sm:inline">Projects</span>
        <span className="hidden text-sm text-muted-foreground sm:inline">Reports</span>
        <span className="ml-auto" />
        <IrisMenu
          label="Account"
          trigger={
            <span className="relative block">
              {avatar("size-8")}
              <span
                aria-hidden
                className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card bg-[oklch(0.7_0.16_150)]"
              />
            </span>
          }
          triggerClassName="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          header={
            <div className="flex items-center gap-3">
              {avatar("size-10")}
              <span className="grid min-w-0 flex-1">
                <span className="truncate text-sm font-semibold">Mira Ostrova</span>
                <span className="truncate text-xs text-muted-foreground">mira@studio.example</span>
              </span>
              <span className="rounded-full border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                Team
              </span>
            </div>
          }
          items={items}
        />
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">
        {[
          ["Open tasks", "18"],
          ["Due this week", "6"],
          ["Hours logged", "31.5"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border p-3">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">{v}</p>
          </div>
        ))}
        <div className="sm:col-span-3">
          <Status>{status}</Status>
        </div>
      </div>
    </Window>
  );
}

/* 7 ─ Ticks that become chips */

const dot = (c: string) => (
  <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: c }} />
);
const LABELS = [
  { value: "bug", label: "Bug", mark: dot("oklch(0.65 0.2 25)") },
  { value: "design", label: "Design", mark: dot("oklch(0.65 0.17 300)") },
  { value: "backend", label: "Backend", mark: dot("oklch(0.62 0.14 240)") },
  { value: "docs", label: "Docs", mark: dot("oklch(0.7 0.12 160)") },
  { value: "customer", label: "Customer request", mark: dot("oklch(0.75 0.15 75)") },
  { value: "tech-debt", label: "Tech debt", mark: dot("oklch(0.6 0.02 260)") },
];

export function ChipsDemo() {
  const [value, setValue] = useState(["design", "backend"]);
  return (
    <Window title="New task" className="min-h-[28rem] p-5 sm:p-6">
      <div className="grid max-w-md gap-4">
        <div className="grid gap-1.5">
          <span className="text-sm font-medium">Title</span>
          <div className="flex h-10 items-center rounded-lg border bg-background px-3 text-sm">
            Show tax lines on the invoice PDF
          </div>
        </div>
        <ChipSelect
          label="Labels"
          options={LABELS}
          value={value}
          onChange={setValue}
          placeholder="Add labels…"
        />
        <p className="text-xs text-muted-foreground">
          {value.length} label{value.length === 1 ? "" : "s"}. Backspace in the field removes the
          last one.
        </p>
      </div>
    </Window>
  );
}

/* 8 ─ Search with highlighted matches */

const SEARCH: ComboItem[] = [
  { id: "f1", group: "Files", label: "Q3 budget.xlsx", meta: "Finance", icon: <FileSpreadsheet /> },
  { id: "f2", group: "Files", label: "Offsite agenda.docx", meta: "Team", icon: <FileText /> },
  {
    id: "f3",
    group: "Files",
    label: "Onboarding checklist.md",
    meta: "People ops",
    icon: <FileText />,
  },
  { id: "f4", group: "Files", label: "Invoice template.pdf", meta: "Finance", icon: <FileText /> },
  { id: "f5", group: "Files", label: "Brand guidelines v3.pdf", meta: "Brand", icon: <FileText /> },
  { id: "p1", group: "People", label: "Mira Ostrova", meta: "Design lead", icon: <User /> },
  { id: "p2", group: "People", label: "Jonah Reyes", meta: "Finance", icon: <User /> },
  { id: "p3", group: "People", label: "Ada Lindqvist", meta: "Engineering", icon: <User /> },
  { id: "p4", group: "People", label: "Tomás Herrera", meta: "Support", icon: <User /> },
  { id: "c1", group: "Actions", label: "Create invoice", meta: "⌘I", icon: <Plus /> },
  { id: "c2", group: "Actions", label: "Invite teammate", meta: "⌘⇧I", icon: <UserPlus /> },
  { id: "c3", group: "Actions", label: "Open billing settings", icon: <Settings /> },
  { id: "c4", group: "Actions", label: "Read the onboarding guide", icon: <BookOpen /> },
];

export function ComboDemo() {
  const [status, setStatus] = useState("Try “in”, “on” or “ra”.");
  return (
    <Window title="Workspace" className="min-h-[27rem] p-5 sm:p-6">
      <div className="grid max-w-md gap-3">
        <ComboSearch
          label="Search files, people and actions"
          placeholder="Search files, people, actions…"
          items={SEARCH}
          recent={["f1", "p2", "c1"]}
          onPick={(item) => setStatus(`Opened “${item.label}”`)}
        />
        <Status>{status}</Status>
      </div>
    </Window>
  );
}

/* 9 ─ Right-click menu at the pointer */

interface Shape {
  id: number;
  label: string;
  kind: "note" | "frame" | "image";
  x: number;
  y: number;
  locked?: boolean;
}
const START: Shape[] = [
  { id: 1, label: "Hero photo", kind: "image", x: 8, y: 10 },
  { id: 2, label: "Ask legal about the copy", kind: "note", x: 52, y: 14 },
  { id: 3, label: "Pricing card", kind: "frame", x: 30, y: 52 },
  { id: 4, label: "Swap to the warmer grey", kind: "note", x: 58, y: 60 },
];

export function ContextDemo() {
  const [shapes, setShapes] = useState(START);
  const [sel, setSel] = useState<number | null>(null);
  const next = useRef(10);
  const target = shapes.find((s) => s.id === sel);
  const update = (fn: (list: Shape[]) => Shape[]) => setShapes((l) => fn(l));
  const items: MenuPopItem[] = target
    ? [
        {
          label: "Bring to front",
          shortcut: "⌘]",
          onSelect: () => update((l) => [...l.filter((s) => s.id !== target.id), target]),
        },
        {
          label: "Send to back",
          shortcut: "⌘[",
          onSelect: () => update((l) => [target, ...l.filter((s) => s.id !== target.id)]),
        },
        {
          label: "Duplicate",
          icon: <Copy />,
          shortcut: "⌘D",
          divider: true,
          onSelect: () => {
            const id = next.current++;
            update((l) => [
              ...l,
              {
                ...target,
                id,
                locked: false,
                x: Math.min(70, target.x + 5),
                y: Math.min(70, target.y + 7),
              },
            ]);
            setSel(id);
          },
        },
        {
          label: target.locked ? "Unlock" : "Lock",
          icon: <Lock />,
          shortcut: "⇧⌘L",
          onSelect: () =>
            update((l) => l.map((s) => (s.id === target.id ? { ...s, locked: !s.locked } : s))),
        },
        {
          label: "Delete",
          icon: <Trash2 />,
          shortcut: "⌫",
          danger: true,
          divider: true,
          disabled: !!target.locked,
          onSelect: () => {
            update((l) => l.filter((s) => s.id !== target.id));
            setSel(null);
          },
        },
      ]
    : [
        {
          label: "Add sticky note",
          icon: <StickyNote />,
          shortcut: "N",
          onSelect: () => {
            const id = next.current++;
            update((l) => [...l, { id, label: "New note", kind: "note", x: 40, y: 34 }]);
            setSel(id);
          },
        },
        {
          label: "Add frame",
          icon: <SquareDashed />,
          shortcut: "F",
          onSelect: () => {
            const id = next.current++;
            update((l) => [...l, { id, label: "Frame", kind: "frame", x: 12, y: 40 }]);
            setSel(id);
          },
        },
        { label: "Paste", shortcut: "⌘V", disabled: true, divider: true },
        { label: "Reset board", shortcut: "⇧R", onSelect: () => update(() => START) },
      ];

  return (
    <Window title="Moodboard · Spring launch" className="p-0">
      <ContextMenu
        label="Board. Right-click, long-press, or press Shift+F10 on a card for actions."
        menuLabel={target ? `${target.label} actions` : "Board actions"}
        items={items}
        onOpen={(el) => {
          const card = el?.closest<HTMLElement>("[data-shape]");
          setSel(card ? Number(card.dataset.shape) : null);
        }}
        className="h-[24rem] overflow-hidden bg-[radial-gradient(circle,color-mix(in_oklab,var(--foreground)_14%,transparent)_1px,transparent_1px)] bg-size-[18px_18px]"
      >
        {shapes.map((s) => (
          <button
            key={s.id}
            type="button"
            data-shape={s.id}
            aria-pressed={sel === s.id}
            onClick={() => setSel(s.id)}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className={`absolute grid w-[38%] max-w-44 gap-1 rounded-lg border p-2 text-left text-xs shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              sel === s.id ? "ring-2 ring-primary" : ""
            } ${s.kind === "note" ? "bg-[oklch(0.95_0.07_95)] text-[oklch(0.3_0.03_80)] dark:bg-[oklch(0.42_0.07_90)] dark:text-[oklch(0.96_0.02_95)]" : "bg-card"}`}
          >
            {s.kind === "image" && (
              <span
                aria-hidden
                className="block h-12 rounded bg-[linear-gradient(135deg,oklch(0.8_0.06_220),oklch(0.72_0.08_160))] dark:opacity-80"
              />
            )}
            {s.kind === "frame" && (
              <span
                aria-hidden
                className="grid h-12 place-items-center rounded border border-dashed text-[10px] text-muted-foreground"
              >
                €24 / month
              </span>
            )}
            <span className="flex items-center gap-1 font-medium">
              {s.locked && <Lock className="size-3 shrink-0" aria-label="Locked" />}
              <span className="truncate">{s.label}</span>
            </span>
          </button>
        ))}
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-background/80 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur">
          Right-click a card or the board
        </span>
      </ContextMenu>
    </Window>
  );
}

/* 10 ─ A mega menu whose panel follows */

const linkCls =
  "group/link flex gap-3 rounded-lg p-2 outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring";

function NavLink({
  title,
  text,
  icon,
  close,
}: {
  title: string;
  text?: string;
  icon?: ReactNode;
  close: () => void;
}) {
  return (
    <a
      href={`#${title.toLowerCase().replace(/\W+/g, "-")}`}
      onClick={(e) => {
        e.preventDefault();
        close();
      }}
      className={linkCls}
    >
      {icon && (
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-md border bg-background text-muted-foreground [&_svg]:size-4"
        >
          {icon}
        </span>
      )}
      <span className="grid min-w-0">
        <span className="text-sm font-medium">{title}</span>
        {text && <span className="text-xs text-muted-foreground">{text}</span>}
      </span>
    </a>
  );
}

const MEGA: MegaNavItem[] = [
  {
    label: "Product",
    width: 500,
    content: (close) => (
      <div className="grid gap-0.5 p-2 min-[520px]:grid-cols-2">
        <NavLink
          close={close}
          icon={<FileText />}
          title="Invoices"
          text="Send, chase and reconcile"
        />
        <NavLink
          close={close}
          icon={<CreditCard />}
          title="Payments"
          text="Cards, transfers, payouts"
        />
        <NavLink
          close={close}
          icon={<FileSpreadsheet />}
          title="Reports"
          text="Cash flow at a glance"
        />
        <NavLink
          close={close}
          icon={<Users />}
          title="Client portal"
          text="One link per customer"
        />
      </div>
    ),
  },
  {
    label: "Teams",
    width: 340,
    content: (close) => (
      <div className="grid gap-0.5 p-2">
        <NavLink close={close} title="For freelancers" text="Get paid without the follow-ups" />
        <NavLink close={close} title="For studios" text="Shared clients, split invoices" />
        <NavLink close={close} title="For accountants" text="Read-only access for your books" />
      </div>
    ),
  },
  {
    label: "Learn",
    width: 420,
    content: (close) => (
      <div className="grid gap-2 p-2 min-[460px]:grid-cols-[1fr_1.1fr]">
        <div className="grid content-start gap-0.5">
          <NavLink close={close} title="Guides" />
          <NavLink close={close} title="Changelog" />
          <NavLink close={close} title="Help center" />
        </div>
        {/* biome-ignore lint/a11y/useValidAnchor: a demo link that stays on the page. */}
        <a
          href="#late-payments"
          onClick={(e) => {
            e.preventDefault();
            close();
          }}
          className="grid content-end gap-1 rounded-lg bg-muted p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="text-[11px] font-medium text-muted-foreground uppercase">
            Article · 6 min
          </span>
          <span className="text-sm font-semibold">
            How to ask for a late payment without losing the client
          </span>
        </a>
      </div>
    ),
  },
];

export function MegaDemo() {
  return (
    <Window title="harborline.example" className="min-h-[30rem]">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden className="size-5 rounded-md bg-primary" />
          Harborline
        </span>
        <MegaNav
          label="Main"
          items={MEGA}
          className="order-last w-full sm:order-none sm:w-auto sm:flex-1"
          after={
            <li className="hidden sm:block">
              {/* biome-ignore lint/a11y/useValidAnchor: a demo link that stays on the page. */}
              <a
                href="#pricing"
                onClick={(e) => e.preventDefault()}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                Pricing
              </a>
            </li>
          }
        />
        <button
          type="button"
          className="ml-auto rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground sm:ml-0"
        >
          Start free
        </button>
      </header>
      <div className="grid gap-3 px-5 py-14 text-center sm:px-10">
        <h3 className="font-heading text-2xl font-semibold sm:text-3xl">
          Invoices that chase themselves
        </h3>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          Move between Product, Teams and Learn: one panel slides and resizes to follow you.
        </p>
      </div>
    </Window>
  );
}
