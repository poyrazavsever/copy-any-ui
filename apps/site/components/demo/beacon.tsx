"use client";

import {
  Bell,
  Check,
  CircleHelp,
  Download,
  FileText,
  FolderPlus,
  House,
  type LucideIcon,
  Map as MapIcon,
  RefreshCw,
  Ruler,
  Search,
  Settings,
  SquarePen,
  UserPlus,
  Users,
  WifiOff,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { at, NotifyContext, type Page } from "./parts";

/*
 * Beacon: the command palette of a field-research notes app, floating over a misty olive
 * landscape. Near-white panel, plain-text tabs, grouped rows in slightly darker inset blocks,
 * small grey key caps. Real filtering, a sliding highlight, Enter runs, Esc clears, Ctrl K reopens.
 */

const CSS = `
.beacon { --bc-fast: 120ms; --bc-base: 200ms; --bc-slow: 340ms; --bc-ease: cubic-bezier(0.22, 1, 0.36, 1); }
.beacon-open { animation: beacon-open var(--bc-slow) var(--bc-ease) both; }
@keyframes beacon-open { from { opacity: 0; transform: translateY(6px) scale(0.96); } }
.beacon-closing { animation: beacon-close var(--bc-base) ease-in both; }
@keyframes beacon-close { to { opacity: 0; transform: translateY(4px) scale(0.97); } }
.beacon-hl { transition: top var(--bc-base) var(--bc-ease), height var(--bc-base) var(--bc-ease), opacity var(--bc-fast) ease; }
.beacon-tab { transition: left var(--bc-base) var(--bc-ease), width var(--bc-base) var(--bc-ease); }
.beacon-row { animation: beacon-row var(--bc-base) var(--bc-ease) both; }
@keyframes beacon-row { from { opacity: 0; transform: translateY(3px); } }
.beacon-swap { animation: beacon-swap var(--bc-base) var(--bc-ease) both; }
@keyframes beacon-swap { from { opacity: 0; transform: translateY(40%); } }
.beacon-run { animation: beacon-run 420ms ease-out both; }
@keyframes beacon-run { 30% { background-color: color-mix(in oklab, #6B7350 22%, transparent); } }
.beacon-fog { animation: beacon-fog 46s ease-in-out infinite alternate; }
.beacon-fog-b { animation-duration: 64s; animation-direction: alternate-reverse; }
@keyframes beacon-fog { from { transform: translateX(-60px); } to { transform: translateX(70px); } }
@media (prefers-reduced-motion: reduce) {
  .beacon-open, .beacon-closing, .beacon-row, .beacon-swap, .beacon-run, .beacon-fog { animation: none; }
  .beacon-hl, .beacon-tab { transition: none; }
}
`;

/* ------------------------------------------------------------------ data */

type Group = "recent" | "general" | "projects" | "people" | "settings";
type Cmd = {
  id: string;
  label: string;
  group: Group;
  icon: LucideIcon;
  keys: string[];
  done: string;
};

const GROUPS: Array<{ key: Group; label: string }> = [
  { key: "recent", label: "Recent" },
  { key: "general", label: "General" },
  { key: "projects", label: "Projects" },
  { key: "people", label: "People" },
  { key: "settings", label: "Settings" },
];
const TABS: Array<{ key: Group | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "general", label: "General" },
  { key: "projects", label: "Projects" },
  { key: "people", label: "People" },
  { key: "settings", label: "Settings" },
];

const COMMANDS: Cmd[] = [
  {
    id: "ridge",
    label: "Open Ridge survey notes",
    group: "recent",
    icon: FileText,
    keys: ["⌘", "1"],
    done: "Opened Ridge survey notes",
  },
  {
    id: "note",
    label: "New field note",
    group: "recent",
    icon: SquarePen,
    keys: ["⌘", "N"],
    done: "New note created in Inbox",
  },
  {
    id: "transects",
    label: "Search all transects",
    group: "recent",
    icon: Search,
    keys: ["⌘", "Shift", "F"],
    done: "Searching 48 transects",
  },
  {
    id: "sync",
    label: "Sync with field tablet",
    group: "recent",
    icon: RefreshCw,
    keys: ["⌘", "S"],
    done: "Synced 12 notes from the tablet",
  },
  {
    id: "home",
    label: "Go to home",
    group: "general",
    icon: House,
    keys: ["⌘", "H"],
    done: "Went to home",
  },
  {
    id: "search",
    label: "Search everything",
    group: "general",
    icon: Search,
    keys: ["⌘", "F"],
    done: "Search opened",
  },
  {
    id: "alerts",
    label: "Notifications",
    group: "general",
    icon: Bell,
    keys: ["⌘", "Shift", "N"],
    done: "3 unread notifications",
  },
  {
    id: "help",
    label: "Help and shortcuts",
    group: "general",
    icon: CircleHelp,
    keys: ["⌘", "?"],
    done: "Shortcut sheet opened",
  },
  {
    id: "project",
    label: "Create project",
    group: "projects",
    icon: FolderPlus,
    keys: ["⌘", "Shift", "P"],
    done: "Project “Untitled survey” created",
  },
  {
    id: "map",
    label: "Open map view",
    group: "projects",
    icon: MapIcon,
    keys: ["⌘", "M"],
    done: "Map view opened",
  },
  {
    id: "csv",
    label: "Export notes as CSV",
    group: "projects",
    icon: Download,
    keys: ["⌘", "E"],
    done: "Exported 214 notes",
  },
  {
    id: "invite",
    label: "Invite a teammate",
    group: "people",
    icon: UserPlus,
    keys: ["⌘", "I"],
    done: "Invite link copied",
  },
  {
    id: "assign",
    label: "Assign selected notes",
    group: "people",
    icon: Users,
    keys: ["⌘", "Shift", "A"],
    done: "Assigned 3 notes to Lena",
  },
  {
    id: "offline",
    label: "Offline mode",
    group: "settings",
    icon: WifiOff,
    keys: ["⌘", "Shift", "O"],
    done: "",
  },
  { id: "units", label: "Units", group: "settings", icon: Ruler, keys: ["⌘", "U"], done: "" },
  {
    id: "settings",
    label: "Open settings",
    group: "settings",
    icon: Settings,
    keys: ["⌘", ","],
    done: "Settings opened",
  },
];

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-transparent font-semibold text-foreground underline decoration-[#6B7350]/60 decoration-[1.5px] underline-offset-[3px] dark:decoration-[#C2C9A2]/70">
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  );
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="ml-auto flex shrink-0 items-center gap-1" aria-hidden>
      {keys.map((k) => (
        <kbd
          key={k}
          className="grid h-5 min-w-5 place-items-center rounded-[5px] bg-[#E9E9E4] px-1.5 font-mono text-[10.5px] text-[#5C5C53] dark:bg-[#36372E] dark:text-[#B4B4A8]"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------- landscape */

function Landscape() {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="[stop-color:#E7E6DF] dark:[stop-color:#363830]" />
          <stop offset="1" className="[stop-color:#D6D5CC] dark:[stop-color:#2A2C26]" />
        </linearGradient>
        <filter id={`${id}-fog`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      <rect width="1200" height="640" fill={`url(#${id}-sky)`} />
      {/* soft cloud ceiling */}
      <g filter={`url(#${id}-fog)`} className="beacon-fog beacon-fog-b">
        <ellipse
          cx="260"
          cy="90"
          rx="300"
          ry="50"
          className="fill-[#F1F0EA] dark:fill-[#43453C]"
          opacity="0.8"
        />
        <ellipse
          cx="900"
          cy="60"
          rx="360"
          ry="46"
          className="fill-[#EEEDE6] dark:fill-[#3F4138]"
          opacity="0.7"
        />
      </g>
      {/* far ridge */}
      <path
        d="M0 330 C120 300 200 230 300 250 C380 266 420 210 520 214 C600 218 640 280 720 290 C820 300 880 200 990 196 C1080 194 1140 250 1200 262 V640 H0z"
        className="fill-[#C3C2B0] dark:fill-[#3B3D34]"
      />
      <g filter={`url(#${id}-fog)`} className="beacon-fog">
        <rect
          x="-100"
          y="300"
          width="1400"
          height="70"
          className="fill-[#E3E2DA] dark:fill-[#3A3C34]"
          opacity="0.85"
        />
      </g>
      {/* middle hills */}
      <path
        d="M0 390 C140 352 260 330 380 350 C500 370 560 400 680 380 C800 360 900 318 1020 330 C1100 338 1160 360 1200 370 V640 H0z"
        className="fill-[#A6A88E] dark:fill-[#45483B]"
      />
      <g filter={`url(#${id}-fog)`} className="beacon-fog beacon-fog-b">
        <rect
          x="-100"
          y="392"
          width="1400"
          height="50"
          className="fill-[#D9D8CD] dark:fill-[#3C3F35]"
          opacity="0.7"
        />
      </g>
      {/* near hills */}
      <path
        d="M0 470 C160 430 300 410 460 440 C600 466 700 470 820 448 C940 426 1080 420 1200 438 V640 H0z"
        className="fill-[#8A8F72] dark:fill-[#50543F]"
      />
      {/* foreground slope */}
      <path
        d="M0 520 C220 500 420 540 640 600 C700 616 740 630 760 640 H0z"
        className="fill-[#6E7358] dark:fill-[#2F3228]"
      />
      <path
        d="M1200 560 C1080 570 960 600 880 640 H1200z"
        className="fill-[#767B5F] dark:fill-[#34372C]"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ shell */

export function BeaconShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const notify = useContext(NotifyContext);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const reopen = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLDivElement>());
  const tabEls = useRef(new Map<string, HTMLButtonElement>());
  const listId = useId();

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Group | "all">("all");
  const [active, setActive] = useState(0);
  const [state, setState] = useState<"open" | "closing" | "closed">("open");
  const [result, setResult] = useState<{ text: string; n: number } | null>(null);
  const [ran, setRan] = useState<{ id: string; n: number } | null>(null);
  const [offline, setOffline] = useState(false);
  const [metric, setMetric] = useState(true);
  const [hl, setHl] = useState<{ top: number; height: number } | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const closeTimer = useRef(0);
  const opened = useRef(false);

  const q = query.trim().toLowerCase();
  const shown = COMMANDS.filter(
    (c) =>
      (tab === "all" || c.group === tab) &&
      (!q || c.label.toLowerCase().includes(q) || c.group.startsWith(q)),
  );
  const groups = GROUPS.map((g) => ({
    ...g,
    items: shown.filter((c) => c.group === g.key),
  })).filter((g) => g.items.length);
  const flat = groups.flatMap((g) => g.items);
  const current = flat[Math.min(active, flat.length - 1)];

  // Thumbnails rest with a query typed in.
  useEffect(() => {
    if (root.current?.closest("[data-still]")) setQuery("note");
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // slide the highlight to the active row, and the tab pill to the active tab
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the rows or the active row change
  useLayoutEffect(() => {
    const el = current ? rows.current.get(current.id) : null;
    setHl(el ? { top: el.offsetTop, height: el.offsetHeight } : null);
    if (el && list.current) {
      const box = list.current;
      if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop - 28;
      else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight)
        box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 8;
    }
    const t = tabEls.current.get(tab);
    setPill(t ? { left: t.offsetLeft, width: t.offsetWidth } : null);
  }, [current?.id, q, tab, state]);

  useEffect(() => {
    if (state === "open" && opened.current) input.current?.focus();
    if (state === "closed") reopen.current?.focus();
  }, [state]);

  const run = (c: Cmd) => {
    let text = c.done;
    if (c.id === "offline") {
      text = offline
        ? "Offline mode off, syncing again"
        : "Offline mode on, notes stay on this device";
      setOffline((o) => !o);
    } else if (c.id === "units") {
      text = metric ? "Units set to imperial" : "Units set to metric";
      setMetric((m) => !m);
    }
    setRan((r) => ({ id: c.id, n: (r?.n ?? 0) + 1 }));
    setResult((r) => ({ text, n: (r?.n ?? 0) + 1 }));
    notify(text);
  };

  const close = () => {
    setState("closing");
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setState("closed");
      setQuery("");
      setResult(null);
      setActive(0);
    }, 190);
  };

  const open = () => {
    opened.current = true;
    window.clearTimeout(closeTimer.current);
    setState("open");
  };

  const onRootKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (state === "open") input.current?.select();
      else open();
    }
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = flat.length;
    if (e.key === "ArrowDown" && n) {
      e.preventDefault();
      setActive((a) => (Math.min(a, n - 1) + 1) % n);
    } else if (e.key === "ArrowUp" && n) {
      e.preventDefault();
      setActive((a) => (Math.min(a, n - 1) - 1 + n) % n);
    } else if (e.key === "Home" && n) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End" && n) {
      e.preventDefault();
      setActive(n - 1);
    } else if (e.key === "Enter" && current) {
      e.preventDefault();
      run(current);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) {
        setQuery("");
        setActive(0);
      } else close();
    }
  };

  const tag = (c: Cmd): ReactNode =>
    c.id === "offline" ? (
      <span
        key={String(offline)}
        className="beacon-swap rounded-full bg-[#E9E9E4] px-1.5 text-[10.5px] text-[#5C5C53] dark:bg-[#36372E] dark:text-[#B4B4A8]"
      >
        {offline ? "On" : "Off"}
      </span>
    ) : c.id === "units" ? (
      <span
        key={String(metric)}
        className="beacon-swap rounded-full bg-[#E9E9E4] px-1.5 text-[10.5px] text-[#5C5C53] dark:bg-[#36372E] dark:text-[#B4B4A8]"
      >
        {metric ? "Metric" : "Imperial"}
      </span>
    ) : null;

  let index = -1;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Ctrl K anywhere in the section opens the palette; the open button is the focusable path
    <div
      ref={root}
      onKeyDown={onRootKey}
      className="beacon relative h-[38rem] overflow-hidden bg-[#D9D8D0] text-foreground dark:bg-[#2A2C26]"
    >
      <style href="beacon-css" precedence="medium">
        {CSS}
      </style>
      <Landscape />

      <div className="absolute inset-0 flex items-center justify-center p-3 @xl:p-6">
        {state === "closed" ? (
          <button
            ref={reopen}
            type="button"
            onClick={open}
            className="beacon-open drape-press flex h-10 items-center gap-2 rounded-full border border-border bg-card/95 px-4 text-[12.5px] text-muted-foreground shadow-[0_12px_32px_-16px_rgba(38,38,31,0.35)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B7350]"
          >
            <Search className="size-3.5" />
            Open commands
            <Keys keys={["Ctrl", "K"]} />
          </button>
        ) : (
          <div
            role="dialog"
            aria-label="Command palette"
            className={cn(
              "drape-enter flex max-h-full w-full max-w-[440px] flex-col overflow-hidden rounded-[16px] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(38,38,31,0.05),0_32px_64px_-24px_rgba(38,38,31,0.32)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_32px_64px_-24px_rgba(0,0,0,0.6)]",
              opened.current && "beacon-open",
              state === "closing" && "beacon-closing",
            )}
          >
            {/* search */}
            <div className="p-2.5 pb-2">
              <div className="flex h-10 items-center gap-2 rounded-[10px] border border-border bg-background px-3 focus-within:border-[#6B7350]/60 focus-within:ring-2 focus-within:ring-[#6B7350]/20 dark:bg-[#1F201A]">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <input
                  ref={input}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onInputKey}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-activedescendant={current ? `${listId}-${current.id}` : undefined}
                  aria-label="Type a command or search"
                  placeholder="Type a command or search…"
                  className="min-w-0 flex-1 bg-transparent text-[14px] placeholder:text-muted-foreground focus:outline-none"
                />
                <Keys keys={["⌘", "K"]} />
              </div>
            </div>

            {/* tabs */}
            <div
              role="tablist"
              aria-label="Command type"
              className="relative flex gap-0.5 overflow-x-auto px-2.5"
              style={{ scrollbarWidth: "none" }}
            >
              {pill ? (
                <span
                  aria-hidden
                  className="beacon-tab absolute top-0 bottom-0 rounded-full bg-[#EDEDE9] dark:bg-[#34352C]"
                  style={{ left: pill.left, width: pill.width }}
                />
              ) : null}
              {TABS.map((t) => (
                <button
                  key={t.key}
                  ref={(el) => {
                    if (el) tabEls.current.set(t.key, el);
                    else tabEls.current.delete(t.key);
                  }}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  onClick={() => {
                    setTab(t.key);
                    setActive(0);
                    input.current?.focus();
                  }}
                  className={cn(
                    "relative z-10 h-7 shrink-0 rounded-full px-2.5 text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B7350]",
                    tab === t.key
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* results */}
            <div
              ref={list}
              id={listId}
              role="listbox"
              aria-label="Commands"
              className="relative mt-1.5 min-h-0 flex-1 overflow-y-auto px-2.5 pb-2.5"
              style={{ scrollbarWidth: "thin" }}
            >
              {hl ? (
                <span
                  aria-hidden
                  className="beacon-hl pointer-events-none absolute inset-x-3.5 rounded-[8px] bg-[#E6E6E0] dark:bg-[#3A3B31]"
                  style={{ top: hl.top, height: hl.height }}
                />
              ) : null}
              {groups.length === 0 ? (
                <div className="beacon-row px-2 py-10 text-center">
                  <p className="text-[13px]">No commands match “{query}”</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    Try “note”, “map” or “export”. Esc clears.
                  </p>
                </div>
              ) : (
                groups.map((g, gi) => (
                  // biome-ignore lint/a11y/useSemanticElements: an option group inside a listbox
                  <div
                    key={`${g.key}-${q}-${tab}`}
                    role="group"
                    aria-label={g.label}
                    className="beacon-row"
                    style={at(gi)}
                  >
                    <p className="px-1 pt-2.5 pb-1.5 text-[11px] font-medium text-muted-foreground">
                      {g.label}
                    </p>
                    <div className="rounded-[10px] bg-[#F2F2EF] p-1 dark:bg-[#2E2F27]">
                      {g.items.map((c) => {
                        index += 1;
                        const i = index;
                        const Icon = c.icon;
                        const isActive = current?.id === c.id;
                        return (
                          <div
                            key={`${c.id}-${ran?.id === c.id ? ran.n : 0}`}
                            ref={(el) => {
                              if (el) rows.current.set(c.id, el);
                              else rows.current.delete(c.id);
                            }}
                            id={`${listId}-${c.id}`}
                            role="option"
                            aria-selected={isActive}
                            tabIndex={-1}
                            onMouseMove={() => {
                              if (active !== i) setActive(i);
                            }}
                            onClick={() => {
                              setActive(i);
                              run(c);
                              input.current?.focus();
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") run(c);
                            }}
                            className={cn(
                              "relative z-10 flex h-9 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-[13px]",
                              isActive ? "text-foreground" : "text-[#45453E] dark:text-[#CFCFC4]",
                              ran?.id === c.id && "beacon-run",
                            )}
                          >
                            <Icon
                              className="size-[15px] shrink-0 text-muted-foreground"
                              strokeWidth={1.6}
                              aria-hidden
                            />
                            <span className="min-w-0 truncate">
                              <Highlight text={c.label} q={q} />
                            </span>
                            {tag(c)}
                            <Keys keys={c.keys} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* footer */}
            <div className="flex h-9 items-center gap-3 border-t border-border px-3.5 text-[11px] text-muted-foreground">
              {result ? (
                <span
                  key={result.n}
                  className="beacon-swap flex min-w-0 items-center gap-1.5 text-foreground"
                >
                  <Check className="size-3.5 shrink-0 text-[#6B7350] dark:text-[#C2C9A2]" />
                  <span className="truncate">{result.text}</span>
                </span>
              ) : (
                <span className="truncate">
                  <span className="hidden @xl:inline">↑↓ navigate · </span>↵ run · esc{" "}
                  {q ? "clears" : "closes"}
                </span>
              )}
              <span className="ml-auto shrink-0 tabular-nums">
                {flat.length} {flat.length === 1 ? "command" : "commands"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
