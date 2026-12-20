"use client";

import { Pause, Play, Search, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Dusk: an artist's dashboard for a music app, in the manner of Spotify for Artists. A top bar,
 * a player docked at the bottom, and the content scrolling between them. Amber only for the one
 * action that matters; lavender for data.
 */

type Track = {
  id: string;
  title: string;
  release: string;
  streams: string;
  saves: string;
  length: number;
  hue: number;
};

const TRACKS: Track[] = [
  {
    id: "afterglow",
    title: "Afterglow",
    release: "Afterglow · Single",
    streams: "48,210",
    saves: "3,118",
    length: 214,
    hue: 0,
  },
  {
    id: "violet-hour",
    title: "Violet Hour",
    release: "Low Light EP",
    streams: "31,904",
    saves: "2,410",
    length: 187,
    hue: 1,
  },
  {
    id: "slow-tide",
    title: "Slow Tide",
    release: "Low Light EP",
    streams: "22,377",
    saves: "1,522",
    length: 241,
    hue: 2,
  },
  {
    id: "neon-rain",
    title: "Neon Rain",
    release: "Low Light EP",
    streams: "15,082",
    saves: "988",
    length: 199,
    hue: 3,
  },
  {
    id: "last-train",
    title: "Last Train Home",
    release: "Last Train · Single",
    streams: "9,660",
    saves: "701",
    length: 226,
    hue: 4,
  },
  {
    id: "paper-moon",
    title: "Paper Moon",
    release: "Low Light EP",
    streams: "6,113",
    saves: "402",
    length: 172,
    hue: 1,
  },
];

/** Sleeve art: two blurred suns over a violet sky, different for each release. */
const SKIES = [
  "radial-gradient(circle at 30% 70%, #f2a541 0 18%, transparent 46%), linear-gradient(160deg, #3b2a5c, #17131f)",
  "radial-gradient(circle at 70% 35%, #b48cf2 0 14%, transparent 50%), linear-gradient(200deg, #2a2337, #120e18)",
  "radial-gradient(circle at 50% 110%, #f2a541 0 30%, transparent 62%), linear-gradient(180deg, #211b2c, #4a2d3f)",
  "repeating-linear-gradient(135deg, rgba(180, 140, 242, 0.55) 0 2px, transparent 2px 9px), linear-gradient(180deg, #3b2a5c, #17131f)",
  "radial-gradient(circle at 20% 20%, #ffd9a0 0 8%, transparent 30%), linear-gradient(120deg, #5b3a5e, #211b2c)",
];

function Sleeve({ hue, className }: { hue: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 rounded-[var(--radius-sm)] bg-cover", className)}
      style={{ backgroundImage: SKIES[hue % SKIES.length] }}
    />
  );
}

function time(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Streams a day over 28 days; the single came out on day 21. */
const DAILY = [
  820, 860, 790, 910, 880, 940, 1010, 960, 990, 1040, 1080, 1020, 1110, 1150, 1090, 1180, 1220,
  1170, 1260, 1240, 1310, 2380, 3120, 2860, 2640, 2510, 2440, 2390,
];

function ListenersChart() {
  const w = 700;
  const h = 150;
  const max = 3400;
  const pts = DAILY.map((v, i) => [(i / (DAILY.length - 1)) * w, h - (v / max) * h] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const release = pts[21];
  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="h-40 w-full overflow-visible"
        aria-hidden
      >
        <defs>
          <linearGradient id="dusk-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--chart-2)" stopOpacity="0.28" />
            <stop offset="1" stopColor="var(--chart-2)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="url(#dusk-area)" className="drape-fade" />
        <path
          d={d}
          className="drape-draw fill-none"
          stroke="var(--chart-2)"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={release[0]}
          x2={release[0]}
          y1={0}
          y2={h}
          className="stroke-primary/50"
          strokeDasharray="3 4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute -top-1 -translate-x-1/2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground"
        style={{ left: `${(21 / 27) * 100}%` }}
      >
        Afterglow out
      </span>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Feb 6</span>
        <span>Feb 20</span>
        <span>Today</span>
      </div>
    </div>
  );
}

const CITIES = [
  { city: "Berlin", n: 4210 },
  { city: "Lisbon", n: 3380 },
  { city: "Istanbul", n: 2960 },
  { city: "Mexico City", n: 2140 },
  { city: "Seoul", n: 1590 },
];

/** Three bars that bounce while a track plays. */
function Equalizer({ on }: { on: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="dusk-eq w-[3px] rounded-full bg-primary"
          style={
            {
              animationDelay: `${i * -0.25}s`,
              animationPlayState: on ? "running" : "paused",
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

type PlayerProps = { current: Track; playing: boolean; play: (t: Track) => void };

function Overview({ current, playing, play }: PlayerProps) {
  const latest = TRACKS[0];
  return (
    <div className="grid gap-9">
      <section
        className="drape-enter flex flex-col gap-6 @2xl:flex-row @2xl:items-end"
        style={at(0)}
      >
        <Sleeve hue={latest.hue} className="size-36 shadow-xl shadow-black/30 @3xl:size-44" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            New single · out 7 days
          </p>
          <h2 className="mt-1 font-heading text-4xl font-semibold tracking-tight @3xl:text-5xl">
            Afterglow
          </h2>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {[
              ["Streams", "48,210"],
              ["Listeners", "12,904"],
              ["Saves", "3,118"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-heading text-xl font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ActionButton toast="Pitched to 12 playlist editors" done="Pitched">
              Pitch to playlists
            </ActionButton>
            <Button
              variant="ghost"
              className="drape-press gap-2 text-[var(--chart-2)]"
              onClick={() => play(latest)}
              aria-label={
                current.id === latest.id && playing ? "Pause Afterglow" : "Play Afterglow"
              }
            >
              {current.id === latest.id && playing ? <Pause /> : <Play />}
              {current.id === latest.id && playing ? "Playing" : "Play"}
            </Button>
          </div>
        </div>
      </section>

      <section className="drape-enter" style={at(1)}>
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h3 className="font-heading text-lg font-semibold">Streams a day</h3>
          <p className="text-sm text-muted-foreground">Last 28 days</p>
        </div>
        <ListenersChart />
      </section>

      <div className="grid gap-9 @3xl:grid-cols-[1.4fr_1fr]">
        <section className="drape-enter" style={at(2)}>
          <h3 className="mb-3 font-heading text-lg font-semibold">Top songs</h3>
          <ol className="grid">
            {TRACKS.slice(0, 4).map((t, i) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => play(t)}
                  className="group grid w-full grid-cols-[1.25rem_2.5rem_1fr_auto] items-center gap-3 rounded-[var(--radius-sm)] px-2 py-2 text-left transition-colors hover:bg-foreground/[0.05]"
                >
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {current.id === t.id ? <Equalizer on={playing} /> : i + 1}
                  </span>
                  <Sleeve hue={t.hue} className="size-10" />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block truncate font-medium",
                        current.id === t.id && "text-primary",
                      )}
                    >
                      {t.title}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {t.release}
                    </span>
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">{t.streams}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="drape-enter" style={at(3)}>
          <h3 className="mb-3 font-heading text-lg font-semibold">Where they listen</h3>
          <ul className="grid gap-3.5">
            {CITIES.map((c, i) => (
              <li key={c.city} className="grid gap-1.5">
                <div className="flex justify-between text-sm">
                  <span>{c.city}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {c.n.toLocaleString("en-US")}
                  </span>
                </div>
                <div className="h-1 rounded-full bg-foreground/10">
                  <div
                    className="drape-grow h-full origin-left rounded-full"
                    style={{
                      width: `${(c.n / CITIES[0].n) * 100}%`,
                      background: "var(--chart-2)",
                      ...at(i),
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/** A fixed waveform per track, so each row looks like its own song. */
function Wave({ seed, progress }: { seed: number; progress?: number }) {
  // A loud chorus somewhere in the song, plus per-song noise.
  const peak = 0.3 + ((seed * 7) % 5) / 10;
  const bars = Array.from({ length: 40 }, (_, i) => {
    const noise = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const swell = Math.exp(-(((i / 39 - peak) / 0.22) ** 2));
    return 0.18 + 0.45 * swell + 0.37 * noise * (0.5 + swell);
  });
  return (
    <span className="flex h-6 items-center gap-[2px]" aria-hidden>
      {bars.map((b, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed shape
          key={i}
          className={cn(
            "w-[2px] rounded-full",
            progress !== undefined && i / bars.length < progress
              ? "bg-primary"
              : "bg-foreground/25",
          )}
          style={{ height: `${b * 100}%` }}
        />
      ))}
    </span>
  );
}

const SHELVES = ["All", "Singles", "Low Light EP"];

function Songs({ current, playing, play }: PlayerProps) {
  const [shelf, setShelf] = useState("All");
  const shown = TRACKS.filter((t) =>
    shelf === "All"
      ? true
      : shelf === "Singles"
        ? t.release.endsWith("Single")
        : t.release === shelf,
  );
  return (
    <div className="drape-enter">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Songs</h2>
          <p className="mt-1 text-sm text-muted-foreground">6 songs · 133,136 streams in 28 days</p>
        </div>
        <div className="ml-auto flex gap-1.5">
          {SHELVES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShelf(s)}
              aria-pressed={s === shelf}
              className={cn(
                "drape-press rounded-full px-3 py-1 text-sm font-medium transition-colors",
                s === shelf
                  ? "bg-foreground text-background"
                  : "bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.12]",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <table className="mt-6 w-full text-left text-sm">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th className="w-8 pb-2 font-normal">#</th>
            <th className="pb-2 font-medium">Title</th>
            <th className="hidden pb-2 font-medium @4xl:table-cell">Waveform</th>
            <th className="pb-2 text-right font-medium">Streams</th>
            <th className="hidden pb-2 text-right font-medium @2xl:table-cell">Saves</th>
            <th className="hidden pb-2 text-right font-medium @xl:table-cell">Length</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((t, i) => {
            const on = current.id === t.id;
            return (
              <tr
                key={t.id}
                onClick={() => play(t)}
                className="group drape-enter cursor-pointer transition-colors hover:bg-foreground/[0.05]"
                style={at(i)}
              >
                <td className="rounded-l-[var(--radius-sm)] py-2 pl-1 text-muted-foreground tabular-nums">
                  {on ? (
                    <Equalizer on={playing} />
                  ) : (
                    <>
                      <span className="group-hover:hidden">{i + 1}</span>
                      <Play className="hidden size-3.5 fill-current text-foreground group-hover:block" />
                    </>
                  )}
                </td>
                <td className="py-2">
                  <span className="flex items-center gap-3">
                    <Sleeve hue={t.hue} className="size-10" />
                    <span className="min-w-0">
                      <span className={cn("block truncate font-medium", on && "text-primary")}>
                        {t.title}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {t.release}
                      </span>
                    </span>
                  </span>
                </td>
                <td className="hidden w-48 py-2 @4xl:table-cell">
                  <Wave seed={i + 1} />
                </td>
                <td className="py-2 text-right tabular-nums">{t.streams}</td>
                <td className="hidden py-2 text-right text-muted-foreground tabular-nums @2xl:table-cell">
                  {t.saves}
                </td>
                <td className="hidden rounded-r-[var(--radius-sm)] py-2 pr-2 text-right text-muted-foreground tabular-nums @xl:table-cell">
                  {time(t.length)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Profile() {
  const [bio, setBio] = useState("Night drives, tape hiss and synths from Lisbon.");
  return (
    <div className="drape-enter mx-auto max-w-xl">
      <h2 className="font-heading text-3xl font-semibold tracking-tight">Artist profile</h2>
      <p className="mt-1 text-sm text-muted-foreground">What listeners see on your page.</p>

      <div className="mt-7 flex items-center gap-4">
        <Sleeve hue={2} className="size-16 rounded-full" />
        <div>
          <p className="font-medium">Lumen Fields</p>
          <button
            type="button"
            className="text-sm font-medium text-[var(--chart-2)] hover:underline"
          >
            Change photo
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-5">
        <div className="grid gap-1.5">
          <Label htmlFor="dusk-name">Artist name</Label>
          <Input id="dusk-name" defaultValue="Lumen Fields" />
        </div>
        <div className="grid gap-1.5">
          <div className="flex justify-between">
            <Label htmlFor="dusk-bio">Bio</Label>
            <span className="text-xs text-muted-foreground tabular-nums">{bio.length}/160</span>
          </div>
          <textarea
            id="dusk-bio"
            value={bio}
            maxLength={160}
            rows={3}
            onChange={(e) => setBio(e.target.value)}
            className="w-full resize-none rounded-[var(--radius-md)] border border-input bg-transparent px-3.5 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        <div className="grid gap-3 @xl:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="dusk-site">Website</Label>
            <Input id="dusk-site" defaultValue="lumenfields.fm" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="dusk-ig">Instagram</Label>
            <Input id="dusk-ig" defaultValue="@lumenfields" />
          </div>
        </div>

        <div className="grid gap-3 border-t pt-5">
          <p className="text-sm font-semibold">On your page</p>
          {[
            ["dusk-tour", "Show tour dates", true],
            ["dusk-merch", "Show merch", false],
          ].map(([id, label, on]) => (
            <div key={id as string} className="flex items-center gap-3">
              <Checkbox id={id as string} defaultChecked={on as boolean} />
              <Label htmlFor={id as string} className="font-normal">
                {label as string}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 flex justify-end gap-2">
        <Button variant="ghost" className="drape-press">
          Discard
        </Button>
        <ActionButton toast="Profile updated" done="Saved">
          Save profile
        </ActionButton>
      </div>
    </div>
  );
}

const TABS: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Home" },
  { key: "customers", label: "Songs" },
  { key: "settings", label: "Profile" },
];

export function DuskShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  const [current, setCurrent] = useState<Track>(TRACKS[0]);
  const [playing, setPlaying] = useState(false);
  const play = (t: Track) => {
    if (t.id === current.id) setPlaying((p) => !p);
    else {
      setCurrent(t);
      setPlaying(true);
    }
  };
  const props = { current, playing, play };

  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr_auto] font-sans">
      <header className="flex items-center gap-5 px-5 py-3 @3xl:px-8">
        <span className="font-heading text-lg font-semibold tracking-tight">Lumen Fields</span>
        <nav className="flex gap-1" aria-label="Sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onPage(t.key)}
              aria-current={t.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                t.key === page
                  ? "bg-foreground/[0.1] text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="relative ml-auto hidden w-56 @3xl:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search"
            placeholder="Songs, playlists"
            className="h-9 rounded-full pl-8! text-sm"
          />
        </div>
      </header>

      <main
        className="min-h-0 overflow-y-auto px-5 pt-4 pb-8 @3xl:px-8"
        style={{ scrollbarWidth: "thin" }}
      >
        <div key={page} className="drape-page">
          {page === "overview" ? (
            <Overview {...props} />
          ) : page === "customers" ? (
            <Songs {...props} />
          ) : (
            <Profile />
          )}
        </div>
      </main>

      <footer className="grid grid-cols-[1fr_auto] items-center gap-4 border-t bg-card px-4 py-2.5 @3xl:grid-cols-[1fr_minmax(0,1.4fr)_1fr]">
        <div className="flex min-w-0 items-center gap-3">
          <Sleeve hue={current.hue} className="size-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{current.title}</p>
            <p className="truncate text-xs text-muted-foreground">Lumen Fields</p>
          </div>
        </div>
        <div className="grid justify-items-center gap-1">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Previous"
              className="drape-press hidden @3xl:inline-flex"
            >
              <SkipBack className="fill-current" />
            </Button>
            <button
              type="button"
              onClick={() => play(current)}
              aria-label={playing ? "Pause" : "Play"}
              className="drape-press grid size-9 place-items-center rounded-full bg-foreground text-background"
            >
              {playing ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 translate-x-px fill-current" />
              )}
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next"
              className="drape-press hidden @3xl:inline-flex"
            >
              <SkipForward className="fill-current" />
            </Button>
          </div>
          <div className="hidden w-full items-center gap-2 text-[11px] text-muted-foreground tabular-nums @3xl:flex">
            <span>0:00</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/15">
              <div
                key={current.id}
                className="dusk-progress h-full rounded-full bg-foreground"
                style={{
                  animationDuration: `${current.length}s`,
                  animationPlayState: playing ? "running" : "paused",
                }}
              />
            </div>
            <span>{time(current.length)}</span>
          </div>
        </div>
        <div className="hidden items-center justify-end gap-2 text-muted-foreground @3xl:flex">
          <Volume2 className="size-4" />
          <div className="h-1 w-24 rounded-full bg-foreground/15">
            <div className="h-full w-2/3 rounded-full bg-foreground/60" />
          </div>
        </div>
      </footer>
    </div>
  );
}
