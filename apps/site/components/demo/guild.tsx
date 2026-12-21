"use client";

import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  FileText,
  Loader2,
  Search,
  X,
} from "lucide-react";
import {
  type FormEvent,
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
 * Guild: the open-roles section of a careers page. Black canvas, white type, electric blue.
 * The count rolls as you filter, filtered rows fold away, sorting moves rows (FLIP), rows open
 * into details and an inline application, bookmarks spring.
 */

const CSS = `
.guild-digit { transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1); }
.guild-fold {
  display: grid; grid-template-rows: 1fr; opacity: 1;
  transition: grid-template-rows 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease, transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
}
.guild-fold[data-out] { grid-template-rows: 0fr; opacity: 0; transform: translateX(-12px); }
.guild-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 420ms cubic-bezier(0.16, 1, 0.3, 1); }
.guild-panel[data-open] { grid-template-rows: 1fr; }
.guild-panel > div { transition: opacity 240ms ease, transform 420ms cubic-bezier(0.16, 1, 0.3, 1); opacity: 0; transform: translateY(-6px); }
.guild-panel[data-open] > div { opacity: 1; transform: none; transition-delay: 80ms; }
.guild-chev { transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1); }
.guild-tick { transition: width 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease, margin 240ms cubic-bezier(0.16, 1, 0.3, 1); }
.guild-save { animation: guild-save 520ms cubic-bezier(0.34, 1.8, 0.5, 1) both; }
@keyframes guild-save {
  0% { transform: scale(1); }
  30% { transform: scale(0.7) rotate(-8deg); }
  65% { transform: scale(1.25) rotate(4deg); }
  100% { transform: scale(1); }
}
.guild-city { animation: guild-city 420ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes guild-city { from { transform: translateY(100%); opacity: 0; } }
.guild-pulse { animation: guild-pulse 1.8s ease-out infinite; }
@keyframes guild-pulse { from { transform: scale(1); opacity: 0.6; } to { transform: scale(3); opacity: 0; } }
.guild-swap { animation: guild-swap 240ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes guild-swap { from { opacity: 0; transform: translateY(6px); } }
.guild-bar { animation: guild-bar 900ms cubic-bezier(0.65, 0, 0.35, 1) both; transform-origin: left; }
@keyframes guild-bar { from { transform: scaleX(0); } }
.guild-draw { stroke-dasharray: 24; animation: guild-draw 420ms 120ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes guild-draw { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
.guild-pop { animation: guild-pop 420ms cubic-bezier(0.34, 1.6, 0.5, 1) both; }
@keyframes guild-pop { from { transform: scale(0.4); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .guild-save, .guild-city, .guild-pulse, .guild-swap, .guild-bar, .guild-draw, .guild-pop { animation: none !important; }
  .guild-digit, .guild-fold, .guild-panel, .guild-panel > div, .guild-chev, .guild-tick { transition: none !important; }
}
`;

const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/* ------------------------------------------------------------------ data */

type Dept = "Engineering" | "Design" | "Operations";

type Role = {
  id: string;
  title: string;
  dept: Dept;
  team: string;
  location: string;
  remote: boolean;
  type: string;
  salary: string;
  pay: number;
  days: number;
  pitch: string;
};

const ROLES: Role[] = [
  {
    id: "fe",
    title: "Senior Frontend Engineer",
    dept: "Engineering",
    team: "Web platform",
    location: "Lisbon",
    remote: true,
    type: "Full-time",
    salary: "€78–96k",
    pay: 96,
    days: 2,
    pitch: "Own the editor that 40,000 teams open every morning, from rendering to keyboard feel.",
  },
  {
    id: "be",
    title: "Staff Backend Engineer",
    dept: "Engineering",
    team: "Payments",
    location: "Oslo",
    remote: false,
    type: "Full-time",
    salary: "€110–135k",
    pay: 135,
    days: 5,
    pitch: "Lead the ledger rewrite: exactly-once payouts across eleven currencies.",
  },
  {
    id: "sre",
    title: "Site Reliability Engineer",
    dept: "Engineering",
    team: "Infrastructure",
    location: "Remote (EU)",
    remote: true,
    type: "Full-time",
    salary: "€90–112k",
    pay: 112,
    days: 7,
    pitch:
      "Keep three regions boring: deploys, capacity and the pager rota you would want to be on.",
  },
  {
    id: "ios",
    title: "Mobile Engineer, iOS",
    dept: "Engineering",
    team: "Apps",
    location: "Lisbon",
    remote: false,
    type: "Full-time",
    salary: "€72–90k",
    pay: 90,
    days: 3,
    pitch: "Make the phone app the fastest way to check off a task, offline first.",
  },
  {
    id: "pd",
    title: "Product Designer",
    dept: "Design",
    team: "Core",
    location: "Remote (EU)",
    remote: true,
    type: "Full-time",
    salary: "€68–84k",
    pay: 84,
    days: 1,
    pitch: "Design the planning views with the engineers who build them, from sketch to shipped.",
  },
  {
    id: "bd",
    title: "Brand Designer",
    dept: "Design",
    team: "Studio",
    location: "Oslo",
    remote: false,
    type: "Contract",
    salary: "€480–560/day",
    pay: 70,
    days: 6,
    pitch: "Six months to give the launch campaign a voice: type, motion and a few posters.",
  },
  {
    id: "ds",
    title: "Design Systems Lead",
    dept: "Design",
    team: "Core",
    location: "Lisbon",
    remote: true,
    type: "Full-time",
    salary: "€95–115k",
    pay: 115,
    days: 14,
    pitch:
      "Run the component library as a product: tokens, docs and the release notes people read.",
  },
  {
    id: "dx",
    title: "Developer Advocate",
    dept: "Engineering",
    team: "Developer experience",
    location: "Remote (EU)",
    remote: true,
    type: "Full-time",
    salary: "€74–92k",
    pay: 92,
    days: 4,
    pitch: "Write the guides, sample apps and talks that make our API feel obvious.",
  },
  {
    id: "pp",
    title: "People Operations Partner",
    dept: "Operations",
    team: "People",
    location: "Lisbon",
    remote: false,
    type: "Full-time",
    salary: "€52–64k",
    pay: 64,
    days: 4,
    pitch: "Shape onboarding, reviews and the policies a 180-person company actually needs.",
  },
  {
    id: "fa",
    title: "Finance Analyst",
    dept: "Operations",
    team: "Finance",
    location: "Oslo",
    remote: false,
    type: "Full-time",
    salary: "€60–72k",
    pay: 72,
    days: 7,
    pitch: "Turn usage data into forecasts the leadership team argues about in a good way.",
  },
  {
    id: "cs",
    title: "Customer Success Manager",
    dept: "Operations",
    team: "Support",
    location: "Remote (EU)",
    remote: true,
    type: "Full-time",
    salary: "€50–62k",
    pay: 62,
    days: 2,
    pitch: "Look after forty of our largest teams and bring what they say back to product.",
  },
  {
    id: "rc",
    title: "Recruiting Coordinator",
    dept: "Operations",
    team: "Talent",
    location: "Montréal",
    remote: false,
    type: "Part-time",
    salary: "CA$38–46k",
    pay: 30,
    days: 9,
    pitch: "Run a hiring process candidates describe as kind and quick. Twenty hours a week.",
  },
];

const DUTIES: Record<Dept, string[]> = {
  Engineering: [
    "Ship in small pull requests, behind flags, several times a week",
    "Write the design doc before the code when the change is big",
    "Take a turn on support rotation once a quarter",
  ],
  Design: [
    "Work in the same weekly cycle as engineering, not ahead of it",
    "Test with five customers before anything ships",
    "Leave every file tidier than you found it",
  ],
  Operations: [
    "Own a process end to end and write down how it works",
    "Partner with team leads across three offices",
    "Measure what changes and share it monthly",
  ],
};

const DEPTS: Dept[] = ["Engineering", "Design", "Operations"];
const CITIES = ["Lisbon", "Oslo", "Montréal", "anywhere in the EU"];

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const ago = (d: number) => (d < 7 ? `${d}d` : `${Math.round(d / 7)}w`);

/* ------------------------------------------------------------ small parts */

/** A count that rolls digit by digit like a mechanical counter. */
function Roller({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span className="inline-flex overflow-hidden tabular-nums">
      <span className="sr-only">{value}</span>
      {digits.map((d, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: digit slots are positional
          key={digits.length - i}
          aria-hidden
          className="relative inline-block h-[1em] w-[0.62em] overflow-hidden leading-none"
        >
          <span
            className="guild-digit absolute inset-x-0 top-0 flex flex-col items-center"
            style={{ transform: `translateY(${-Number(d)}em)` }}
          >
            {DIGITS.map((n) => (
              <span key={n} className="h-[1em] leading-none">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-primary/25 px-0.5 text-foreground">
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  );
}

function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "drape-press inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-[12.5px] font-medium transition-colors",
        on
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-foreground hover:border-foreground/40",
        FOCUS,
      )}
    >
      <span
        aria-hidden
        className="guild-tick inline-flex overflow-hidden"
        style={{ width: on ? 14 : 0, opacity: on ? 1 : 0, marginRight: on ? 5 : 0 }}
      >
        <Check className="size-3.5 shrink-0" strokeWidth={3} />
      </span>
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ apply */

function ApplyForm({ role, onClose }: { role: Role; onClose: () => void }) {
  const notify = useContext(NotifyContext);
  const uid = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cv, setCv] = useState<"none" | "busy" | "done">("none");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) clearTimeout(t);
    };
  }, []);
  const ok = name.trim().length > 1 && /.+@.+\..+/.test(email);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ok || state !== "idle") return;
    setState("busy");
    timers.current.push(
      setTimeout(() => {
        setState("sent");
        notify(`Application sent · ${role.title}`);
      }, 1000),
    );
  };

  if (state === "sent")
    return (
      <div className="guild-swap flex flex-col items-start gap-3 py-2" aria-live="polite">
        <span className="guild-pop grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path
              className="guild-draw"
              d="M5 12.5 L10 17 L19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div>
          <p className="text-[15px] font-semibold">Thanks, {name.trim().split(" ")[0]}.</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            We reply to every application within 5 working days. Check {email} for a copy.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "drape-press h-8 rounded-[10px] bg-secondary px-3 text-[12.5px] font-medium text-secondary-foreground",
            FOCUS,
          )}
        >
          Back to the role
        </button>
      </div>
    );

  const field =
    "h-10 w-full rounded-[10px] border bg-background px-3 text-[13.5px] outline-none transition-colors placeholder:text-muted-foreground focus:border-primary";
  return (
    <form onSubmit={submit} className="guild-swap grid gap-3" noValidate>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Apply in a minute</p>
        <button
          type="button"
          aria-label="Close the form"
          onClick={onClose}
          className={cn(
            "drape-press grid size-8 place-items-center rounded-[8px] text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
            FOCUS,
          )}
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="grid gap-3 @2xl:grid-cols-2">
        <label className="grid gap-1.5 text-[12px] font-medium" htmlFor={`${uid}n`}>
          Full name
          <input
            id={`${uid}n`}
            className={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ada Moreno"
            autoComplete="off"
          />
        </label>
        <label className="grid gap-1.5 text-[12px] font-medium" htmlFor={`${uid}e`}>
          Email
          <input
            id={`${uid}e`}
            type="email"
            className={field}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ada@example.com"
            autoComplete="off"
          />
        </label>
      </div>
      <button
        type="button"
        onClick={() => {
          if (cv !== "none") return;
          setCv("busy");
          timers.current.push(setTimeout(() => setCv("done"), 950));
        }}
        className={cn(
          "drape-press relative flex h-11 items-center gap-2.5 overflow-hidden rounded-[10px] border border-dashed px-3 text-left text-[12.5px] transition-colors hover:border-foreground/40",
          cv === "done" && "border-solid",
          FOCUS,
        )}
      >
        {cv === "busy" ? (
          <span aria-hidden className="guild-bar absolute inset-y-0 left-0 w-full bg-primary/15" />
        ) : null}
        <FileText className="relative size-4 shrink-0 text-muted-foreground" />
        <span key={cv} className="guild-swap relative min-w-0 flex-1 truncate">
          {cv === "none"
            ? "Attach your CV (sample file)"
            : cv === "busy"
              ? "Uploading cv_ada_moreno.pdf…"
              : "cv_ada_moreno.pdf · 212 KB"}
        </span>
        {cv === "done" ? (
          <Check className="guild-pop relative size-4 text-primary" strokeWidth={3} />
        ) : null}
      </button>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!ok || state !== "idle"}
          className={cn(
            "drape-press inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition-opacity disabled:opacity-45",
            FOCUS,
          )}
        >
          {state === "busy" ? <Loader2 className="size-4 animate-spin" /> : null}
          {state === "busy" ? "Sending" : "Send application"}
        </button>
        <span className="text-[12px] text-muted-foreground">
          {ok ? "Ready to send" : "Name and email are enough"}
        </span>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------- row */

function RoleRow({
  role,
  q,
  open,
  saved,
  hidden,
  onToggle,
  onSave,
}: {
  role: Role;
  q: string;
  open: boolean;
  saved: boolean;
  hidden: boolean;
  onToggle: () => void;
  onSave: () => void;
}) {
  const [applying, setApplying] = useState(false);
  const [bump, setBump] = useState(0);
  const panel = useId();
  return (
    <>
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-1 py-3.5 @4xl:grid-cols-[minmax(0,1fr)_8.5rem_6.5rem_8.5rem_5.5rem]">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          tabIndex={hidden ? -1 : 0}
          onClick={onToggle}
          className={cn(
            "group min-w-0 text-left after:absolute after:inset-0 after:content-['']",
            "outline-none focus-visible:after:rounded-[10px] focus-visible:after:outline-2 focus-visible:after:outline-primary",
          )}
        >
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] transition-colors group-hover:text-primary @xl:text-[16px]">
              <Highlight text={role.title} q={q} />
            </span>
            <span className="rounded-full bg-[#A9C4A0]/15 px-2 py-0.5 text-[11px] font-medium text-[#3F5A37] dark:text-[#B9D3B0]">
              {role.team}
            </span>
          </span>
          <span className="mt-1 block text-[12.5px] text-muted-foreground @4xl:hidden">
            {role.location} · {role.type} ·{" "}
            <span className="font-mono text-foreground">{role.salary}</span>
          </span>
        </button>
        <span className="hidden text-[13px] text-muted-foreground @4xl:block">{role.location}</span>
        <span className="hidden text-[13px] text-muted-foreground @4xl:block">{role.type}</span>
        <span className="hidden text-right font-mono text-[12.5px] tabular-nums @4xl:block">
          {role.salary}
        </span>
        <span className="relative z-10 flex items-center justify-end gap-1">
          <span className="hidden w-7 text-right font-mono text-[11px] text-muted-foreground @xl:inline">
            {ago(role.days)}
          </span>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${role.title} from saved` : `Save ${role.title}`}
            tabIndex={hidden ? -1 : 0}
            onClick={() => {
              setBump((b) => b + 1);
              onSave();
            }}
            className={cn(
              "drape-press grid size-9 place-items-center rounded-[10px] transition-colors hover:bg-foreground/[0.06]",
              saved ? "text-primary" : "text-muted-foreground hover:text-foreground",
              FOCUS,
            )}
          >
            <Bookmark
              key={bump}
              className={cn("size-[18px]", bump > 0 && "guild-save", saved && "fill-current")}
            />
          </button>
          <ChevronDown
            aria-hidden
            className="guild-chev size-4 text-muted-foreground"
            style={{ transform: open ? "rotate(180deg)" : undefined }}
          />
        </span>
      </div>
      <div id={panel} className="guild-panel" data-open={open || undefined} inert={!open}>
        <div className="min-h-0 overflow-hidden">
          <div className="mb-4 grid gap-5 rounded-[14px] bg-card p-4 @xl:p-5 @3xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] @3xl:gap-8">
            {applying ? (
              <div className="@3xl:col-span-2">
                <ApplyForm role={role} onClose={() => setApplying(false)} />
              </div>
            ) : (
              <>
                <div className="guild-swap">
                  <p className="text-[14px] leading-[1.55]">{role.pitch}</p>
                  <ul className="mt-3 grid gap-1.5">
                    {DUTIES[role.dept].map((d) => (
                      <li
                        key={d}
                        className="flex gap-2.5 text-[13px] leading-snug text-muted-foreground"
                      >
                        <span
                          aria-hidden
                          className="mt-[7px] size-1 shrink-0 rounded-full bg-primary"
                        />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="guild-swap flex flex-col gap-4">
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[12.5px]">
                    <dt className="text-muted-foreground">Team</dt>
                    <dd>
                      {role.dept} · {role.team}
                    </dd>
                    <dt className="text-muted-foreground">Process</dt>
                    <dd>4 steps · about 3 weeks</dd>
                    <dt className="text-muted-foreground">Remote</dt>
                    <dd>{role.remote ? "Yes, within ±3h of CET" : "Office, 3 days a week"}</dd>
                    <dt className="text-muted-foreground">Salary</dt>
                    <dd className="font-mono">{role.salary}</dd>
                  </dl>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setApplying(true)}
                      className={cn(
                        "drape-press inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-[13px] font-semibold text-primary-foreground",
                        FOCUS,
                      )}
                    >
                      Apply for this role
                      <ArrowUpRight className="size-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ shell */

type Sort = "newest" | "salary";

export function GuildShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [depts, setDepts] = useState<Dept[]>([]);
  const [remote, setRemote] = useState(false);
  const [sort, setSort] = useState<Sort>("newest");
  const [open, setOpen] = useState<string | null>("pd");
  const [saved, setSaved] = useState<string[]>(["ds"]);
  const [city, setCity] = useState(0);
  const els = useRef(new Map<string, HTMLElement>());
  const flip = useRef<Map<string, number> | null>(null);

  const match = (r: Role) => {
    const t = q.trim().toLowerCase();
    return (
      (!depts.length || depts.includes(r.dept)) &&
      (!remote || r.remote) &&
      (!t || `${r.title} ${r.team} ${r.location}`.toLowerCase().includes(t))
    );
  };
  const order = [...ROLES].sort((a, b) => (sort === "newest" ? a.days - b.days : b.pay - a.pay));
  const shown = order.filter(match);
  const orderKey = order.map((r) => r.id).join();

  // Office cities roll under the heading; never in a still thumbnail.
  useEffect(() => {
    if (root.current?.closest("[data-still]")) return;
    const t = setInterval(() => setCity((c) => (c + 1) % CITIES.length), 2600);
    return () => clearInterval(t);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const from = flip.current;
    flip.current = null;
    if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const [id, el] of els.current) {
      const before = from.get(id);
      if (before === undefined) continue;
      const dy = before - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 1)
        el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
          duration: 520,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        });
    }
  }, [orderKey]);

  const changeSort = (s: Sort) => {
    if (s === sort) return;
    flip.current = new Map(
      [...els.current].map(([id, el]) => [id, el.getBoundingClientRect().top]),
    );
    setSort(s);
  };

  const toggleDept = (d: Dept) =>
    setDepts((ds) => (ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d]));
  const reset = () => {
    setQ("");
    setDepts([]);
    setRemote(false);
  };

  return (
    <div ref={root} className="relative h-[38rem] overflow-hidden bg-background text-foreground">
      <style href="guild-css" precedence="medium">
        {CSS}
      </style>
      <div className="h-full overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <div className="mx-auto max-w-[64rem] px-4 pt-7 pb-10 @xl:px-6 @4xl:px-10 @4xl:pt-10">
          <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:items-end">
            <div>
              <p
                className="drape-enter flex items-center gap-2 font-mono text-[11.5px] text-muted-foreground"
                style={at(0)}
              >
                <span className="relative flex size-2">
                  <span className="guild-pulse absolute inset-0 rounded-full bg-primary" />
                  <span className="relative size-2 rounded-full bg-primary" />
                </span>
                Careers at Halyard · hiring in{" "}
                <span className="relative inline-flex h-[1.4em] overflow-hidden align-bottom text-foreground">
                  <span key={city} className="guild-city">
                    {CITIES[city]}
                  </span>
                </span>
              </p>
              <h2
                className="drape-enter mt-3 font-heading text-[40px] leading-none font-bold tracking-[-0.035em] @xl:text-[48px] @4xl:text-[56px]"
                style={at(1)}
              >
                Open roles <span className="text-muted-foreground">(</span>
                <Roller value={shown.length} />
                <span className="text-muted-foreground">)</span>
              </h2>
            </div>
            <p
              className="drape-enter max-w-[22rem] text-[14px] leading-[1.5] text-muted-foreground"
              style={at(2)}
            >
              180 people building planning software for teams who hate meetings. Salaries are on
              every role, and we reply to everyone.
            </p>
          </div>

          {/* toolbar */}
          <div
            className="drape-enter mt-7 grid gap-3 @4xl:grid-cols-[15rem_minmax(0,1fr)_auto] @4xl:items-center"
            style={at(3)}
          >
            <label className="relative block">
              <span className="sr-only">Search roles</span>
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search roles, teams, cities"
                className="h-10 w-full rounded-[10px] border bg-card pr-9 pl-9 text-[13.5px] outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              />
              {q ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQ("")}
                  className={cn(
                    "guild-pop absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-[8px] text-muted-foreground hover:text-foreground",
                    FOCUS,
                  )}
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </label>
            <div
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 @xl:mx-0 @xl:flex-wrap @xl:overflow-visible @xl:px-0 @xl:pb-0"
              style={{ scrollbarWidth: "none" }}
            >
              {DEPTS.map((d) => (
                <Chip key={d} label={d} on={depts.includes(d)} onClick={() => toggleDept(d)} />
              ))}
              <span aria-hidden className="mx-1 w-px shrink-0 self-stretch bg-border" />
              <Chip label="Remote" on={remote} onClick={() => setRemote((r) => !r)} />
            </div>
            <div
              role="radiogroup"
              aria-label="Sort roles"
              className="flex items-center gap-1 text-[12.5px]"
            >
              <span className="mr-1 text-muted-foreground">Sort</span>
              {(["newest", "salary"] as const).map((s) => (
                // biome-ignore lint/a11y/useSemanticElements: a two-option segmented control
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={sort === s}
                  onClick={() => changeSort(s)}
                  className={cn(
                    "drape-press h-8 rounded-[8px] px-2.5 font-medium transition-colors",
                    sort === s
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                    FOCUS,
                  )}
                >
                  {s === "newest" ? "Newest" : "Salary"}
                </button>
              ))}
            </div>
          </div>

          {/* table */}
          <div className="drape-enter mt-6" style={at(4)}>
            <div className="hidden grid-cols-[minmax(0,1fr)_8.5rem_6.5rem_8.5rem_5.5rem] gap-x-4 border-b px-1 pb-2 text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase @4xl:grid">
              <span>Role</span>
              <span>Location</span>
              <span>Type</span>
              <span className="text-right">Salary</span>
              <span className="text-right">
                Saved <span className="font-mono normal-case">{saved.length}</span>
              </span>
            </div>
            <ul>
              {order.map((r, i) => {
                const out = !shown.includes(r);
                return (
                  <li
                    key={r.id}
                    ref={(el) => {
                      if (el) els.current.set(r.id, el);
                      else els.current.delete(r.id);
                    }}
                    className="guild-fold"
                    data-out={out || undefined}
                    inert={out}
                  >
                    <div className="drape-enter min-h-0 overflow-hidden border-b" style={at(5 + i)}>
                      <RoleRow
                        role={r}
                        q={q.trim()}
                        open={open === r.id}
                        saved={saved.includes(r.id)}
                        hidden={out}
                        onToggle={() => setOpen((o) => (o === r.id ? null : r.id))}
                        onSave={() =>
                          setSaved((s) =>
                            s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id],
                          )
                        }
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            {shown.length === 0 ? (
              <div className="guild-swap flex flex-col items-start gap-3 py-8">
                <p className="text-[15px] font-semibold">No roles match that.</p>
                <p className="text-[13px] text-muted-foreground">
                  Try fewer filters, or send us an open application.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className={cn(
                    "drape-press h-9 rounded-[10px] bg-secondary px-3.5 text-[12.5px] font-medium text-secondary-foreground",
                    FOCUS,
                  )}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <p className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted-foreground">
                <span>
                  Showing <span className="font-mono text-foreground">{shown.length}</span> of{" "}
                  <span className="font-mono">{ROLES.length}</span> roles
                </span>
                {depts.length || remote || q ? (
                  <button
                    type="button"
                    onClick={reset}
                    className={cn("underline underline-offset-4 hover:text-foreground", FOCUS)}
                  >
                    Clear filters
                  </button>
                ) : (
                  <span className="font-mono">updated daily</span>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
