"use client";

import {
  Archive,
  Inbox as InboxIcon,
  Paperclip,
  Search,
  Send,
  Star,
  UserRound,
} from "lucide-react";
import { useContext, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Harbor: a support inbox in the manner of Help Scout. Top navigation, then three calm panes:
 * folders, conversations, the open thread. Navy does the work; coral marks one thing per screen.
 */

type Msg = { from: "them" | "us"; who: string; at: string; text: string };
type Convo = {
  id: number;
  name: string;
  email: string;
  subject: string;
  at: string;
  waiting?: string;
  tag: string;
  thread: Msg[];
};

const CONVOS: Convo[] = [
  {
    id: 1,
    name: "Grace Hopper",
    email: "grace@cobol.dev",
    subject: "Invoice shows the wrong VAT number",
    at: "9:41",
    waiting: "2h",
    tag: "Billing",
    thread: [
      {
        from: "them",
        who: "Grace Hopper",
        at: "Today, 7:38",
        text: "Hi! Our March invoice has last year's VAT number on it. Could you send a corrected copy? Our accountant needs it by Friday.",
      },
    ],
  },
  {
    id: 2,
    name: "Alan Turing",
    email: "alan@enigma.uk",
    subject: "Can I move my seat to a colleague?",
    at: "9:12",
    tag: "Accounts",
    thread: [
      {
        from: "them",
        who: "Alan Turing",
        at: "Today, 9:12",
        text: "I'm leaving the team next month. Can my seat go to Joan instead of buying a new one?",
      },
    ],
  },
  {
    id: 3,
    name: "Katherine Johnson",
    email: "kj@orbit.space",
    subject: "Export to CSV cuts off at 10,000 rows",
    at: "Yesterday",
    tag: "Bug",
    thread: [
      {
        from: "them",
        who: "Katherine Johnson",
        at: "Yesterday, 16:20",
        text: "Exports stop at exactly 10,000 rows. We have about 14,000 orders this quarter.",
      },
      {
        from: "us",
        who: "You",
        at: "Yesterday, 16:45",
        text: "Thanks Katherine, I can reproduce it. I've passed it to the team and will write back as soon as it's fixed.",
      },
    ],
  },
  {
    id: 4,
    name: "Linus Torvalds",
    email: "linus@kernel.org",
    subject: "Do you have an API for webhooks?",
    at: "Mon",
    tag: "Question",
    thread: [
      {
        from: "them",
        who: "Linus Torvalds",
        at: "Mon, 11:02",
        text: "Short question: is there an API to register webhooks, or only the settings page?",
      },
    ],
  },
];

const FOLDERS = [
  { label: "Unassigned", n: 4, icon: InboxIcon },
  { label: "Mine", n: 2, icon: UserRound },
  { label: "Starred", n: 1, icon: Star },
  { label: "Closed", n: 0, icon: Archive },
];

function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary",
        className,
      )}
    >
      {name
        .split(" ")
        .map((p) => p[0])
        .join("")}
    </span>
  );
}

function Inbox() {
  const notify = useContext(NotifyContext);
  const [convos, setConvos] = useState(CONVOS);
  const [openId, setOpenId] = useState(1);
  const [draft, setDraft] = useState("");
  const open = convos.find((c) => c.id === openId) ?? convos[0];

  const send = (close: boolean) => {
    if (!draft.trim()) return;
    setConvos((cs) =>
      cs.map((c) =>
        c.id === open.id
          ? {
              ...c,
              waiting: undefined,
              thread: [...c.thread, { from: "us", who: "You", at: "Just now", text: draft.trim() }],
            }
          : c,
      ),
    );
    setDraft("");
    notify(
      close
        ? `Replied to ${open.name.split(" ")[0]} and closed`
        : `Reply sent to ${open.name.split(" ")[0]}`,
    );
  };

  return (
    <div className="grid h-full min-h-0 @3xl:grid-cols-[11rem_17rem_1fr] @2xl:grid-cols-[15rem_1fr]">
      <nav className="hidden flex-col gap-0.5 border-r p-3 @3xl:flex" aria-label="Folders">
        <p className="mb-1 px-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">
          Support
        </p>
        {FOLDERS.map((f, i) => {
          const Icon = f.icon;
          return (
            <span
              key={f.label}
              className={cn(
                "flex items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-sm",
                i === 0 ? "bg-primary/[0.08] font-semibold text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-4" />
              {f.label}
              <span className="ml-auto text-xs tabular-nums">{f.n || ""}</span>
            </span>
          );
        })}
      </nav>

      <ul
        className="hidden min-h-0 overflow-y-auto border-r @2xl:block"
        style={{ scrollbarWidth: "thin" }}
      >
        {convos.map((c, i) => {
          const on = c.id === open.id;
          return (
            <li key={c.id} className="drape-enter" style={at(i)}>
              <button
                type="button"
                onClick={() => setOpenId(c.id)}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "relative grid w-full gap-0.5 border-b px-4 py-3 text-left transition-colors",
                  on ? "bg-card" : "hover:bg-card/60",
                )}
              >
                {on ? (
                  <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-primary" />
                ) : null}
                <span className="flex items-baseline gap-2">
                  <span
                    className={cn("truncate text-sm", c.waiting ? "font-bold" : "font-semibold")}
                  >
                    {c.name}
                  </span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">{c.at}</span>
                </span>
                <span className="truncate text-sm">{c.subject}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {c.thread[c.thread.length - 1].text}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section
        key={open.id}
        className="drape-swap flex min-h-0 min-w-0 flex-col bg-card"
        aria-label="Conversation"
      >
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-5 py-3">
          <h3 className="min-w-0 flex-1 font-heading text-base leading-snug font-bold tracking-tight">
            {open.subject}
          </h3>
          <span className="rounded-[var(--radius-sm)] bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
            {open.tag}
          </span>
          {open.waiting ? (
            <span className="rounded-[var(--radius-sm)] bg-[var(--accent-coral)] px-2 py-0.5 text-xs font-bold text-[#3a1308]">
              Waiting {open.waiting}
            </span>
          ) : null}
        </header>
        <div
          className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4"
          style={{ scrollbarWidth: "thin" }}
        >
          {open.thread.map((m, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a thread only grows at the end
            <article key={i} className="drape-enter flex gap-3" style={at(i)}>
              <Initials
                name={m.who === "You" ? "Ada Lovelace" : m.who}
                className={cn(
                  "size-8 text-xs",
                  m.from === "us" && "bg-primary text-primary-foreground",
                )}
              />
              <div className="min-w-0">
                <p className="text-sm">
                  <span className="font-bold">{m.from === "us" ? "You" : m.who}</span>{" "}
                  <span className="text-muted-foreground">
                    {m.from === "them" ? open.email : "replied"} · {m.at}
                  </span>
                </p>
                <p className="mt-1 text-[15px] leading-relaxed">{m.text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="border-t p-3">
          <div className="rounded-[var(--radius-md)] border bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
            <textarea
              aria-label={`Reply to ${open.name}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder={`Reply to ${open.name.split(" ")[0]}…`}
              className="block w-full resize-none bg-transparent px-3 pt-2.5 text-sm outline-none placeholder:text-muted-foreground"
            />
            <div className="flex items-center gap-2 px-2 pb-2">
              <Button variant="ghost" size="icon-sm" aria-label="Attach a file">
                <Paperclip />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="drape-press ml-auto"
                disabled={!draft.trim()}
                onClick={() => send(true)}
              >
                Send and close
              </Button>
              <Button
                size="sm"
                className="drape-press"
                disabled={!draft.trim()}
                onClick={() => send(false)}
              >
                <Send /> Send
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const DAYS = [
  { d: "Mon", first: 64, n: 42 },
  { d: "Tue", first: 51, n: 38 },
  { d: "Wed", first: 72, n: 47 },
  { d: "Thu", first: 46, n: 35 },
  { d: "Fri", first: 39, n: 29 },
  { d: "Sat", first: 18, n: 9 },
  { d: "Sun", first: 22, n: 7 },
];

function Reports() {
  const max = 80;
  return (
    <div className="h-full overflow-y-auto px-6 py-6 @3xl:px-10" style={{ scrollbarWidth: "thin" }}>
      <div className="drape-enter flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-2xl font-bold tracking-tight">This week in support</h2>
        <p className="text-sm text-muted-foreground">Mar 3 – Mar 9</p>
      </div>

      <div className="mt-6 grid gap-4 @2xl:grid-cols-[14rem_1fr]">
        <div
          className="drape-enter rounded-[var(--radius-lg)] border bg-card p-5 shadow-[0_1px_2px_rgba(16,36,58,0.05),0_6px_18px_rgba(16,36,58,0.06)]"
          style={at(1)}
        >
          <p className="text-sm text-muted-foreground">Customer happiness</p>
          <p className="mt-1 font-heading text-6xl font-extrabold tracking-tight text-[var(--accent-coral-ink)] tabular-nums">
            92
          </p>
          <p className="mt-1 text-sm text-muted-foreground">186 ratings · up 4 points</p>
          <div className="mt-4 flex h-2 overflow-hidden rounded-full">
            <span className="bg-primary" style={{ width: "86%" }} />
            <span className="bg-primary/35" style={{ width: "9%" }} />
            <span className="bg-destructive/60" style={{ width: "5%" }} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>Great 86%</span>
            <span>Okay 9%</span>
            <span>Not good 5%</span>
          </div>
        </div>

        <div
          className="drape-enter rounded-[var(--radius-lg)] border bg-card p-5 shadow-[0_1px_2px_rgba(16,36,58,0.05),0_6px_18px_rgba(16,36,58,0.06)]"
          style={at(2)}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold">Time to first reply</p>
            <p className="text-sm text-muted-foreground">
              Median <span className="font-semibold text-foreground">47 min</span> · goal 1 h
            </p>
          </div>
          <div className="relative mt-5 flex h-32 items-end gap-3">
            <span
              className="absolute inset-x-0 border-t border-dashed border-primary/40"
              style={{ bottom: `${(60 / max) * 100}%` }}
            >
              <span className="absolute -top-2.5 right-0 bg-card pl-1 text-[11px] text-muted-foreground">
                1 h goal
              </span>
            </span>
            {DAYS.map((d, i) => (
              <div key={d.d} className="flex h-full flex-1 flex-col justify-end gap-1.5">
                <div
                  className={cn(
                    "drape-grow w-full origin-bottom rounded-t-[4px]",
                    d.first > 60 ? "bg-primary/45" : "bg-primary",
                  )}
                  style={{ height: `${(d.first / max) * 100}%`, ...at(i) }}
                  title={`${d.first} min`}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-3 text-center text-xs text-muted-foreground">
            {DAYS.map((d) => (
              <span key={d.d} className="flex-1">
                {d.d}
              </span>
            ))}
          </div>
        </div>
      </div>

      <dl
        className="drape-enter mt-6 grid grid-cols-2 gap-y-4 border-t pt-5 @2xl:grid-cols-4"
        style={at(3)}
      >
        {[
          ["Conversations", "207", "+12 on last week"],
          ["Resolved", "189", "91% of new"],
          ["Replies per chat", "1.8", "fewer is better"],
          ["Busiest hour", "10–11", "Wednesday"],
        ].map(([k, v, n]) => (
          <div key={k}>
            <dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="font-heading text-2xl font-bold tabular-nums">{v}</dd>
            <dd className="text-xs text-muted-foreground">{n}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Settings() {
  const [auto, setAuto] = useState(true);
  const [days, setDays] = useState<Set<string>>(new Set(WEEK.slice(0, 5)));
  return (
    <div className="h-full overflow-y-auto px-6 py-6" style={{ scrollbarWidth: "thin" }}>
      <div className="drape-enter mx-auto max-w-lg">
        <h2 className="font-heading text-2xl font-bold tracking-tight">Support mailbox</h2>
        <p className="mt-1 text-muted-foreground">How your replies look, and when you're around.</p>

        <div className="mt-6 grid gap-5">
          <div className="grid gap-1.5">
            <Label htmlFor="harbor-name">Mailbox name</Label>
            <Input id="harbor-name" defaultValue="Acme Support" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="harbor-from">Replies come from</Label>
            <Input id="harbor-from" type="email" defaultValue="help@acme.com" />
          </div>

          <div className="grid gap-2 border-t pt-5">
            <span className="text-sm font-semibold">Office hours</span>
            <fieldset className="flex flex-wrap gap-1.5" aria-label="Office days">
              {WEEK.map((d) => {
                const on = days.has(d);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setDays((s) => {
                        const n = new Set(s);
                        n.has(d) ? n.delete(d) : n.add(d);
                        return n;
                      })
                    }
                    className={cn(
                      "drape-press h-9 w-12 rounded-[var(--radius-sm)] border text-sm font-semibold transition-colors",
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {d}
                  </button>
                );
              })}
            </fieldset>
            <div className="flex items-center gap-2 text-sm">
              <Input aria-label="Opens at" defaultValue="09:00" className="w-24 tabular-nums" />
              <span className="text-muted-foreground">to</span>
              <Input aria-label="Closes at" defaultValue="17:30" className="w-24 tabular-nums" />
              <span className="text-muted-foreground">Lisbon time</span>
            </div>
          </div>

          <div className="grid gap-3 border-t pt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="harbor-auto">Auto-reply outside office hours</Label>
                <p className="text-sm text-muted-foreground">Sent once per conversation.</p>
              </div>
              <Switch id="harbor-auto" checked={auto} onCheckedChange={setAuto} />
            </div>
            {auto ? (
              <textarea
                aria-label="Auto-reply"
                rows={3}
                defaultValue="Thanks for writing in. We're away right now and will reply first thing in the morning, Lisbon time."
                className="drape-enter w-full resize-none rounded-[var(--radius-md)] border border-input bg-card px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              />
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <ActionButton toast="Mailbox settings saved" done="Saved">
            Save changes
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Inbox" },
  { key: "customers", label: "Reports" },
  { key: "settings", label: "Settings" },
];

export function HarborShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr] [--accent-coral-ink:#C24A2C] [--accent-coral:#FF7A59] dark:[--accent-coral-ink:#FF9A80]">
      <header className="flex items-center gap-6 border-b bg-primary px-5 text-primary-foreground dark:bg-card dark:text-foreground">
        <span className="flex items-center gap-2 py-3 font-heading font-extrabold tracking-tight">
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
            <path
              d="M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              opacity=".5"
            />
            <circle cx="10" cy="5" r="2.5" fill="currentColor" />
          </svg>
          Acme Support
        </span>
        <nav className="flex self-stretch" aria-label="Main">
          {NAV.map((n) => {
            const on = n.key === page;
            return (
              <button
                key={n.key}
                type="button"
                onClick={() => onPage(n.key)}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-1.5 px-3 text-sm font-semibold transition-opacity",
                  on ? "opacity-100" : "opacity-70 hover:opacity-100",
                )}
              >
                {n.label}
                {n.key === "overview" ? (
                  <span className="rounded-full bg-white/20 px-1.5 text-[11px] tabular-nums">
                    4
                  </span>
                ) : null}
                {on ? (
                  <span className="drape-fade absolute inset-x-3 bottom-0 h-[3px] rounded-t bg-current" />
                ) : null}
              </button>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Search className="hidden size-4 opacity-80 @xl:block" />
          <span className="relative">
            <span className="grid size-8 place-items-center rounded-full bg-white/15 text-xs font-bold">
              AL
            </span>
            <span
              className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-primary bg-[#4CB782] dark:border-card"
              title="Available"
            />
          </span>
        </div>
      </header>
      <div key={page} className="drape-page min-h-0">
        {page === "overview" ? <Inbox /> : page === "customers" ? <Reports /> : <Settings />}
      </div>
    </div>
  );
}
