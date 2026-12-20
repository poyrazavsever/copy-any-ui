"use client";

import { Check, Minus, Plus, Search } from "lucide-react";
import { useContext, useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Citrus: an organiser's view of one launch party, in the manner of Luma and Partiful. One
 * headline owns each screen; cards are stickers with thick outlines and hard offset shadows;
 * lime only ever sits on black.
 */

const STICKER =
  "rounded-[var(--radius-lg)] border-2 border-foreground bg-card shadow-[4px_4px_0_var(--foreground)]";
const PILL = "rounded-[var(--radius-md)] border-2 border-foreground";
const ORANGE = "bg-[#E8590C] text-white";

/** Counts down to the party; the demo starts at a fixed moment so the server and browser agree. */
function useCountdown() {
  const [left, setLeft] = useState(12 * 86400 + 7 * 3600 + 42 * 60 + 9);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);
  return [
    Math.floor(left / 86400),
    Math.floor(left / 3600) % 24,
    Math.floor(left / 60) % 60,
    left % 60,
  ];
}

const TIERS = [
  { name: "Early bird", price: "€15", sold: 80, of: 80 },
  { name: "General", price: "€25", sold: 196, of: 260 },
  { name: "Backstage", price: "€60", sold: 36, of: 40 },
];

function Event() {
  const [d, h, m, s] = useCountdown();
  const sold = TIERS.reduce((n, t) => n + t.sold, 0);
  const cap = TIERS.reduce((n, t) => n + t.of, 0);
  return (
    <div className="grid gap-5">
      <section className="drape-enter flex flex-wrap items-end justify-between gap-4" style={at(0)}>
        <div>
          <p className="font-mono text-xs tracking-widest uppercase">Sat 13 Mar · 21:00 · Lisbon</p>
          <h2 className="font-heading text-5xl leading-[0.9] font-bold tracking-tighter @3xl:text-7xl">
            Launch
            <br />
            Night ’27
          </h2>
        </div>
        <section className="flex gap-2" aria-label="Time to doors open">
          {[
            [d, "days"],
            [h, "hrs"],
            [m, "min"],
            [s, "sec"],
          ].map(([v, l]) => (
            <div
              key={l as string}
              className="grid w-16 place-items-center rounded-[var(--radius-md)] bg-primary py-2 text-primary-foreground"
            >
              <span
                key={v as number}
                className="drape-swap font-mono text-3xl leading-none font-bold tabular-nums"
              >
                {String(v).padStart(2, "0")}
              </span>
              <span className="mt-1 text-[10px] tracking-widest uppercase opacity-80">{l}</span>
            </div>
          ))}
        </section>
      </section>

      <div className="grid gap-5 @3xl:grid-cols-[1.1fr_1fr]">
        <section className={cn(STICKER, "drape-enter p-5")} style={at(1)}>
          <p className="text-sm font-bold">Tickets sold</p>
          <p className="mt-1 font-heading text-6xl font-bold tracking-tighter tabular-nums">
            {sold}
            <span className="text-2xl text-muted-foreground">/{cap}</span>
          </p>
          <div className="mt-4 h-5 overflow-hidden rounded-full border-2 border-foreground">
            <div
              className="drape-grow h-full origin-left bg-primary"
              style={{ width: `${(sold / cap) * 100}%` }}
            >
              <span className="block h-full bg-[repeating-linear-gradient(-45deg,transparent_0_6px,rgba(217,255,63,.35)_6px_12px)]" />
            </div>
          </div>
          <p className="mt-2 font-mono text-xs">
            {Math.round((sold / cap) * 100)}% gone · 28 sold today
          </p>
        </section>

        <section className="grid gap-3">
          {TIERS.map((t, i) => {
            const out = t.sold >= t.of;
            return (
              <div
                key={t.name}
                className={cn(
                  STICKER,
                  "drape-enter relative flex items-center gap-3 px-4 py-3",
                  out && "bg-muted",
                )}
                style={at(i + 2)}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{t.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {t.sold}/{t.of} sold
                  </p>
                </div>
                <span className="font-heading text-2xl font-bold">{t.price}</span>
                {out ? (
                  <span
                    className={cn(
                      ORANGE,
                      "absolute -top-3 right-4 rotate-[4deg] rounded-[var(--radius-sm)] border-2 border-foreground px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase",
                    )}
                  >
                    Sold out
                  </span>
                ) : null}
              </div>
            );
          })}
        </section>
      </div>

      <div className="drape-enter flex flex-wrap gap-3" style={at(5)}>
        <ActionButton toast="Door check-in is open" done="Doors open">
          Open check-in
        </ActionButton>
        <ActionButton variant="outline" toast="Link copied: acme.events/launch" done="Copied">
          Share event
        </ActionButton>
      </div>
    </div>
  );
}

const GUESTS = [
  { name: "Ada Lovelace", tier: "Backstage", plus: 1, in: true },
  { name: "Grace Hopper", tier: "General", plus: 0, in: true },
  { name: "Alan Turing", tier: "Early bird", plus: 0, in: false },
  { name: "Katherine Johnson", tier: "Backstage", plus: 2, in: false },
  { name: "Linus Torvalds", tier: "General", plus: 0, in: false },
  { name: "Margaret Hamilton", tier: "Early bird", plus: 1, in: true },
  { name: "Tim Berners-Lee", tier: "General", plus: 0, in: false },
];

function Guests() {
  const notify = useContext(NotifyContext);
  const [guests, setGuests] = useState(GUESTS);
  const [q, setQ] = useState("");
  const shown = guests.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()));
  const inside = guests.filter((g) => g.in).length;

  return (
    <div className="grid gap-5">
      <div className="drape-enter flex flex-wrap items-end justify-between gap-4" style={at(0)}>
        <h2 className="font-heading text-5xl leading-none font-bold tracking-tighter">
          <span key={inside} className="drape-swap inline-block tabular-nums">
            {inside}
          </span>{" "}
          <span className="text-muted-foreground">in the room</span>
        </h2>
        <div className="relative w-60">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            aria-label="Find a guest"
            placeholder="Find a guest"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={cn(PILL, "h-10 bg-card pl-9!")}
          />
        </div>
      </div>

      <ul className="grid gap-2.5">
        {shown.map((g, i) => (
          <li
            key={g.name}
            className={cn(
              STICKER,
              "drape-enter flex items-center gap-3 px-3 py-2.5 shadow-[3px_3px_0_var(--foreground)]",
              g.in && "bg-secondary",
            )}
            style={at(i + 1)}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-foreground bg-card text-xs font-bold">
              {g.name
                .split(" ")
                .map((p) => p[0])
                .join("")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{g.name}</span>
              <span className="block font-mono text-xs text-muted-foreground">
                {g.tier}
                {g.plus ? ` · +${g.plus}` : ""}
              </span>
            </span>
            <button
              type="button"
              aria-pressed={g.in}
              onClick={() => {
                setGuests((all) => all.map((x) => (x.name === g.name ? { ...x, in: !x.in } : x)));
                if (!g.in) notify(`${g.name.split(" ")[0]} is in`);
              }}
              className={cn(
                PILL,
                "drape-press flex h-9 w-28 items-center justify-center gap-1.5 text-sm font-bold transition-colors",
                g.in ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
              )}
            >
              {g.in ? (
                <>
                  <Check key="in" className="drape-pop size-4" strokeWidth={3} /> In
                </>
              ) : (
                "Check in"
              )}
            </button>
          </li>
        ))}
        {shown.length === 0 ? (
          <li className="font-mono text-sm text-muted-foreground">Nobody by that name.</li>
        ) : null}
      </ul>
    </div>
  );
}

function EventPage() {
  const [name, setName] = useState("Launch Night ’27");
  const [cap, setCap] = useState(380);
  const [selling, setSelling] = useState(true);
  const id = useId();
  return (
    <div className="grid gap-6 @3xl:grid-cols-[1fr_15rem]">
      <div className="drape-enter grid content-start gap-5">
        <h2 className="font-heading text-4xl font-bold tracking-tighter">Event page</h2>
        <div className="grid gap-1.5">
          <span id={`${id}-name`} className="text-sm font-bold">
            Name
          </span>
          <Input
            aria-labelledby={`${id}-name`}
            value={name}
            maxLength={28}
            onChange={(e) => setName(e.target.value)}
            className={cn(PILL, "h-12 bg-card font-heading text-xl font-bold")}
          />
        </div>
        <div className="grid gap-4 @xl:grid-cols-2">
          <div className="grid gap-1.5">
            <span id={`${id}-when`} className="text-sm font-bold">
              When
            </span>
            <Input
              aria-labelledby={`${id}-when`}
              defaultValue="Sat 13 Mar, 21:00"
              className={cn(PILL, "h-10 bg-card")}
            />
          </div>
          <div className="grid gap-1.5">
            <span id={`${id}-where`} className="text-sm font-bold">
              Where
            </span>
            <Input
              aria-labelledby={`${id}-where`}
              defaultValue="Armazém 16, Lisbon"
              className={cn(PILL, "h-10 bg-card")}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">Capacity</p>
            <p className="font-mono text-xs text-muted-foreground">Fire code says 400.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Fewer places"
              onClick={() => setCap((c) => Math.max(50, c - 10))}
              className={cn(PILL, "drape-press grid size-10 place-items-center bg-card")}
            >
              <Minus className="size-4" strokeWidth={3} />
            </button>
            <span
              key={cap}
              className="drape-swap w-16 text-center font-mono text-2xl font-bold tabular-nums"
            >
              {cap}
            </span>
            <button
              type="button"
              aria-label="More places"
              onClick={() => setCap((c) => Math.min(400, c + 10))}
              className={cn(PILL, "drape-press grid size-10 place-items-center bg-card")}
            >
              <Plus className="size-4" strokeWidth={3} />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t-2 border-dashed border-foreground/30 pt-4">
          <div>
            <p className="text-sm font-bold">Ticket sales</p>
            <p className="font-mono text-xs text-muted-foreground">
              {selling ? "Open, closes at the door" : "Paused"}
            </p>
          </div>
          <Switch checked={selling} onCheckedChange={setSelling} aria-label="Ticket sales" />
        </div>
        <div>
          <ActionButton toast="Event page published" done="Published">
            Publish changes
          </ActionButton>
        </div>
      </div>

      <figure className="drape-enter hidden @3xl:block" style={at(1)}>
        <div
          className={cn(
            STICKER,
            "relative aspect-[3/4] overflow-hidden bg-primary p-4 text-primary-foreground",
          )}
        >
          <p className="font-mono text-[10px] tracking-widest uppercase">acme presents</p>
          <p className="mt-3 font-heading text-4xl leading-[0.88] font-bold tracking-tighter break-words">
            {name || "Untitled"}
          </p>
          <p className="absolute bottom-4 left-4 font-mono text-[10px] tracking-widest uppercase">
            13.03 · Lisbon · {cap} cap
          </p>
          {!selling ? (
            <span
              className={cn(
                ORANGE,
                "drape-pop absolute top-1/2 -right-1 rotate-[-8deg] border-2 border-foreground px-3 py-1 text-xs font-bold uppercase",
              )}
            >
              Sales paused
            </span>
          ) : null}
        </div>
        <figcaption className="mt-2 text-center font-mono text-[11px] text-muted-foreground">
          Poster preview
        </figcaption>
      </figure>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Event" },
  { key: "customers", label: "Guests" },
  { key: "settings", label: "Page" },
];

export function CitrusShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr]">
      <header className="flex items-center gap-3 border-b-2 border-foreground px-5 py-3">
        <span className="font-heading text-xl font-bold tracking-tighter">acme.events</span>
        <nav className="ml-auto flex gap-1.5" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                PILL,
                "drape-press px-3.5 py-1 text-sm font-bold transition-colors",
                n.key === page
                  ? "bg-primary text-primary-foreground"
                  : "border-transparent hover:border-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>
      <main
        className="min-h-0 overflow-y-auto px-5 pt-5 pb-8 @3xl:px-8"
        style={{ scrollbarWidth: "thin" }}
      >
        <div key={page} className="drape-page">
          {page === "overview" ? <Event /> : page === "customers" ? <Guests /> : <EventPage />}
        </div>
      </main>
    </div>
  );
}
