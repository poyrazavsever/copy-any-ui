"use client";

import {
  Bath,
  Car,
  Check,
  Dog,
  Droplets,
  Flame,
  Minus,
  Moon,
  Plus,
  Sun,
  Tent,
  Trees,
  Users,
  Wifi,
} from "lucide-react";
import { useContext, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Meadow: a campsite host's dashboard, in the manner of Hipcamp. Roomy and soft, like a field
 * notebook; sage for anything you can press, honey for one thing per screen.
 */

const CARD =
  "rounded-[var(--radius-lg)] bg-card shadow-[0_1px_2px_rgba(31,42,34,0.05),0_8px_24px_rgba(31,42,34,0.06)]";
const FIELD =
  "w-full rounded-[var(--radius-md)] border border-input bg-card px-3 py-2.5 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";
const HONEY = "bg-[#C27A2C]/15 text-[#8A5216] dark:bg-[#E3A55A]/15 dark:text-[#E9B572]";

const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
const SITES: Array<{ name: string; kind: string; booked: number[] }> = [
  { name: "Fern Hollow", kind: "Tent", booked: [0, 1, 2] },
  { name: "Creekside", kind: "Tent", booked: [1, 2, 3] },
  { name: "Old Oak", kind: "Tent", booked: [2, 5, 6] },
  { name: "The Meadow", kind: "Bell tent", booked: [0, 1, 2, 3] },
  { name: "Lookout", kind: "Cabin", booked: [2, 3, 4] },
];

const ARRIVALS = [
  { name: "Ada Lovelace", site: "The Meadow", nights: 3, guests: 2, eta: "around 3 pm" },
  { name: "Alan Turing", site: "Fern Hollow", nights: 2, guests: 1, eta: "after 5 pm" },
  { name: "Grace Hopper", site: "Lookout", nights: 2, guests: 4, eta: "not given" },
];

function Today() {
  const notify = useContext(NotifyContext);
  const [arrived, setArrived] = useState<Set<string>>(new Set());
  return (
    <div className="grid gap-7">
      <section className="drape-enter flex flex-wrap items-end justify-between gap-4" style={at(0)}>
        <div>
          <p className="text-sm text-muted-foreground">Thursday, 11 March</p>
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Good morning, Rosa</h2>
          <p className="mt-1 text-muted-foreground">
            Three campers arrive today and the woodshed is half full.
          </p>
        </div>
        <div className={cn(CARD, "flex items-center gap-4 px-5 py-3.5")}>
          <Sun className="size-8 text-primary" strokeWidth={1.5} />
          <div>
            <p className="font-heading text-2xl font-semibold leading-none">18°</p>
            <p className="text-xs text-muted-foreground">Clear</p>
          </div>
          <div className="border-l pl-4">
            <p className="flex items-center gap-1.5 text-sm">
              <Moon className="size-3.5" /> Low 7° tonight
            </p>
            <p className="text-xs text-muted-foreground">Good for a fire</p>
          </div>
        </div>
      </section>

      <div className="grid gap-7 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className="drape-enter grid content-start gap-3" style={at(1)}>
          <h3 className="font-heading text-lg font-semibold">Arriving today</h3>
          {ARRIVALS.map((a, i) => {
            const here = arrived.has(a.name);
            return (
              <article
                key={a.name}
                className={cn(CARD, "drape-enter flex items-center gap-3 p-4")}
                style={at(i + 2)}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground">
                  {a.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{a.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {a.site} · {a.nights} nights
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={here}
                  onClick={() => {
                    setArrived((s) => {
                      const n = new Set(s);
                      n.has(a.name) ? n.delete(a.name) : n.add(a.name);
                      return n;
                    });
                    if (!here) notify(`${a.name.split(" ")[0]} has arrived at ${a.site}`);
                  }}
                  className={cn(
                    "drape-press flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--radius-md)] px-3 text-sm font-medium transition-colors",
                    here
                      ? "bg-primary/10 text-primary"
                      : "bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  {here ? (
                    <>
                      <Check key="ok" className="drape-pop size-4" /> Arrived
                    </>
                  ) : (
                    "Mark arrived"
                  )}
                </button>
              </article>
            );
          })}
        </section>

        <section className={cn(CARD, "drape-enter p-5")} style={at(2)}>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-heading text-lg font-semibold">The week on site</h3>
            <span className={cn(HONEY, "rounded-full px-2.5 py-0.5 text-xs font-medium")}>
              Full on Saturday
            </span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[26rem] table-fixed border-separate border-spacing-1 text-sm">
              <thead>
                <tr>
                  <th className="w-24" />
                  {DAYS.map((d, i) => (
                    <th
                      key={d}
                      className={cn(
                        "pb-1 text-xs font-medium",
                        i === 0 ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {i === 0 ? "Today" : d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SITES.map((s, r) => (
                  <tr key={s.name}>
                    <th className="pr-2 text-left font-normal">
                      <span className="block truncate">{s.name}</span>
                      <span className="block text-xs text-muted-foreground">{s.kind}</span>
                    </th>
                    {DAYS.map((d, c) => {
                      const on = s.booked.includes(c);
                      const prev = s.booked.includes(c - 1);
                      const next = s.booked.includes(c + 1);
                      return (
                        <td key={d} className="h-9 p-0">
                          <span
                            className={cn(
                              "drape-fade block h-7",
                              on
                                ? cn(
                                    "bg-primary/80",
                                    !prev && "rounded-l-full",
                                    !next && "rounded-r-full",
                                  )
                                : "rounded-full bg-muted",
                            )}
                            style={{ animationDelay: `${(r * 7 + c) * 12}ms` }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            17 of 35 site-nights booked this week.
          </p>
        </section>
      </div>
    </div>
  );
}

const BOOKINGS = [
  {
    id: "b1",
    name: "Katherine Johnson",
    site: "Creekside",
    dates: "12–15 Mar",
    guests: 2,
    total: 126,
    note: "We're bringing our dog, Juno. She's quiet and stays on a lead. Is there a spot to rinse muddy paws?",
  },
  {
    id: "b2",
    name: "Margaret Hamilton",
    site: "Old Oak",
    dates: "13–14 Mar",
    guests: 3,
    total: 42,
    note: "Could we buy firewood when we arrive? We'll be coming from the station on foot.",
  },
  {
    id: "b3",
    name: "Tim Berners-Lee",
    site: "Lookout",
    dates: "13–16 Mar",
    guests: 2,
    total: 285,
    note: "First time at a cabin! Is there anything we should bring that isn't on the list?",
  },
  {
    id: "b4",
    name: "Linus Torvalds",
    site: "Old Oak",
    dates: "16–18 Mar",
    guests: 1,
    total: 84,
    note: "Is there phone signal near the site? I need to take one call on Monday.",
  },
];

function Bookings() {
  const notify = useContext(NotifyContext);
  const [open, setOpen] = useState(BOOKINGS[0].id);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState("");
  const b = BOOKINGS.find((x) => x.id === open) ?? BOOKINGS[0];

  return (
    <div className="grid gap-6 @3xl:grid-cols-[18rem_1fr]">
      <section className="drape-enter grid content-start gap-2">
        <h2 className="mb-1 font-heading text-2xl font-semibold tracking-tight">Upcoming stays</h2>
        {BOOKINGS.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === open}
            onClick={() => {
              setOpen(x.id);
              setDraft("");
            }}
            className={cn(
              "drape-enter rounded-[var(--radius-lg)] px-4 py-3 text-left transition-colors",
              x.id === open
                ? "bg-card shadow-[0_1px_2px_rgba(31,42,34,0.05),0_8px_24px_rgba(31,42,34,0.06)]"
                : "hover:bg-card/60",
            )}
            style={at(i)}
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-medium">{x.name}</span>
              {replies[x.id] ? (
                <Check className="size-4 text-primary" aria-label="Replied" />
              ) : (
                <span className="size-2 rounded-full bg-primary" title="Waiting for you" />
              )}
            </span>
            <span className="block text-sm text-muted-foreground">
              {x.site} · {x.dates}
            </span>
          </button>
        ))}
      </section>

      <article key={b.id} className={cn(CARD, "drape-swap grid content-start gap-5 p-6")}>
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-xl font-semibold">{b.name}</h3>
            <p className="text-muted-foreground">
              {b.site} · {b.dates}
            </p>
          </div>
          <p className="text-right">
            <span className="block font-heading text-2xl font-semibold">£{b.total}</span>
            <span className="text-xs text-muted-foreground">paid</span>
          </p>
        </header>
        <dl className="grid grid-cols-3 gap-3 rounded-[var(--radius-md)] bg-muted/70 p-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Guests</dt>
            <dd className="flex items-center gap-1.5">
              <Users className="size-3.5" /> {b.guests}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Arrives</dt>
            <dd>{b.dates.split("–")[0]} Mar, from 2 pm</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Site</dt>
            <dd className="flex items-center gap-1.5">
              <Tent className="size-3.5" /> {b.site}
            </dd>
          </div>
        </dl>
        <div className="grid gap-3">
          <blockquote className="rounded-[var(--radius-lg)] rounded-tl-sm bg-secondary px-4 py-3 leading-relaxed text-secondary-foreground">
            {b.note}
          </blockquote>
          {replies[b.id] ? (
            <p className="drape-enter ml-8 rounded-[var(--radius-lg)] rounded-tr-sm bg-primary px-4 py-3 leading-relaxed text-primary-foreground">
              {replies[b.id]}
            </p>
          ) : null}
        </div>
        {replies[b.id] ? null : (
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              setReplies((r) => ({ ...r, [b.id]: draft.trim() }));
              setDraft("");
              notify(`Reply sent to ${b.name.split(" ")[0]}`);
            }}
          >
            <textarea
              aria-label={`Reply to ${b.name}`}
              placeholder={`Write to ${b.name.split(" ")[0]}…`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className={cn(FIELD, "min-h-20 resize-none")}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!draft.trim()}
                className="drape-press h-9 rounded-[var(--radius-md)] bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-50"
              >
                Send reply
              </button>
            </div>
          </form>
        )}
      </article>
    </div>
  );
}

const AMENITIES = [
  { key: "fire", label: "Fire pits", icon: Flame },
  { key: "water", label: "Drinking water", icon: Droplets },
  { key: "showers", label: "Hot showers", icon: Bath },
  { key: "pets", label: "Dogs welcome", icon: Dog },
  { key: "parking", label: "Park by site", icon: Car },
  { key: "wood", label: "Firewood", icon: Trees },
  { key: "wifi", label: "Wi-Fi", icon: Wifi },
];

function Listing() {
  const id = useId();
  const [have, setHave] = useState<Set<string>>(
    new Set(["fire", "water", "showers", "pets", "wood"]),
  );
  const [price, setPrice] = useState(21);
  return (
    <div className="drape-enter mx-auto grid max-w-xl gap-7">
      <div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight">Your listing</h2>
        <p className="text-muted-foreground">What campers read before they book.</p>
      </div>
      <div className="grid gap-2">
        <span id={`${id}-name`} className="text-sm font-medium">
          Campsite name
        </span>
        <Input aria-labelledby={`${id}-name`} defaultValue="Pine Hollow" className="h-10" />
      </div>
      <div className="grid gap-2">
        <span id={`${id}-about`} className="text-sm font-medium">
          About the place
        </span>
        <textarea
          aria-labelledby={`${id}-about`}
          className={cn(FIELD, "min-h-24 resize-none leading-relaxed")}
          defaultValue="Five pitches in an old orchard, ten minutes' walk from the river. Owls at night, a woodshed you can help yourself from, and the best sunsets from the Lookout."
        />
      </div>
      <fieldset className="grid gap-3">
        <legend className="mb-3 text-sm font-medium">What's on site</legend>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map(({ key, label, icon: Icon }) => {
            const on = have.has(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setHave((s) => {
                    const n = new Set(s);
                    n.has(key) ? n.delete(key) : n.add(key);
                    return n;
                  })
                }
                className={cn(
                  "drape-press flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  on
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} />
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <div>
          <p className="text-sm font-medium">Price per pitch, per night</p>
          <p className="text-sm text-muted-foreground">
            You keep £{Math.round(price * 0.9)} after fees.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Lower price"
            onClick={() => setPrice((p) => Math.max(5, p - 1))}
            className="drape-press grid size-9 place-items-center rounded-full border hover:bg-muted"
          >
            <Minus className="size-4" />
          </button>
          <span
            key={price}
            className="drape-swap w-14 text-center font-heading text-2xl font-semibold tabular-nums"
          >
            £{price}
          </span>
          <button
            type="button"
            aria-label="Raise price"
            onClick={() => setPrice((p) => p + 1)}
            className="drape-press grid size-9 place-items-center rounded-full border hover:bg-muted"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <div className="flex justify-end">
        <ActionButton toast="Listing updated" done="Saved">
          Save listing
        </ActionButton>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Today" },
  { key: "customers", label: "Bookings" },
  { key: "settings", label: "Listing" },
];

export function MeadowShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr]">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 pt-5 pb-3 @3xl:px-10">
        <span className="flex items-center gap-2 font-heading text-lg font-semibold">
          <Tent className="size-5 text-primary" strokeWidth={1.75} />
          Pine Hollow
        </span>
        <nav className="flex gap-1 rounded-full bg-muted p-1" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                n.key === page
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <span className="ml-auto grid size-9 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">
          R
        </span>
      </header>
      <main
        className="min-h-0 overflow-y-auto px-6 pt-4 pb-10 @3xl:px-10"
        style={{ scrollbarWidth: "thin" }}
      >
        <div key={page} className="drape-page">
          {page === "overview" ? <Today /> : page === "customers" ? <Bookings /> : <Listing />}
        </div>
      </main>
    </div>
  );
}
