"use client";

import {
  ArrowRight,
  Bold,
  Check,
  CloudOff,
  CornerDownLeft,
  FileDown,
  FileText,
  Folder,
  FolderPlus,
  Hash,
  Inbox,
  Italic,
  Link as LinkIcon,
  List,
  ListMusic,
  ListOrdered,
  Lock,
  Pause,
  Play,
  Plus,
  Quote,
  Redo2,
  RefreshCw,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Strikethrough,
  TriangleAlert,
  Underline,
  Undo2,
  Users,
} from "lucide-react";
import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { ConsentBanner } from "@/components/motion/consent-banner";
import { GlideTooltips } from "@/components/motion/glide-tooltip";
import { HoverCard } from "@/components/motion/hover-card";
import { OriginDialog } from "@/components/motion/origin-dialog";
import { DrawerLayout } from "@/components/motion/side-drawer";
import { ToastMorph } from "@/components/motion/toast-morph";
import { type LightboxItem, ZoomLightbox } from "@/components/motion/zoom-lightbox";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

/* ----------------------------------------------------------------------------------------
 * Shared pieces
 * ------------------------------------------------------------------------------------- */

/** A mock app window. Its body is the box every popup here opens inside. */
function AppWindow({
  title,
  children,
  className = "h-[30rem]",
  onKeyDown,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: listens for a shortcut while focus is inside
    <div
      onKeyDown={onKeyDown}
      className={`mx-auto flex w-full max-w-3xl min-w-0 flex-col overflow-hidden rounded-2xl border bg-background text-foreground shadow-sm ${className}`}
    >
      <div className="flex h-10 shrink-0 items-center gap-2 border-b bg-muted/40 px-4">
        <span aria-hidden className="flex gap-1.5">
          <i className="size-2.5 rounded-full bg-foreground/15" />
          <i className="size-2.5 rounded-full bg-foreground/15" />
          <i className="size-2.5 rounded-full bg-foreground/15" />
        </span>
        <span className="ml-2 truncate text-xs text-muted-foreground">{title}</span>
      </div>
      <div data-popover-bounds className="relative min-h-0 flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

const SCENES = [
  { sky: "#f3c9a5", sun: "#f08a5d", far: "#b8686a", near: "#6b3f57", sea: null },
  { sky: "#bcd9e8", sun: "#fdf3d8", far: "#7fa7bd", near: "#3f6b7f", sea: "#5b8ea6" },
  { sky: "#e9e2c9", sun: "#d9a441", far: "#9aa77a", near: "#56704a", sea: null },
  { sky: "#2b2d4a", sun: "#e8e1c5", far: "#474a73", near: "#1b1c30", sea: "#30345a" },
  { sky: "#f6d9d0", sun: "#e2725b", far: "#c99a8c", near: "#8a5a5a", sea: "#d79f8e" },
  { sky: "#cfe3d6", sun: "#fbf7ea", far: "#8fb59e", near: "#3e6f5a", sea: null },
];

/** A stand-in photograph: a flat landscape in a few colours. Fills its box. */
function Scene({ v, className = "" }: { v: number; className?: string }) {
  const s = SCENES[v % SCENES.length];
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={`absolute inset-0 size-full ${className}`}
    >
      <rect width="400" height="300" fill={s.sky} />
      <circle cx={110 + v * 37} cy={95 + (v % 3) * 12} r="34" fill={s.sun} />
      <path
        d={`M0 ${190 - v * 4} Q 90 ${130 + v * 6} 190 175 T 400 ${150 + v * 5} V300 H0Z`}
        fill={s.far}
      />
      {s.sea ? (
        <rect y="222" width="400" height="78" fill={s.sea} />
      ) : (
        <path d={`M0 250 Q 120 ${200 - v * 3} 240 238 T 400 222 V300 H0Z`} fill={s.near} />
      )}
      {s.sea && (
        <path d="M0 222 Q 100 208 200 222 T 400 222 V232 H0Z" fill={s.near} opacity="0.55" />
      )}
    </svg>
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ----------------------------------------------------------------------------------------
 * 1. Dialog that grows from its button
 * ------------------------------------------------------------------------------------- */

const TEMPLATES = ["Blank", "Roadmap", "Sprint board"] as const;

export function GrowFromButtonDemo() {
  const titleId = useId();
  const nameId = useId();
  const trigger = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [template, setTemplate] = useState<(typeof TEMPLATES)[number]>("Blank");
  const [projects, setProjects] = useState([
    { name: "Autumn catalogue", meta: "Roadmap · 12 tasks" },
    { name: "Checkout rewrite", meta: "Sprint board · 31 tasks" },
    { name: "Support macros", meta: "Blank · 4 tasks" },
  ]);
  const openFrom = (e: React.MouseEvent<HTMLElement>) => {
    trigger.current = e.currentTarget;
    setName("");
    setOpen(true);
  };
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim() || "Untitled project";
    setProjects((p) => [{ name: n, meta: `${template} · 0 tasks` }, ...p]);
    setOpen(false);
  };
  return (
    <AppWindow title="Ledgerline — Projects">
      <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-semibold">Projects</h3>
            <p className="text-sm text-muted-foreground">{projects.length} active</p>
          </div>
          <Button onClick={openFrom} aria-haspopup="dialog" aria-expanded={open}>
            <Plus /> New project
          </Button>
        </div>
        <ul className="grid min-h-0 gap-2 overflow-y-auto">
          {projects.map((p) => (
            <li
              key={p.name}
              className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
                <Folder className="size-4 text-muted-foreground" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{p.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{p.meta}</span>
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={openFrom}
          aria-haspopup="dialog"
          className="mt-auto flex items-center gap-3 self-start rounded-xl border border-dashed px-3 py-2.5 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <FolderPlus className="size-4" /> Start from a template
        </button>
      </div>
      <OriginDialog
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={trigger}
        labelledBy={titleId}
        className="max-w-sm rounded-2xl border bg-card p-5 text-card-foreground shadow-xl"
      >
        <form onSubmit={create} className="grid gap-4">
          <div>
            <h4 id={titleId} className="font-heading text-base font-semibold">
              New project
            </h4>
            <p className="text-sm text-muted-foreground">Give it a name and a starting layout.</p>
          </div>
          <label htmlFor={nameId} className="grid gap-1.5 text-sm font-medium">
            Name
            <input
              id={nameId}
              data-autofocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Winter newsletter"
              className="h-9 rounded-lg border bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <fieldset className="grid gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">Layout</legend>
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.map((t) => (
                <label
                  key={t}
                  className="cursor-pointer rounded-lg border px-3 py-1.5 text-sm has-checked:border-foreground has-checked:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  <input
                    type="radio"
                    name="template"
                    className="sr-only"
                    checked={template === t}
                    onChange={() => setTemplate(t)}
                  />
                  {t}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </OriginDialog>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 2. Bottom sheet
 * ------------------------------------------------------------------------------------- */

const QUEUE = [
  ["Harbour Lights", "Marla Quist", "3:41"],
  ["Paper Boats", "The Lowfields", "4:02"],
  ["Slow Weather", "Ines Albero", "3:15"],
  ["Northbound", "Marla Quist", "5:08"],
  ["Glasshouse", "Tomas Reyne", "2:57"],
  ["Small Hours", "The Lowfields", "4:26"],
  ["Copper Wire", "Ines Albero", "3:33"],
  ["Last Ferry", "Odile Mart", "4:49"],
] as const;

export function SheetDemo() {
  const titleId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [current, setCurrent] = useState(-1);
  const now = current < 0 ? (["Low Tide", "Marla Quist", "3:58"] as const) : QUEUE[current];
  return (
    <AppWindow title="Tidewell — Now playing" className="h-[32rem] max-w-md">
      <div className="flex h-full flex-col items-center justify-center gap-5 p-6">
        <div className="relative aspect-square w-44 overflow-hidden rounded-2xl shadow-lg sm:w-52">
          <Scene v={current < 0 ? 1 : current} />
        </div>
        <div className="text-center">
          <p className="font-heading text-lg font-semibold">{now[0]}</p>
          <p className="text-sm text-muted-foreground">{now[1]}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" aria-label="Previous">
            <SkipBack />
          </Button>
          <Button
            size="icon-lg"
            className="rounded-full"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next">
            <SkipForward />
          </Button>
        </div>
        <Button
          ref={trigger}
          variant="outline"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <ListMusic /> Up next · {QUEUE.length}
        </Button>
      </div>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={titleId}
        triggerRef={trigger}
        snaps={[0.55, 1]}
        className="rounded-t-2xl border-t bg-card text-card-foreground shadow-[0_-12px_40px_-12px_rgb(0_0_0/0.25)]"
        header={
          <div className="flex items-baseline justify-between gap-3 px-5 pb-3">
            <h4 id={titleId} className="font-heading text-base font-semibold">
              Up next
            </h4>
            <span className="text-xs text-muted-foreground">8 songs · 31 min</span>
          </div>
        }
      >
        <ol className="grid gap-0.5 px-2 pb-4">
          {QUEUE.map(([song, artist, time], i) => (
            <li key={song}>
              <button
                type="button"
                onClick={() => {
                  setCurrent(i);
                  setPlaying(true);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="relative size-9 shrink-0 overflow-hidden rounded-md">
                  <Scene v={i} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{song}</span>
                  <span className="block truncate text-xs text-muted-foreground">{artist}</span>
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">{time}</span>
              </button>
            </li>
          ))}
        </ol>
      </BottomSheet>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 3. Side drawer that pushes the page
 * ------------------------------------------------------------------------------------- */

const ORDERS = [
  { id: "#4821", who: "Noor Haddad", total: "$128.40", status: "Paid" },
  { id: "#4820", who: "Felix Brandt", total: "$54.00", status: "Pending" },
  { id: "#4819", who: "Sana Okafor", total: "$312.75", status: "Paid" },
  { id: "#4818", who: "Matteo Ricci", total: "$89.90", status: "Refunded" },
  { id: "#4817", who: "Lena Vogt", total: "$41.20", status: "Pending" },
  { id: "#4816", who: "Ravi Menon", total: "$205.00", status: "Paid" },
] as const;
const STATUSES = ["Paid", "Pending", "Refunded"] as const;
type Status = (typeof STATUSES)[number];

const statusTone: Record<Status, string> = {
  Paid: "bg-[oklch(0.93_0.06_150)] text-[oklch(0.4_0.1_150)] dark:bg-[oklch(0.35_0.07_150)] dark:text-[oklch(0.9_0.07_150)]",
  Pending:
    "bg-[oklch(0.94_0.06_85)] text-[oklch(0.45_0.1_70)] dark:bg-[oklch(0.38_0.07_75)] dark:text-[oklch(0.92_0.08_85)]",
  Refunded: "bg-muted text-muted-foreground",
};

export function DrawerDemo() {
  const titleId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<Status[]>([...STATUSES]);
  const [draft, setDraft] = useState<Status[]>([...STATUSES]);
  const [range, setRange] = useState("30 days");
  const rows = ORDERS.filter((o) => applied.includes(o.status));
  return (
    <AppWindow title="Larder & Co — Orders">
      <DrawerLayout
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={titleId}
        triggerRef={trigger}
        drawerClassName="border-l bg-card text-card-foreground shadow-2xl"
        drawer={
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h4 id={titleId} className="font-heading text-base font-semibold">
                Filters
              </h4>
              <Button variant="ghost" size="sm" onClick={() => setDraft([...STATUSES])}>
                Reset
              </Button>
            </div>
            <div className="grid flex-1 content-start gap-6 overflow-y-auto px-5 py-5">
              <fieldset
                data-rise
                style={{ "--i": 0 } as React.CSSProperties}
                className="grid gap-2"
              >
                <legend className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Status
                </legend>
                {STATUSES.map((s) => (
                  <label key={s} className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      className="size-4 accent-[var(--primary)]"
                      checked={draft.includes(s)}
                      onChange={(e) =>
                        setDraft((d) => (e.target.checked ? [...d, s] : d.filter((x) => x !== s)))
                      }
                      data-autofocus={s === "Paid" || undefined}
                    />
                    {s}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {ORDERS.filter((o) => o.status === s).length}
                    </span>
                  </label>
                ))}
              </fieldset>
              <fieldset data-rise style={{ "--i": 1 } as React.CSSProperties}>
                <legend className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Placed
                </legend>
                <div className="flex flex-wrap gap-2">
                  {["Today", "7 days", "30 days"].map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={range === r}
                      onClick={() => setRange(r)}
                      className="rounded-full border px-3 py-1 text-sm aria-pressed:border-foreground aria-pressed:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div
                data-rise
                style={{ "--i": 2 } as React.CSSProperties}
                className="rounded-xl bg-muted p-3 text-sm text-muted-foreground"
              >
                {ORDERS.filter((o) => draft.includes(o.status)).length} of {ORDERS.length} orders
                match.
              </div>
            </div>
            <div className="flex gap-2 border-t px-5 py-4">
              <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setApplied(draft);
                  setOpen(false);
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        }
      >
        <div className="flex h-full flex-col gap-4 bg-background p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-lg font-semibold">Orders</h3>
              <p className="text-sm text-muted-foreground">
                {rows.length} shown · last {range}
              </p>
            </div>
            <Button
              ref={trigger}
              variant="outline"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => {
                setDraft(applied);
                setOpen(true);
              }}
            >
              <SlidersHorizontal /> Filters
            </Button>
          </div>
          <div className="min-h-0 overflow-y-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Order</th>
                  <th className="px-3 py-2 font-medium">Customer</th>
                  <th className="hidden px-3 py-2 font-medium sm:table-cell">Total</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{o.id}</td>
                    <td className="max-w-[8rem] truncate px-3 py-2.5">{o.who}</td>
                    <td className="hidden px-3 py-2.5 tabular-nums sm:table-cell">{o.total}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusTone[o.status]}`}
                      >
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                      No orders match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DrawerLayout>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 4. Confirm dialog that shakes
 * ------------------------------------------------------------------------------------- */

export function ConfirmShakeDemo() {
  const titleId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <AppWindow title="Fieldnote — Workspace settings">
      <div className="grid h-full content-start gap-5 overflow-y-auto p-4 sm:p-6">
        <div>
          <h3 className="font-heading text-lg font-semibold">Workspace</h3>
          <p className="text-sm text-muted-foreground">
            Fieldnote Research · 6 members · 214 notes
          </p>
        </div>
        <div className="grid gap-3 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span>Workspace name</span>
            <span className="text-muted-foreground">Fieldnote Research</span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t pt-3 text-sm">
            <span>Default note visibility</span>
            <span className="text-muted-foreground">Members</span>
          </div>
        </div>
        <div className="grid gap-3 rounded-xl border border-destructive/40 p-4">
          {deleted ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                <span className="font-medium">Workspace scheduled for deletion.</span>{" "}
                <span className="text-muted-foreground">It goes in 30 days.</span>
              </p>
              <Button variant="outline" size="sm" onClick={() => setDeleted(false)}>
                Restore
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">Delete this workspace</p>
                <p className="text-sm text-muted-foreground">
                  Every note, tag and file goes with it.
                </p>
              </div>
              <Button
                ref={trigger}
                variant="destructive"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
              >
                Delete workspace
              </Button>
            </div>
          )}
        </div>
      </div>
      <OriginDialog
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={trigger}
        labelledBy={titleId}
        role="alertdialog"
        className="max-w-sm rounded-2xl border bg-card p-5 text-card-foreground shadow-xl"
      >
        <div className="grid gap-4">
          <span className="grid size-10 place-items-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert className="size-5" />
          </span>
          <div>
            <h4 id={titleId} className="font-heading text-base font-semibold">
              Delete Fieldnote Research?
            </h4>
            <p className="mt-1 text-sm text-muted-foreground">
              214 notes and 38 files are removed, and 6 members lose access. You have 30 days to
              restore it.
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" data-autofocus onClick={() => setOpen(false)}>
              Keep workspace
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setDeleted(true);
                setOpen(false);
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      </OriginDialog>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 5. Lightbox
 * ------------------------------------------------------------------------------------- */

const PHOTOS: LightboxItem[] = [
  "Evening over Saltmarsh Bay",
  "Fog lifting off the estuary",
  "Hay fields above Wenlow",
  "Moonrise at the harbour wall",
  "Low tide, Pellan Sands",
  "Morning on the ridge path",
].map((alt, i) => ({
  id: `p${i}`,
  alt,
  caption: alt,
  image: <Scene v={i} />,
}));

export function LightboxDemo() {
  return (
    <AppWindow title="Albums — Coast walk, May">
      <div className="grid h-full content-start gap-4 overflow-y-auto p-4 sm:p-6">
        <div>
          <h3 className="font-heading text-lg font-semibold">Coast walk</h3>
          <p className="text-sm text-muted-foreground">6 photos · 12–14 May</p>
        </div>
        <ZoomLightbox items={PHOTOS} className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3" />
      </div>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 6. Command palette
 * ------------------------------------------------------------------------------------- */

const COMMANDS = [
  { id: "new-doc", group: "Actions", label: "New document", icon: FileText, keys: "N" },
  { id: "new-folder", group: "Actions", label: "New folder", icon: FolderPlus, keys: "⇧ N" },
  { id: "invite", group: "Actions", label: "Invite teammates", icon: Users, keys: "" },
  { id: "inbox", group: "Go to", label: "Inbox", icon: Inbox, keys: "G I" },
  { id: "settings", group: "Go to", label: "Settings", icon: Settings, keys: "G S" },
  { id: "design", group: "Channels", label: "design-review", icon: Hash, keys: "" },
  { id: "launch", group: "Channels", label: "launch-week", icon: Hash, keys: "" },
  { id: "q3", group: "Documents", label: "Q3 planning notes", icon: FileText, keys: "" },
  { id: "onboarding", group: "Documents", label: "Onboarding checklist", icon: FileText, keys: "" },
] as const;

export function CommandPaletteDemo() {
  const titleId = useId();
  const listId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [ran, setRan] = useState<string | null>(null);
  const results = useMemo(
    () => COMMANDS.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );
  const run = (label: string) => {
    setRan(label);
    setOpen(false);
  };
  const show = () => {
    setQuery("");
    setActive(0);
    setOpen(true);
  };
  return (
    <AppWindow
      title="Quarry — Workspace"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (!open) show();
        }
      }}
    >
      <div className="flex h-full min-w-0 flex-col gap-5 p-4 sm:p-6">
        <button
          ref={trigger}
          type="button"
          onClick={show}
          aria-haspopup="dialog"
          className="flex h-10 w-full max-w-md items-center gap-2 self-center rounded-xl border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Search className="size-4" />
          <span className="flex-1 truncate text-left">Search or jump to…</span>
          <kbd className="rounded border bg-background px-1.5 py-0.5 font-sans text-[11px]">
            ⌘ K
          </kbd>
        </button>
        <div className="grid gap-3 sm:grid-cols-2">
          {["Q3 planning notes", "Onboarding checklist", "Launch week retro", "Hiring loop"].map(
            (d) => (
              <div key={d} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate text-sm">{d}</span>
              </div>
            ),
          )}
        </div>
        <p role="status" className="mt-auto text-center text-sm text-muted-foreground">
          {ran ? (
            <>
              Ran <span className="font-medium text-foreground">{ran}</span>
            </>
          ) : (
            "Press the search bar, or ⌘K / Ctrl K with focus in this window."
          )}
        </p>
      </div>
      <OriginDialog
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={trigger}
        labelledBy={titleId}
        placement="top"
        className="max-w-lg overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl"
      >
        <h4 id={titleId} className="sr-only">
          Command palette
        </h4>
        <div className="flex items-center gap-2 border-b px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            data-autofocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
            aria-label="Search commands"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(results.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter" && results[active]) {
                e.preventDefault();
                run(results[active].label);
              }
            }}
            placeholder="Type a command or search…"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground">
            esc
          </kbd>
        </div>
        <div className="max-h-60 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p data-rise className="px-3 py-8 text-center text-sm text-muted-foreground">
              Nothing matches “{query}”.
            </p>
          ) : (
            <div role="listbox" id={listId} aria-label="Results">
              {results.map((c, i) => {
                const Icon = c.icon;
                const heading = i === 0 || results[i - 1].group !== c.group;
                return (
                  <div key={c.id} data-rise style={{ "--i": i } as React.CSSProperties}>
                    {heading && (
                      <div
                        aria-hidden
                        className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground"
                      >
                        {c.group}
                      </div>
                    )}
                    {/* biome-ignore lint/a11y/useKeyWithClickEvents: options are chosen from the search field with the arrow keys and Enter */}
                    <div
                      id={`${listId}-${c.id}`}
                      role="option"
                      tabIndex={-1}
                      aria-selected={i === active}
                      onPointerMove={() => setActive(i)}
                      onClick={() => run(c.label)}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm aria-selected:bg-muted"
                    >
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="flex-1 truncate">{c.label}</span>
                      {i === active ? (
                        <CornerDownLeft className="size-3.5 text-muted-foreground" />
                      ) : (
                        c.keys && (
                          <span className="flex gap-1">
                            {c.keys.split(" ").map((k) => (
                              <kbd
                                key={k}
                                className="rounded border px-1.5 font-sans text-[11px] text-muted-foreground"
                              >
                                {k}
                              </kbd>
                            ))}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </OriginDialog>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 7. Upgrade modal
 * ------------------------------------------------------------------------------------- */

const FEATURES = [
  "Export to PDF and Word, with your own cover page",
  "Version history for a full year",
  "Unlimited shared folders and guests",
  "Comments with approvals and due dates",
  "Priority help, answered within a working day",
];

export function PaywallDemo() {
  const titleId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [yearly, setYearly] = useState(true);
  const [trial, setTrial] = useState(false);
  return (
    <AppWindow title="Fieldnote — Q3 field report">
      <div className="flex h-full min-w-0 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-6">
          <span className="text-sm font-medium">Q3 field report</span>
          {trial ? (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
              Pro trial · 14 days left
            </span>
          ) : (
            <Button
              ref={trigger}
              variant="outline"
              size="sm"
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              <FileDown /> Export as PDF
              <Lock className="ml-1 text-muted-foreground" />
            </Button>
          )}
        </div>
        <article className="grid content-start gap-3 overflow-hidden px-4 py-5 sm:px-10">
          <h3 className="font-heading text-xl font-semibold">What we heard in the field</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Across 41 store visits, staff asked for the same thing: fewer screens at the till.
            Returns take four taps on average and the receipt search is the slowest step. Two
            regions already work around it with a paper log.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We propose folding returns into the sale screen and moving search to the top bar. A
            pilot in six stores would tell us within a month whether queues get shorter.
          </p>
        </article>
      </div>
      <OriginDialog
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={trigger}
        labelledBy={titleId}
        className="max-w-md overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl"
      >
        <div className="max-h-[26rem] overflow-y-auto">
          <div className="border-b bg-muted/50 px-5 pt-5 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2 py-0.5 text-xs">
              <Lock className="size-3" /> PDF export is a Pro feature
            </span>
            <h4 id={titleId} className="mt-3 font-heading text-lg font-semibold">
              Fieldnote Pro
            </h4>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                <span className="font-heading text-2xl font-bold text-foreground tabular-nums">
                  ${yearly ? 8 : 10}
                </span>{" "}
                per member / month
              </p>
              <div
                role="radiogroup"
                aria-label="Billing"
                className="flex rounded-lg border bg-background p-0.5 text-xs"
              >
                {[
                  ["Monthly", false],
                  ["Yearly −20%", true],
                ].map(([label, y]) => (
                  // biome-ignore lint/a11y/useSemanticElements: a two-option segmented control
                  <button
                    key={String(label)}
                    type="button"
                    role="radio"
                    aria-checked={yearly === y}
                    onClick={() => setYearly(y as boolean)}
                    className="rounded-md px-2.5 py-1 aria-checked:bg-foreground aria-checked:text-background focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <ul className="grid gap-2.5 px-5 py-4">
            {FEATURES.map((f, i) => (
              <li
                key={f}
                data-rise
                style={{ "--i": i } as React.CSSProperties}
                className="flex gap-2.5 text-sm"
              >
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-foreground text-background">
                  <Check className="size-3" />
                </span>
                {f}
              </li>
            ))}
          </ul>
          <div
            data-rise
            style={{ "--i": FEATURES.length } as React.CSSProperties}
            className="grid gap-2 border-t px-5 py-4"
          >
            <Button
              data-autofocus
              onClick={() => {
                setTrial(true);
                setOpen(false);
              }}
            >
              Start 14-day trial <ArrowRight />
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Not now
            </Button>
          </div>
        </div>
      </OriginDialog>
      {trial && (
        <div className="absolute right-4 bottom-4">
          <Button variant="ghost" size="sm" onClick={() => setTrial(false)}>
            Replay
          </Button>
        </div>
      )}
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 8. Toast that becomes a dialog
 * ------------------------------------------------------------------------------------- */

const FAILED = [
  { name: "Site survey — Harlow.pdf", why: "Larger than 250 MB" },
  { name: "Budget v7 (conflicted copy).xlsx", why: "Edited in two places" },
  { name: "Interview 14.m4a", why: "Connection dropped" },
];
const SYNCED = ["Brief — spring campaign.docx", "Moodboard.fig", "Contract signed.pdf"];

export function ToastMorphDemo() {
  const titleId = useId();
  const [shown, setShown] = useState(false);
  const [state, setState] = useState<"idle" | "syncing" | "failed" | "ok">("idle");
  const sync = async () => {
    setShown(false);
    setState("syncing");
    await sleep(900);
    setState("failed");
    setShown(true);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once, on mount
  useEffect(() => {
    sync();
  }, []);
  const files = state === "ok" ? [...SYNCED, ...FAILED.map((f) => f.name)] : SYNCED;
  return (
    <AppWindow title="Driftbox — Field team">
      <div className="flex h-full min-w-0 flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-semibold">Field team</h3>
            <p className="text-sm text-muted-foreground">
              {state === "syncing"
                ? "Syncing…"
                : state === "ok"
                  ? "Everything is up to date"
                  : "3 files waiting"}
            </p>
          </div>
          <Button variant="outline" onClick={sync} disabled={state === "syncing"}>
            <RefreshCw className={state === "syncing" ? "motion-safe:animate-spin" : ""} /> Sync now
          </Button>
        </div>
        <ul className="grid gap-2">
          {files.map((f) => (
            <li
              key={f}
              className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm"
            >
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{f}</span>
              <Check className="size-4 shrink-0 text-muted-foreground" />
            </li>
          ))}
        </ul>
      </div>
      <ToastMorph
        shown={shown}
        onDismiss={() => setShown(false)}
        labelledBy={titleId}
        expandLabel="Details"
        surfaceClassName="bg-popover text-popover-foreground border shadow-xl"
        toast={
          <div className="flex gap-3">
            <CloudOff className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="min-w-0">
              <p className="text-sm font-medium">3 files couldn’t sync</p>
              <p className="truncate text-xs text-muted-foreground">They’re safe on this device.</p>
            </div>
          </div>
        }
        detail={(collapse) => (
          <div className="grid gap-4 p-5">
            <div className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive">
                <CloudOff className="size-4" />
              </span>
              <div>
                <h4 id={titleId} className="font-heading text-base font-semibold">
                  3 files couldn’t sync
                </h4>
                <p className="text-sm text-muted-foreground">
                  They’re kept on this device until they go through.
                </p>
              </div>
            </div>
            <ul className="grid gap-1.5">
              {FAILED.map((f) => (
                <li
                  key={f.name}
                  className="flex items-center gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm"
                >
                  <FileText className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{f.name}</span>
                    <span className="block text-xs text-muted-foreground">{f.why}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={collapse}>
                Later
              </Button>
              <Button
                onClick={async () => {
                  collapse();
                  await sleep(520);
                  setShown(false);
                  setState("ok");
                }}
              >
                <RefreshCw /> Retry all
              </Button>
            </div>
          </div>
        )}
      />
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 9. Cookie banner
 * ------------------------------------------------------------------------------------- */

const COOKIE_OPTIONS = [
  {
    key: "essential",
    label: "Essential",
    text: "Sign-in, basket and security. Always on.",
    locked: true,
  },
  { key: "analytics", label: "Analytics", text: "Counts visits so we know which pages help." },
  { key: "personal", label: "Personalisation", text: "Remembers your shop and favourite loaves." },
  { key: "marketing", label: "Marketing", text: "Shows our offers on other sites." },
] as const;

export function ConsentDemo() {
  const panelId = useId();
  const [open, setOpen] = useState(true);
  const [run, setRun] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [choice, setChoice] = useState<Record<string, boolean>>({
    analytics: true,
    personal: false,
    marketing: false,
  });
  const [saved, setSaved] = useState<string | null>(null);
  const finish = (msg: string) => {
    setSaved(msg);
    setOpen(false);
  };
  return (
    <AppWindow title="larkspurbakery.example">
      <div className="h-full overflow-y-auto">
        <div className="relative h-40 overflow-hidden sm:h-48">
          <Scene v={2} />
        </div>
        <div className="grid gap-2 p-4 sm:p-6">
          <h3 className="font-heading text-xl font-semibold">Larkspur Bakery</h3>
          <p className="text-sm text-muted-foreground">
            Sourdough from 7am, cardamom buns from 9. Order by 4pm for collection tomorrow.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSaved(null);
                setExpanded(false);
                setRun((r) => r + 1);
                setOpen(true);
              }}
              disabled={open}
            >
              Cookie settings
            </Button>
            {saved && <span className="text-sm text-muted-foreground">{saved}</span>}
          </div>
        </div>
      </div>
      <ConsentBanner
        key={run}
        open={open}
        expanded={expanded}
        id={panelId}
        delay={run === 0 ? 600 : 0}
        className="mx-auto max-w-xl rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl"
        title="We use a few cookies"
        options={
          <ul className="mt-3 grid gap-1 border-t pt-2">
            {COOKIE_OPTIONS.map((o, i) => (
              <li
                key={o.key}
                data-rise
                style={{ "--i": i } as React.CSSProperties}
                className="flex items-center justify-between gap-4 py-1.5"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{o.label}</span>
                  <span className="block text-xs text-muted-foreground">{o.text}</span>
                </span>
                <Switch
                  aria-label={o.label}
                  checked={"locked" in o ? true : choice[o.key]}
                  disabled={"locked" in o}
                  onCheckedChange={(v) => setChoice((c) => ({ ...c, [o.key]: v }))}
                />
              </li>
            ))}
          </ul>
        }
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded((x) => !x)}
              className="mr-auto"
            >
              {expanded ? "Fewer options" : "Customise"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => finish("Only essential cookies are on.")}
            >
              Reject non-essential
            </Button>
            {expanded ? (
              <Button
                size="sm"
                onClick={() =>
                  finish(
                    `Saved: ${Object.entries(choice).filter(([, v]) => v).length + 1} of 4 kinds allowed.`,
                  )
                }
              >
                Save choices
              </Button>
            ) : (
              <Button size="sm" onClick={() => finish("All cookies allowed.")}>
                Accept all
              </Button>
            )}
          </>
        }
      >
        Essential ones keep your basket. The rest are optional and off until you say yes.
      </ConsentBanner>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 10. Toolbar tooltips
 * ------------------------------------------------------------------------------------- */

const TOOLS = [
  [
    { tip: "Bold", keys: "⌘ B", icon: Bold, toggle: true },
    { tip: "Italic", keys: "⌘ I", icon: Italic, toggle: true },
    { tip: "Underline", keys: "⌘ U", icon: Underline, toggle: true },
    { tip: "Strikethrough", keys: "⌘ ⇧ X", icon: Strikethrough, toggle: true },
  ],
  [
    { tip: "Add link", keys: "⌘ K", icon: LinkIcon, toggle: false },
    { tip: "Quote", keys: "⌘ ⇧ 9", icon: Quote, toggle: true },
    { tip: "Bulleted list", keys: "⌘ ⇧ 8", icon: List, toggle: true },
    { tip: "Numbered list", keys: "⌘ ⇧ 7", icon: ListOrdered, toggle: true },
  ],
  [
    { tip: "Undo", keys: "⌘ Z", icon: Undo2, toggle: false },
    { tip: "Redo", keys: "⌘ ⇧ Z", icon: Redo2, toggle: false },
  ],
];

export function ToolbarTooltipDemo() {
  const [on, setOn] = useState<Record<string, boolean>>({ Bold: true });
  return (
    <AppWindow title="Quillpost — Draft" className="h-auto">
      <div className="grid gap-5 p-4 pt-14 sm:p-8 sm:pt-16">
        <GlideTooltips
          label="Formatting"
          className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border bg-card p-1 shadow-sm"
        >
          {TOOLS.map((group, g) => (
            <div
              key={group[0].tip}
              className={`flex items-center gap-0.5 ${g ? "border-l pl-1" : ""}`}
            >
              {group.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.tip}
                    type="button"
                    data-tip={t.tip}
                    data-keys={t.keys}
                    aria-label={t.tip}
                    aria-pressed={t.toggle ? Boolean(on[t.tip]) : undefined}
                    onClick={() => t.toggle && setOn((o) => ({ ...o, [t.tip]: !o[t.tip] }))}
                    className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
          ))}
        </GlideTooltips>
        <div className="mx-auto grid max-w-xl gap-2">
          <h3
            className={`font-heading text-xl ${on.Bold ? "font-bold" : "font-normal"} ${on.Italic ? "italic" : ""} ${on.Underline ? "underline" : ""} ${on.Strikethrough ? "line-through" : ""}`}
          >
            Notes from the Harlow site visit
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The east wall is drier than last spring and the new gutters are holding. We should
            schedule the roof survey before the scaffold comes down on the 28th.
          </p>
        </div>
      </div>
    </AppWindow>
  );
}

/* ----------------------------------------------------------------------------------------
 * 11. Avatar stack hover cards
 * ------------------------------------------------------------------------------------- */

const PEOPLE = [
  {
    initials: "NH",
    name: "Noor Haddad",
    role: "Product lead",
    place: "Lisbon",
    time: "14:20",
    tone: 25,
    task: "Writing the launch brief",
  },
  {
    initials: "FB",
    name: "Felix Brandt",
    role: "Engineer",
    place: "Berlin",
    time: "15:20",
    tone: 160,
    task: "Fixing the export queue",
  },
  {
    initials: "SO",
    name: "Sana Okafor",
    role: "Designer",
    place: "Lagos",
    time: "14:20",
    tone: 300,
    task: "Icons for the settings page",
  },
  {
    initials: "MR",
    name: "Matteo Ricci",
    role: "Engineer",
    place: "Turin",
    time: "15:20",
    tone: 220,
    task: "Reviewing two pull requests",
  },
  {
    initials: "LV",
    name: "Lena Vogt",
    role: "Research",
    place: "Zurich",
    time: "15:20",
    tone: 85,
    task: "Interview notes, round 3",
  },
];

/** Overlapping avatars that spread apart a little while the pointer is over the stack. */
const SPREAD =
  "-ml-2 transition-transform duration-[var(--dui-duration-base,220ms)] ease-[var(--dui-ease-out)] group-hover:translate-x-[calc(var(--i)*6px)] motion-reduce:transform-none";

export function AvatarHoverCardDemo() {
  return (
    <AppWindow title="Ledgerline — Spring launch" className="h-[26rem]">
      <div className="grid h-full content-center justify-items-center gap-6 p-6">
        <div className="text-center">
          <h3 className="font-heading text-lg font-semibold">Spring launch</h3>
          <p className="text-sm text-muted-foreground">Due 18 April · 5 people</p>
        </div>
        <div className="group flex items-center pl-2">
          {PEOPLE.map((p, i) => (
            <HoverCard
              key={p.name}
              openDelay={350}
              width="16rem"
              style={{ "--i": i } as React.CSSProperties}
              className={SPREAD}
              cardClassName="bg-popover text-popover-foreground border shadow-xl"
              content={
                <span className="flex gap-3 p-3.5">
                  <Avatar p={p} size="size-10 text-sm" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {p.role} · {p.place}, {p.time}
                    </span>
                    <span className="mt-2 block rounded-md bg-muted px-2 py-1 text-xs">
                      {p.task}
                    </span>
                  </span>
                </span>
              }
            >
              <button
                type="button"
                aria-label={p.name}
                className="block rounded-full ring-2 ring-background outline-none focus-visible:ring-ring"
              >
                <Avatar p={p} size="size-11 text-sm" />
              </button>
            </HoverCard>
          ))}
          <span
            style={{ "--i": PEOPLE.length } as React.CSSProperties}
            className={`${SPREAD} grid size-11 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground ring-2 ring-background`}
          >
            +2
          </span>
        </div>
      </div>
    </AppWindow>
  );
}

function Avatar({ p, size }: { p: (typeof PEOPLE)[number]; size: string }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${size} bg-[oklch(0.9_0.06_var(--h))] text-[oklch(0.35_0.09_var(--h))] dark:bg-[oklch(0.4_0.08_var(--h))] dark:text-[oklch(0.94_0.04_var(--h))]`}
      style={{ "--h": p.tone } as React.CSSProperties}
    >
      {p.initials}
    </span>
  );
}

/* ----------------------------------------------------------------------------------------
 * 12. Link preview
 * ------------------------------------------------------------------------------------- */

const LINKS = {
  tide: {
    site: "tidetables.example",
    title: "Tide times for Pellan Sands",
    text: "High and low water for the next seven days, with sunrise and sunset.",
    v: 4,
  },
  ferry: {
    site: "westmarine.example",
    title: "Island ferry timetable, summer",
    text: "Four crossings a day from May; bikes free, dogs on leads.",
    v: 1,
  },
  path: {
    site: "coastpath.example",
    title: "Ridge path, Wenlow to Saltmarsh",
    text: "9.2 km, mostly level, one steep stretch after the old quarry.",
    v: 5,
  },
} as const;

function Preview({ k }: { k: keyof typeof LINKS }) {
  const l = LINKS[k];
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 450);
    return () => clearTimeout(t);
  }, []);
  return (
    <span className="block w-[17rem] max-w-full p-2">
      <span className="relative block aspect-[5/2] overflow-hidden rounded-lg bg-muted">
        {ready && (
          <span className="absolute inset-0 motion-safe:animate-[drape-preview-in_var(--dui-duration-base,220ms)_ease-out]">
            <Scene v={l.v} />
          </span>
        )}
      </span>
      <span className="block px-1 pt-2 pb-1">
        {ready ? (
          <span className="block motion-safe:animate-[drape-preview-in_var(--dui-duration-base,220ms)_ease-out]">
            <span className="block text-[11px] text-muted-foreground">{l.site}</span>
            <span className="block text-sm font-medium">{l.title}</span>
            <span className="block text-xs text-muted-foreground">{l.text}</span>
          </span>
        ) : (
          <span aria-hidden className="grid gap-1.5 py-0.5">
            <span className="block h-2.5 w-20 rounded bg-muted" />
            <span className="block h-3 w-44 rounded bg-muted" />
            <span className="block h-2.5 w-52 max-w-full rounded bg-muted" />
          </span>
        )}
      </span>
      <style href="drapeui-popup-preview" precedence="drapeui">
        {"@keyframes drape-preview-in { from { opacity: 0; } }"}
      </style>
    </span>
  );
}

function PreviewLink({ k, children }: { k: keyof typeof LINKS; children: ReactNode }) {
  return (
    <HoverCard
      openDelay={600}
      width="18rem"
      cardClassName="bg-popover text-popover-foreground border shadow-xl"
      content={<Preview k={k} />}
    >
      <a
        href={`#${k}`}
        onClick={(e) => e.preventDefault()}
        className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        {children}
      </a>
    </HoverCard>
  );
}

export function LinkPreviewDemo() {
  return (
    <AppWindow title="Notes — Weekend on the coast" className="h-[30rem]">
      <div className="grid h-full content-start gap-4 overflow-hidden p-4 text-sm leading-7 text-muted-foreground sm:p-8">
        <div>
          Check the <PreviewLink k="tide">tide times</PreviewLink> before Saturday: the sands are
          only walkable for about three hours either side of low water.
        </div>
        <div>
          If the weather holds we can take the morning boat (see the{" "}
          <PreviewLink k="ferry">ferry timetable</PreviewLink>) and come back on the last one at
          six.
        </div>
        <div className="text-right">
          Sunday is the long walk along the <PreviewLink k="path">ridge path</PreviewLink>
        </div>
        <div>
          Pack lunch for both days; the café at the quarry closes in winter and nobody updated the
          sign.
        </div>
      </div>
    </AppWindow>
  );
}
