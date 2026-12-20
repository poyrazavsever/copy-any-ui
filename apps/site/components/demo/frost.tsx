"use client";

import { Lock, LockOpen, Minus, Moon, Plus, Sofa, Sun, Tv, UtensilsCrossed } from "lucide-react";
import { type ComponentType, type CSSProperties, useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Frost: a smart home panel, glassmorphic. Frosted panels float over soft colour fields; the
 * living-room lights really do warm the light behind the glass.
 */

const GLASS =
  "rounded-[var(--radius-lg)] border border-white/70 bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_40px_rgba(20,22,26,0.08)] backdrop-blur-2xl dark:border-white/[0.09] dark:bg-white/[0.05] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_16px_40px_rgba(0,0,0,0.35)]";
const CHIP =
  "rounded-full border border-white/70 bg-white/40 dark:border-white/10 dark:bg-white/[0.04]";

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300",
        on
          ? "border-transparent bg-primary"
          : "border-black/10 bg-black/10 dark:border-white/10 dark:bg-white/10",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-[1.375rem] rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]",
          on && "translate-x-5",
        )}
      />
    </button>
  );
}

type Light = { id: string; name: string; on: boolean; level: number };
const ROOMS: Array<{
  key: string;
  name: string;
  icon: ComponentType<{ className?: string }>;
  lights: Light[];
}> = [
  {
    key: "living",
    name: "Living room",
    icon: Sofa,
    lights: [
      { id: "l1", name: "Ceiling", on: true, level: 70 },
      { id: "l2", name: "Floor lamp", on: true, level: 45 },
      { id: "l3", name: "Shelf strip", on: false, level: 30 },
    ],
  },
  {
    key: "kitchen",
    name: "Kitchen",
    icon: UtensilsCrossed,
    lights: [
      { id: "k1", name: "Pendants", on: false, level: 80 },
      { id: "k2", name: "Under cabinets", on: true, level: 60 },
    ],
  },
  {
    key: "bedroom",
    name: "Bedroom",
    icon: Moon,
    lights: [
      { id: "b1", name: "Bedside left", on: false, level: 25 },
      { id: "b2", name: "Bedside right", on: false, level: 25 },
    ],
  },
];

function Home({ setWarmth }: { setWarmth: (n: number) => void }) {
  const notify = useContext(NotifyContext);
  const [room, setRoom] = useState("living");
  const [lights, setLights] = useState(() =>
    Object.fromEntries(ROOMS.flatMap((r) => r.lights.map((l) => [l.id, l]))),
  );
  const [temp, setTemp] = useState(21.5);
  const [locked, setLocked] = useState(true);
  const r = ROOMS.find((x) => x.key === room) ?? ROOMS[0];

  const update = (id: string, patch: Partial<Light>) => {
    const next = { ...lights, [id]: { ...lights[id], ...patch } };
    setLights(next);
    const living = ROOMS[0].lights.map((l) => next[l.id]);
    setWarmth(living.reduce((n, l) => n + (l.on ? l.level : 0), 0) / (living.length * 100));
  };

  const onCount = Object.values(lights).filter((l) => l.on).length;
  const pct = (temp - 16) / (28 - 16);

  return (
    <div className="grid gap-4">
      <div className="drape-enter flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Thursday · 19:42</p>
          <h2 className="font-heading text-4xl font-medium tracking-tight">Good evening</h2>
        </div>
        <p className="font-mono text-sm text-muted-foreground">{onCount} lights on · 9° outside</p>
      </div>

      <nav className="drape-enter flex flex-wrap gap-2" aria-label="Rooms" style={at(1)}>
        {ROOMS.map(({ key, name, icon: Icon }) => (
          <button
            key={key}
            type="button"
            aria-pressed={room === key}
            onClick={() => setRoom(key)}
            className={cn(
              CHIP,
              "drape-press flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
              room === key &&
                "border-transparent bg-foreground text-background dark:border-transparent dark:bg-foreground",
            )}
          >
            <Icon className="size-4" />
            {name}
          </button>
        ))}
      </nav>

      <div className="grid gap-4 @3xl:grid-cols-[1.3fr_1fr]">
        <section key={room} className={cn(GLASS, "drape-swap p-5")}>
          <h3 className="text-sm font-medium text-muted-foreground">
            Lights in the {r.name.toLowerCase()}
          </h3>
          <ul className="mt-3 grid gap-3">
            {r.lights.map((l0) => {
              const l = lights[l0.id];
              return (
                <li key={l.id} className="grid gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "size-2.5 rounded-full transition-colors",
                          l.on ? "bg-[#F5B94A]" : "bg-foreground/15",
                        )}
                        style={l.on ? { opacity: 0.4 + l.level / 160 } : undefined}
                      />
                      {l.name}
                    </span>
                    <Toggle on={l.on} label={l.name} onChange={(on) => update(l.id, { on })} />
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={l.level}
                    disabled={!l.on}
                    aria-label={`${l.name} brightness`}
                    onChange={(e) => update(l.id, { level: Number(e.target.value) })}
                    className="frost-range w-full disabled:opacity-35"
                    style={{ "--fill": `${l.level}%` } as CSSProperties}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <div className="grid gap-4">
          <section className={cn(GLASS, "drape-enter flex items-center gap-5 p-5")} style={at(2)}>
            <div className="relative grid size-32 shrink-0 place-items-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-[225deg]" aria-hidden>
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  strokeWidth="6"
                  pathLength={100}
                  strokeDasharray="75 100"
                  strokeLinecap="round"
                  className="stroke-foreground/10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  strokeWidth="6"
                  pathLength={100}
                  strokeDasharray={`${pct * 75} 100`}
                  strokeLinecap="round"
                  className="stroke-primary transition-[stroke-dasharray] duration-500"
                />
              </svg>
              <span className="text-center">
                <span
                  key={temp}
                  className="drape-swap block font-mono text-2xl font-medium tabular-nums"
                >
                  {temp.toFixed(1)}°
                </span>
                <span className="text-xs text-muted-foreground">Heating</span>
              </span>
            </div>
            <div className="grid gap-2">
              <p className="text-sm text-muted-foreground">Now 20.8°</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Cooler"
                  onClick={() => setTemp((t) => Math.max(16, t - 0.5))}
                  className={cn(CHIP, "drape-press grid size-10 place-items-center")}
                >
                  <Minus className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Warmer"
                  onClick={() => setTemp((t) => Math.min(28, t + 0.5))}
                  className={cn(CHIP, "drape-press grid size-10 place-items-center")}
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>
          </section>

          <section className={cn(GLASS, "drape-enter flex items-center gap-4 p-5")} style={at(3)}>
            <span className={cn(CHIP, "grid size-11 shrink-0 place-items-center")}>
              {locked ? (
                <Lock key="l" className="drape-pop size-5" />
              ) : (
                <LockOpen key="u" className="drape-pop size-5 text-primary" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">Front door</p>
              <p className="text-sm text-muted-foreground">
                {locked ? "Locked since 18:05" : "Unlocked just now"}
              </p>
            </div>
            <Toggle
              on={!locked}
              label="Unlock front door"
              onChange={(open) => {
                setLocked(!open);
                notify(open ? "Front door unlocked" : "Front door locked");
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

const HOURS = [
  0.4, 0.3, 0.3, 0.2, 0.2, 0.3, 0.9, 1.6, 1.2, 0.7, 0.6, 0.6, 0.9, 0.7, 0.6, 0.6, 0.8, 1.4, 2.1,
  2.4, 1.9, 1.5, 1.0, 0.6,
];
const DEVICES = [
  { name: "Heat pump", room: "Utility", kwh: 6.8 },
  { name: "Oven", room: "Kitchen", kwh: 2.1 },
  { name: "Washing machine", room: "Utility", kwh: 1.4 },
  { name: "Lights", room: "Everywhere", kwh: 0.9 },
  { name: "TV and speakers", room: "Living room", kwh: 0.6 },
  { name: "Fridge", room: "Kitchen", kwh: 0.5 },
];

function Energy() {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...HOURS);
  const total = DEVICES.reduce((n, d) => n + d.kwh, 0);
  return (
    <div className="grid gap-4">
      <section className={cn(GLASS, "drape-enter p-5")}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Used today</p>
            <p className="font-heading text-4xl font-medium tracking-tight">
              {total.toFixed(1)} <span className="text-lg text-muted-foreground">kWh</span>
            </p>
          </div>
          <p className="font-mono text-sm text-muted-foreground">
            {hover === null
              ? "£3.41 so far · 12% under Wednesday"
              : `${String(hover).padStart(2, "0")}:00 · ${HOURS[hover].toFixed(1)} kWh`}
          </p>
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: hovering the chart only reads values out */}
        <div className="mt-5 flex h-32 items-end gap-1" onMouseLeave={() => setHover(null)}>
          {HOURS.map((v, i) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: as above
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: an hour of the day
              key={i}
              onMouseEnter={() => setHover(i)}
              className={cn(
                "drape-grow flex-1 origin-bottom rounded-t-[4px] transition-colors",
                i > 19 ? "bg-foreground/10" : hover === i ? "bg-primary" : "bg-primary/45",
              )}
              style={{ height: `${(v / max) * 100}%`, animationDelay: `${i * 18}ms` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[11px] text-muted-foreground">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>now</span>
        </div>
      </section>

      <section className={cn(GLASS, "drape-enter overflow-hidden")} style={at(1)}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/5 text-left text-xs text-muted-foreground dark:border-white/[0.07]">
              <th className="px-5 py-3 font-medium">Device</th>
              <th className="hidden px-5 py-3 font-medium @xl:table-cell">Room</th>
              <th className="w-2/5 px-5 py-3 font-medium">Share</th>
              <th className="px-5 py-3 text-right font-medium">kWh</th>
            </tr>
          </thead>
          <tbody>
            {DEVICES.map((d, i) => (
              <tr
                key={d.name}
                className="border-b border-black/5 last:border-0 dark:border-white/[0.06]"
              >
                <td className="px-5 py-3 font-medium">{d.name}</td>
                <td className="hidden px-5 py-3 text-muted-foreground @xl:table-cell">{d.room}</td>
                <td className="px-5 py-3">
                  <span className="block h-1.5 rounded-full bg-foreground/10">
                    <span
                      className="drape-grow block h-full origin-left rounded-full bg-[#6E8A78] dark:bg-[#BDC9C0]"
                      style={{
                        width: `${(d.kwh / DEVICES[0].kwh) * 100}%`,
                        animationDelay: `${i * 50}ms`,
                      }}
                    />
                  </span>
                </td>
                <td className="px-5 py-3 text-right font-mono tabular-nums">{d.kwh.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

const SCENES = [
  { key: "morning", name: "Morning", icon: Sun, at: "07:00 on weekdays" },
  { key: "film", name: "Film night", icon: Tv, at: "When the TV turns on" },
  { key: "away", name: "Away", icon: Lock, at: "When everyone leaves" },
  { key: "bed", name: "Bedtime", icon: Moon, at: "23:00 every day" },
];

function Scenes() {
  const notify = useContext(NotifyContext);
  const [pick, setPick] = useState("film");
  const [dim, setDim] = useState(20);
  const [blinds, setBlinds] = useState(true);
  const [heat, setHeat] = useState(false);
  const s = SCENES.find((x) => x.key === pick) ?? SCENES[0];
  return (
    <div className="grid gap-4 @3xl:grid-cols-[1fr_1.2fr]">
      <section className="drape-enter grid content-start gap-3">
        <h2 className="font-heading text-3xl font-medium tracking-tight">Scenes</h2>
        {SCENES.map(({ key, name, icon: Icon, at: when }, i) => (
          <div
            key={key}
            className={cn(
              GLASS,
              "drape-enter flex items-center gap-3 p-3",
              pick === key && "ring-2 ring-primary/70",
            )}
            style={at(i)}
          >
            <button
              type="button"
              aria-pressed={pick === key}
              onClick={() => setPick(key)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <span className={cn(CHIP, "grid size-10 shrink-0 place-items-center")}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{name}</span>
                <span className="block truncate text-xs text-muted-foreground">{when}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => notify(`${name} is on`)}
              className="drape-press h-8 shrink-0 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
            >
              Run
            </button>
          </div>
        ))}
      </section>

      <section key={pick} className={cn(GLASS, "drape-swap grid content-start gap-5 p-6")}>
        <div>
          <p className="text-sm text-muted-foreground">Editing</p>
          <h3 className="font-heading text-2xl font-medium tracking-tight">{s.name}</h3>
        </div>
        <div className="grid gap-2">
          <div className="flex justify-between text-sm">
            <span>Living room lights</span>
            <span className="font-mono text-muted-foreground tabular-nums">{dim}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={dim}
            aria-label="Living room lights"
            onChange={(e) => setDim(Number(e.target.value))}
            className="frost-range w-full"
            style={{ "--fill": `${dim}%` } as CSSProperties}
          />
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-4 dark:border-white/[0.07]">
          <div>
            <p className="text-sm font-medium">Close the blinds</p>
            <p className="text-xs text-muted-foreground">Living room and kitchen</p>
          </div>
          <Toggle on={blinds} onChange={setBlinds} label="Close the blinds" />
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-4 dark:border-white/[0.07]">
          <div>
            <p className="text-sm font-medium">Turn the heating down</p>
            <p className="text-xs text-muted-foreground">To 18° until the scene ends</p>
          </div>
          <Toggle on={heat} onChange={setHeat} label="Turn the heating down" />
        </div>
        <div className="flex justify-end pt-2">
          <ActionButton toast={`${s.name} saved`} done="Saved" className="rounded-full">
            Save scene
          </ActionButton>
        </div>
      </section>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Home" },
  { key: "customers", label: "Energy" },
  { key: "settings", label: "Scenes" },
];

export function FrostShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  const [warmth, setWarmth] = useState((70 + 45) / 300);
  return (
    <div className="relative isolate grid h-[38rem] grid-rows-[auto_1fr] overflow-hidden">
      {/* The room behind the glass: soft colour fields, and lamplight that follows the lights. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <span className="absolute -top-24 -left-16 size-96 rounded-full bg-[#8FA2FF]/45 blur-3xl dark:bg-[#4E5BD6]/35" />
        <span className="absolute top-1/3 -right-24 size-[26rem] rounded-full bg-[#9FD8C8]/45 blur-3xl dark:bg-[#2C7A6A]/30" />
        <span
          className="absolute -bottom-32 left-1/4 size-[28rem] rounded-full bg-[#FFB660] blur-3xl transition-opacity duration-700"
          style={{ opacity: 0.12 + warmth * 0.55 }}
        />
      </div>

      <header className="flex items-center gap-4 px-6 pt-5 pb-3">
        <span className="font-heading text-lg font-medium tracking-tight">Nook</span>
        <nav className={cn(CHIP, "ml-auto flex gap-1 p-1 backdrop-blur-xl")} aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                n.key === page
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="min-h-0 overflow-y-auto px-6 pt-3 pb-8" style={{ scrollbarWidth: "thin" }}>
        <div key={page} className="drape-page">
          {page === "overview" ? (
            <Home setWarmth={setWarmth} />
          ) : page === "customers" ? (
            <Energy />
          ) : (
            <Scenes />
          )}
        </div>
      </main>
    </div>
  );
}
