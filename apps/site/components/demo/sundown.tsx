"use client";

import { Lock, LockOpen, Minus, Plus, Zap } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Sundown: a car's companion app, as if it shipped in 1986. Warm near-black, sand type,
 * burnt orange for anything live, wide geometric headings, LCD numbers and one set of
 * pinstripes per screen.
 */

const PANEL = "rounded-[var(--radius-lg)] border bg-card";
const LABEL = "text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase";
const LCD = "font-mono tabular-nums";

function Pinstripes({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("grid gap-[3px]", className)}>
      <span className="h-[2px] bg-primary" />
      <span className="h-[2px] bg-[color-mix(in_oklab,var(--primary)_55%,#CEA25F)]" />
      <span className="h-[2px] bg-[#CEA25F]" />
    </span>
  );
}

function Segments({ value, total = 24, live }: { value: number; total?: number; live?: boolean }) {
  const lit = Math.round(value * total);
  return (
    <div
      className="flex h-7 gap-[3px]"
      role="img"
      aria-label={`${Math.round(value * 100)} percent`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed segments
          key={i}
          className={cn(
            "flex-1 rounded-[2px] transition-colors duration-300",
            i < lit ? "bg-primary" : "bg-foreground/[0.08]",
            live && i === lit && "sundown-blink bg-primary/60",
          )}
        />
      ))}
    </div>
  );
}

function Drive() {
  const notify = useContext(NotifyContext);
  const [charge, setCharge] = useState(0.76);
  const [charging, setCharging] = useState(false);
  const [limit, setLimit] = useState(90);
  const [cabin, setCabin] = useState(21);
  const [locked, setLocked] = useState(true);

  useEffect(() => {
    if (!charging) return;
    const t = setInterval(() => {
      setCharge((c) => Math.min(limit / 100, c + 0.01));
    }, 220);
    return () => clearInterval(t);
  }, [charging, limit]);

  useEffect(() => {
    if (charging && charge >= limit / 100) setCharging(false);
  }, [charging, charge, limit]);

  const range = Math.round(charge * 410);

  return (
    <div className="grid gap-4">
      <section className={cn(PANEL, "drape-enter relative overflow-hidden p-6")}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[linear-gradient(to_top,rgba(224,122,46,0.28),rgba(206,162,95,0.08)_55%,transparent)] dark:bg-[linear-gradient(to_top,rgba(224,122,46,0.22),rgba(206,162,95,0.06)_55%,transparent)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className={LABEL}>Range</p>
            <p className="mt-1 font-heading text-5xl leading-none @3xl:text-6xl">
              <span className="tabular-nums">{range}</span>
              <span className="ml-2 text-xl text-muted-foreground">km</span>
            </p>
          </div>
          <div className="text-right">
            <p className={LABEL}>{charging ? "Charging · 11 kW" : "Parked · Home"}</p>
            <p className={cn(LCD, "text-3xl")}>{Math.round(charge * 100)}%</p>
          </div>
        </div>
        <div className="relative mt-5 grid gap-2">
          <Segments value={charge} live={charging} />
          <div className="flex justify-between">
            <span className={cn(LCD, "text-xs text-muted-foreground")}>0</span>
            <span className={cn(LCD, "text-xs text-primary")}>limit {limit}%</span>
          </div>
        </div>
        <Pinstripes className="relative mt-5 w-40" />
        <div className="relative mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!charging && charge >= limit / 100) return notify(`Already at ${limit}%`);
              setCharging((c) => !c);
              notify(charging ? "Charging stopped" : "Charging started");
            }}
            className="drape-press flex h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-primary px-5 text-[13px] font-semibold tracking-[0.08em] text-primary-foreground uppercase"
          >
            <Zap className="size-4" />
            {charging ? "Stop charging" : "Start charging"}
          </button>
          <label className="flex items-center gap-3 text-sm text-muted-foreground">
            Charge to
            <input
              type="range"
              min={50}
              max={100}
              step={5}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-32 accent-[var(--primary)]"
            />
            <span className={cn(LCD, "w-10 text-foreground")}>{limit}%</span>
          </label>
        </div>
      </section>

      <div className="grid gap-4 @2xl:grid-cols-3">
        <section className={cn(PANEL, "drape-enter p-5")} style={at(1)}>
          <p className={LABEL}>Cabin</p>
          <div className="mt-2 flex items-center justify-between">
            <p key={cabin} className={cn(LCD, "drape-swap text-4xl")}>
              {cabin}°
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Cooler"
                onClick={() => setCabin((c) => Math.max(16, c - 1))}
                className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] border bg-secondary"
              >
                <Minus className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Warmer"
                onClick={() => setCabin((c) => Math.min(28, c + 1))}
                className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] border bg-secondary"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Ready by 07:40 if you leave then.</p>
        </section>

        <section className={cn(PANEL, "drape-enter p-5")} style={at(2)}>
          <p className={LABEL}>Tyres · bar</p>
          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
            {[
              ["FL", "2.5"],
              ["FR", "2.5"],
              ["RL", "2.3"],
              ["RR", "2.5"],
            ].map(([w, v]) => (
              <p key={w} className="flex items-baseline justify-between">
                <span className="text-xs text-muted-foreground">{w}</span>
                <span className={cn(LCD, "text-xl", v === "2.3" && "text-primary")}>{v}</span>
              </p>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Rear left a touch low.</p>
        </section>

        <section
          className={cn(PANEL, "drape-enter flex flex-col justify-between gap-3 p-5")}
          style={at(3)}
        >
          <p className={LABEL}>Doors</p>
          <p className="font-heading text-lg">{locked ? "Locked" : "Unlocked"}</p>
          <button
            type="button"
            onClick={() => {
              setLocked((l) => !l);
              notify(locked ? "Car unlocked" : "Car locked");
            }}
            className="drape-press flex h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] border bg-secondary text-[13px] font-semibold tracking-[0.08em] uppercase"
          >
            {locked ? <LockOpen className="size-4" /> : <Lock className="size-4" />}
            {locked ? "Unlock" : "Lock"}
          </button>
        </section>
      </div>
    </div>
  );
}

const TRIPS = [
  { id: 1, date: "11.03", from: "Home", to: "Studio", km: 18.4, time: "0:27", eff: 14.2 },
  { id: 2, date: "10.03", from: "Studio", to: "Home", km: 19.1, time: "0:31", eff: 15.0 },
  { id: 3, date: "09.03", from: "Home", to: "Coast road", km: 142.6, time: "1:58", eff: 17.8 },
  { id: 4, date: "09.03", from: "Coast road", to: "Home", km: 139.9, time: "1:51", eff: 16.9 },
  { id: 5, date: "07.03", from: "Home", to: "Market", km: 6.2, time: "0:14", eff: 18.5 },
  { id: 6, date: "06.03", from: "Home", to: "Airport", km: 34.0, time: "0:38", eff: 15.6 },
];

function Trips() {
  const [pick, setPick] = useState(3);
  const t = TRIPS.find((x) => x.id === pick) ?? TRIPS[0];
  const best = Math.min(...TRIPS.map((x) => x.eff));
  return (
    <div className="grid gap-4 @3xl:grid-cols-[1.5fr_1fr]">
      <section className={cn(PANEL, "drape-enter overflow-x-auto")}>
        <div className="flex items-baseline justify-between px-5 pt-5">
          <h2 className="font-heading text-xl">Trip log</h2>
          <span className={cn(LCD, "text-sm text-muted-foreground")}>
            {TRIPS.reduce((n, x) => n + x.km, 0).toFixed(1)} km
          </span>
        </div>
        <table className="mt-3 w-full min-w-[30rem] text-sm">
          <thead>
            <tr className={cn(LABEL, "text-left")}>
              <th className="px-5 py-2 font-semibold">Date</th>
              <th className="px-3 py-2 font-semibold">Route</th>
              <th className="px-3 py-2 text-right font-semibold">km</th>
              <th className="px-3 py-2 text-right font-semibold">Time</th>
              <th className="px-5 py-2 text-right font-semibold">kWh/100</th>
            </tr>
          </thead>
          <tbody>
            {TRIPS.map((x) => (
              <tr
                key={x.id}
                onClick={() => setPick(x.id)}
                aria-selected={pick === x.id}
                className={cn(
                  "cursor-pointer border-t transition-colors",
                  pick === x.id ? "bg-primary/10" : "hover:bg-foreground/[0.03]",
                )}
              >
                <td className={cn(LCD, "px-5 py-2.5 text-muted-foreground")}>{x.date}</td>
                <td className="px-3 py-2.5">
                  {x.from} <span className="text-muted-foreground">→</span> {x.to}
                </td>
                <td className={cn(LCD, "px-3 py-2.5 text-right")}>{x.km.toFixed(1)}</td>
                <td className={cn(LCD, "px-3 py-2.5 text-right")}>{x.time}</td>
                <td className={cn(LCD, "px-5 py-2.5 text-right", x.eff === best && "text-primary")}>
                  {x.eff.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section key={t.id} className={cn(PANEL, "drape-swap grid content-start gap-4 p-5")}>
        <div>
          <p className={LABEL}>{t.date} · trip</p>
          <h3 className="mt-1 font-heading text-xl">
            {t.from} → {t.to}
          </h3>
        </div>
        <Pinstripes className="w-28" />
        <dl className="grid grid-cols-2 gap-4">
          {[
            ["Distance", `${t.km.toFixed(1)} km`],
            ["Time", t.time],
            ["Used", `${((t.km * t.eff) / 100).toFixed(1)} kWh`],
            [
              "Avg speed",
              `${Math.round(t.km / (Number(t.time.split(":")[0]) + Number(t.time.split(":")[1]) / 60))} km/h`,
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className={LABEL}>{k}</dt>
              <dd className={cn(LCD, "text-2xl")}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-1.5">
          <p className={LABEL}>Efficiency</p>
          <Segments value={Math.max(0.08, 1 - (t.eff - 12) / 8)} total={16} />
          <p className="text-sm text-muted-foreground">
            {t.eff === best
              ? "Your best this month."
              : `${(t.eff - best).toFixed(1)} kWh/100 off your best.`}
          </p>
        </div>
      </section>
    </div>
  );
}

const MODES = [
  {
    key: "comfort",
    name: "Comfort",
    note: "Soft suspension, gentle throttle. The everyday setting.",
  },
  { key: "sport", name: "Sport", note: "Firmer, quicker, louder. Uses about 12% more energy." },
  {
    key: "range",
    name: "Range",
    note: "Caps speed at 110 km/h and eases off the climate to go further.",
  },
];

function Vehicle() {
  const [mode, setMode] = useState("comfort");
  const [regen, setRegen] = useState(2);
  const [warn, setWarn] = useState(120);
  const m = MODES.find((x) => x.key === mode) ?? MODES[0];
  return (
    <div className="mx-auto grid max-w-2xl gap-4">
      <div className="drape-enter">
        <h2 className="font-heading text-2xl">Vehicle</h2>
        <Pinstripes className="mt-3 w-40" />
      </div>

      <section className={cn(PANEL, "drape-enter grid gap-3 p-5")} style={at(1)}>
        <p className={LABEL}>Drive mode</p>
        <div className="grid grid-cols-3 gap-1 rounded-[var(--radius-md)] border bg-background p-1">
          {MODES.map((x) => (
            <button
              key={x.key}
              type="button"
              aria-pressed={mode === x.key}
              onClick={() => setMode(x.key)}
              className={cn(
                "drape-press h-10 rounded-[var(--radius-sm)] text-[13px] font-semibold tracking-[0.08em] uppercase transition-colors",
                mode === x.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {x.name}
            </button>
          ))}
        </div>
        <p key={m.key} className="drape-swap text-sm text-muted-foreground">
          {m.note}
        </p>
      </section>

      <section className={cn(PANEL, "drape-enter grid gap-3 p-5")} style={at(2)}>
        <div className="flex items-baseline justify-between">
          <p className={LABEL}>Regenerative braking</p>
          <span className={cn(LCD, "text-sm")}>Level {regen}</span>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Level ${n}`}
              aria-pressed={regen === n}
              onClick={() => setRegen(n)}
              className={cn(
                "drape-press flex flex-1 items-end gap-[3px] rounded-[var(--radius-sm)] border p-2 transition-colors",
                regen === n ? "border-primary bg-primary/10" : "hover:bg-foreground/[0.03]",
              )}
            >
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  className={cn(
                    "flex-1 rounded-[2px] transition-colors",
                    k < n ? "bg-primary" : "bg-foreground/[0.08]",
                  )}
                  style={{ height: 8 + k * 7 }}
                />
              ))}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          {
            [
              "Coasts freely when you lift off.",
              "A gentle slow-down, like engine braking.",
              "One-pedal: lifting off brings you to a stop.",
            ][regen - 1]
          }
        </p>
      </section>

      <section
        className={cn(PANEL, "drape-enter flex flex-wrap items-center justify-between gap-4 p-5")}
        style={at(3)}
      >
        <div>
          <p className={LABEL}>Speed warning</p>
          <p className="text-sm text-muted-foreground">A chime above this speed.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Lower warning"
            onClick={() => setWarn((w) => Math.max(50, w - 10))}
            className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] border bg-secondary"
          >
            <Minus className="size-4" />
          </button>
          <span key={warn} className={cn(LCD, "drape-swap w-20 text-center text-2xl")}>
            {warn}
          </span>
          <button
            type="button"
            aria-label="Raise warning"
            onClick={() => setWarn((w) => Math.min(200, w + 10))}
            className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] border bg-secondary"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </section>

      <div className="flex justify-end">
        <ActionButton
          toast="Settings sent to the car"
          done="Sent"
          className="h-[42px] rounded-[var(--radius-sm)] px-5 text-[13px] font-semibold tracking-[0.08em] uppercase"
        >
          Send to car
        </ActionButton>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Drive" },
  { key: "customers", label: "Trips" },
  { key: "settings", label: "Vehicle" },
];

export function SundownShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr]">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-6 py-3.5">
        <span className="font-heading text-lg tracking-[0.18em]">ARROYO</span>
        <nav className="flex gap-5" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "relative py-1 text-[13px] font-semibold tracking-[0.12em] uppercase transition-colors",
                n.key === page ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
              {n.key === page ? (
                <span className="drape-grow absolute inset-x-0 -bottom-[15px] h-[2px] origin-left bg-primary" />
              ) : null}
            </button>
          ))}
        </nav>
        <span className={cn(LCD, "ml-auto hidden text-sm text-muted-foreground @xl:block")}>
          19:42 · 9°C
        </span>
      </header>
      <main className="min-h-0 overflow-y-auto px-6 pt-5 pb-8" style={{ scrollbarWidth: "thin" }}>
        <div key={page} className="drape-page">
          {page === "overview" ? <Drive /> : page === "customers" ? <Trips /> : <Vehicle />}
        </div>
      </main>
    </div>
  );
}
