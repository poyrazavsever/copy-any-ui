"use client";

import { Minus, Plus } from "lucide-react";
import { useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Gauge: a home weather station as a set of instrument modules. Grey face plates, one
 * dot-matrix reading per module, hairline dials and a single red pip for what is live.
 */

const MOD =
  "rounded-[var(--radius-lg)] bg-card text-card-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_1px_2px_rgba(25,28,23,0.08)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]";
const LABEL = "text-xs font-medium text-muted-foreground";
const RED = "#E2261A";
const SAGE = "#818D60";
const DOT = "font-heading font-black leading-none tracking-tight";

function Pip({ on = true }: { on?: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2 rounded-[2px] transition-colors"
      style={{ background: on ? RED : "color-mix(in oklab, currentColor 18%, transparent)" }}
    />
  );
}

function Switch({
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
        "drape-press flex h-8 w-[68px] items-center gap-2 rounded-full px-1.5 text-[11px] font-semibold uppercase transition-colors",
        on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-5 place-items-center rounded-full bg-background transition-transform duration-200",
          on && "translate-x-[34px]",
        )}
      >
        <Pip on={on} />
      </span>
      <span className={cn("transition-transform duration-200", on && "-translate-x-[26px]")}>
        {on ? "On" : "Off"}
      </span>
    </button>
  );
}

const r2 = (v: number) => Math.round(v * 100) / 100;

function Ticks({
  n,
  r,
  len,
  from = 0,
  sweep = 360,
}: {
  n: number;
  r: number;
  len: number;
  from?: number;
  sweep?: number;
}) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = ((from + (sweep * i) / (sweep === 360 ? n : n - 1) - 90) * Math.PI) / 180;
        const major = i % (n / 4 === Math.floor(n / 4) ? n / 4 : 5) === 0;
        const l = major ? len * 1.8 : len;
        return (
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed tick marks
            key={i}
            x1={r2(50 + Math.cos(a) * r)}
            y1={r2(50 + Math.sin(a) * r)}
            x2={r2(50 + Math.cos(a) * (r - l))}
            y2={r2(50 + Math.sin(a) * (r - l))}
            stroke="currentColor"
            strokeOpacity={major ? 0.7 : 0.3}
            strokeWidth={major ? 0.8 : 0.5}
          />
        );
      })}
    </>
  );
}

const HOURS = [
  { h: "06", t: 9, rain: 0 },
  { h: "09", t: 12, rain: 0 },
  { h: "12", t: 17, rain: 10 },
  { h: "15", t: 19, rain: 20 },
  { h: "18", t: 15, rain: 60 },
  { h: "21", t: 12, rain: 80 },
  { h: "00", t: 10, rain: 40 },
];

function Now() {
  const notify = useContext(NotifyContext);
  const [hour, setHour] = useState(2);
  const [rainAlert, setRainAlert] = useState(true);
  const [wind, setWind] = useState(225);
  const h = HOURS[hour];
  const humidity = 64;
  const pressure = 1013;
  const pAngle = -120 + ((pressure - 960) / (1060 - 960)) * 240;

  return (
    <div className="grid gap-3 @3xl:grid-cols-6">
      <section className={cn(MOD, "drape-enter grid gap-4 p-5 @3xl:col-span-4")}>
        <div className="flex items-center justify-between">
          <p className={LABEL}>Garden · {h.h}:00</p>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <Pip /> live
          </span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p key={h.t} className={cn(DOT, "drape-swap text-[88px]")}>
            {h.t}°
          </p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 pb-2 font-mono text-xs">
            <dt className="text-muted-foreground">feels</dt>
            <dd className="text-right tabular-nums">{h.t - 2}°</dd>
            <dt className="text-muted-foreground">low / high</dt>
            <dd className="text-right tabular-nums">9° / 19°</dd>
            <dt className="text-muted-foreground">rain</dt>
            <dd className="text-right tabular-nums">{h.rain}%</dd>
          </dl>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {HOURS.map((x, i) => (
            <button
              key={x.h}
              type="button"
              aria-pressed={hour === i}
              onClick={() => setHour(i)}
              className={cn(
                "drape-press grid gap-1 rounded-[var(--radius-sm)] py-2 text-center transition-colors",
                hour === i
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary hover:bg-foreground/10",
              )}
            >
              <span className="font-mono text-[11px] opacity-70">{x.h}</span>
              <span className="text-sm font-medium tabular-nums">{x.t}°</span>
            </button>
          ))}
        </div>
      </section>

      <section
        className={cn(MOD, "drape-enter grid content-between gap-3 p-5 @3xl:col-span-2")}
        style={at(1)}
      >
        <p className={LABEL}>Wind</p>
        <div className="relative mx-auto size-36">
          <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
            <circle
              cx="50"
              cy="50"
              r="47"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.15"
              strokeWidth="0.6"
            />
            <Ticks n={48} r={46} len={3} />
            {["N", "E", "S", "W"].map((d, i) => (
              <text
                key={d}
                x={r2(50 + Math.sin((i * Math.PI) / 2) * 33)}
                y={r2(51.8 + -Math.cos((i * Math.PI) / 2) * 33)}
                textAnchor="middle"
                fontSize="6"
                fill="currentColor"
                fillOpacity="0.6"
                className="font-mono"
              >
                {d}
              </text>
            ))}
            <g
              style={{
                transform: `rotate(${wind}deg)`,
                transformOrigin: "50px 50px",
                transition: "transform 600ms cubic-bezier(0.3,0,0.2,1)",
              }}
            >
              <path d="M50 12 L52.5 50 L47.5 50 Z" fill={RED} />
              <path d="M50 88 L52.5 50 L47.5 50 Z" fill="currentColor" fillOpacity="0.25" />
            </g>
            <circle cx="50" cy="50" r="3" fill="currentColor" />
          </svg>
        </div>
        <div className="flex items-end justify-between">
          <p className={cn(DOT, "text-4xl")}>14</p>
          <button
            type="button"
            onClick={() => setWind((w) => w + 45)}
            className="font-mono text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            km/h · SW gusts 22
          </button>
        </div>
      </section>

      <section
        className={cn(MOD, "drape-enter grid content-between gap-2 p-5 @3xl:col-span-2")}
        style={at(2)}
      >
        <p className={LABEL}>Pressure</p>
        <svg viewBox="0 0 100 70" className="mx-auto w-40" aria-hidden>
          <g transform="translate(0 6)">
            <Ticks n={21} r={44} len={3} from={-120} sweep={240} />
          </g>
          <g
            style={{ transform: `rotate(${pAngle}deg)`, transformOrigin: "50px 56px" }}
            className="transition-transform duration-500"
          >
            <line
              x1="50"
              y1="56"
              x2="50"
              y2="18"
              stroke={RED}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
          <circle cx="50" cy="56" r="2.6" fill="currentColor" />
        </svg>
        <div className="flex items-end justify-between">
          <p className={cn(DOT, "text-4xl")}>{pressure}</p>
          <span className="font-mono text-xs text-muted-foreground">hPa · steady</span>
        </div>
      </section>

      <section
        className={cn(MOD, "drape-enter grid content-between gap-3 p-5 @3xl:col-span-2")}
        style={at(3)}
      >
        <p className={LABEL}>Humidity</p>
        <div className="grid grid-cols-10 gap-1" role="img" aria-label={`${humidity} percent`}>
          {Array.from({ length: 50 }, (_, i) => {
            const lit = i >= 50 - Math.round(humidity / 2);
            return (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed dot grid
                key={i}
                className="aspect-square rounded-full"
                style={{
                  background: lit ? SAGE : "color-mix(in oklab, currentColor 10%, transparent)",
                }}
              />
            );
          })}
        </div>
        <div className="flex items-end justify-between">
          <p className={cn(DOT, "text-4xl")}>{humidity}%</p>
          <span className="font-mono text-xs text-muted-foreground">dew 10°</span>
        </div>
      </section>

      <section
        className={cn(MOD, "drape-enter grid content-between gap-3 p-5 @3xl:col-span-2")}
        style={at(4)}
      >
        <div className="flex items-center justify-between">
          <p className={LABEL}>Rain alert</p>
          <Switch
            on={rainAlert}
            label="Rain alert"
            onChange={(v) => {
              setRainAlert(v);
              notify(v ? "You'll hear when rain starts" : "Rain alert off");
            }}
          />
        </div>
        <div className="flex h-16 items-end gap-1.5">
          {HOURS.map((x, i) => (
            <span
              key={x.h}
              className="drape-grow flex-1 origin-bottom rounded-[4px]"
              style={{
                height: `${Math.max(6, x.rain)}%`,
                background: x.rain >= 60 ? RED : SAGE,
                opacity: x.rain >= 60 ? 1 : 0.55,
                animationDelay: `${i * 40}ms`,
              }}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Showers likely from 18:00. Bring the cushions in.
        </p>
      </section>
    </div>
  );
}

type Row = { t: string; temp: number; hum: number; hpa: number; wind: number; rain: number };
const LOG: Record<"today" | "yesterday", Row[]> = {
  today: [
    { t: "15:00", temp: 18.6, hum: 61, hpa: 1013, wind: 14, rain: 0 },
    { t: "14:00", temp: 18.9, hum: 59, hpa: 1013, wind: 12, rain: 0 },
    { t: "13:00", temp: 18.1, hum: 62, hpa: 1014, wind: 11, rain: 0 },
    { t: "12:00", temp: 16.8, hum: 66, hpa: 1014, wind: 9, rain: 0.2 },
    { t: "11:00", temp: 15.2, hum: 70, hpa: 1015, wind: 8, rain: 0.4 },
    { t: "10:00", temp: 13.5, hum: 74, hpa: 1015, wind: 6, rain: 0 },
    { t: "09:00", temp: 12.1, hum: 78, hpa: 1016, wind: 5, rain: 0 },
  ],
  yesterday: [
    { t: "21:00", temp: 11.4, hum: 82, hpa: 1018, wind: 4, rain: 1.8 },
    { t: "18:00", temp: 13.9, hum: 76, hpa: 1018, wind: 9, rain: 3.2 },
    { t: "15:00", temp: 16.2, hum: 68, hpa: 1019, wind: 13, rain: 0.6 },
    { t: "12:00", temp: 15.0, hum: 71, hpa: 1019, wind: 10, rain: 0 },
    { t: "09:00", temp: 10.8, hum: 84, hpa: 1020, wind: 3, rain: 0 },
  ],
};

function Log() {
  const [day, setDay] = useState<"today" | "yesterday">("today");
  const rows = LOG[day];
  const hi = Math.max(...rows.map((r) => r.temp));
  const rain = rows.reduce((n, r) => n + r.rain, 0);
  return (
    <div className="grid gap-3">
      <div className="drape-enter flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={LABEL}>Readings</p>
          <h2 className="text-2xl font-semibold tracking-tight">Station log</h2>
        </div>
        <div className="flex gap-1 rounded-[var(--radius-md)] bg-card p-1">
          {(["today", "yesterday"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={day === d}
              onClick={() => setDay(d)}
              className={cn(
                "drape-press rounded-[var(--radius-sm)] px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                day === d
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 @2xl:grid-cols-3">
        {[
          ["High", `${hi.toFixed(1)}°`],
          ["Rain", `${rain.toFixed(1)} mm`],
          ["Readings", String(rows.length)],
        ].map(([k, v], i) => (
          <section key={`${day}${k}`} className={cn(MOD, "drape-enter p-4")} style={at(i + 1)}>
            <p className={LABEL}>{k}</p>
            <p className={cn(DOT, "mt-2 text-4xl")}>{v}</p>
          </section>
        ))}
      </div>
      <section key={day} className={cn(MOD, "drape-enter overflow-x-auto")} style={at(4)}>
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="px-5 pt-4 pb-2 font-medium">Time</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Temp</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Humidity</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Pressure</th>
              <th className="px-3 pt-4 pb-2 text-right font-medium">Wind</th>
              <th className="px-5 pt-4 pb-2 text-right font-medium">Rain</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {rows.map((r) => (
              <tr
                key={r.t}
                className="border-t border-foreground/[0.08] transition-colors hover:bg-foreground/[0.03]"
              >
                <td className="px-5 py-2.5 text-muted-foreground">{r.t}</td>
                <td className="px-3 py-2.5 text-right">
                  <span className="inline-flex items-center gap-2">
                    {r.temp === hi ? <Pip /> : null}
                    {r.temp.toFixed(1)}°
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">{r.hum}%</td>
                <td className="px-3 py-2.5 text-right">{r.hpa}</td>
                <td className="px-3 py-2.5 text-right">{r.wind} km/h</td>
                <td
                  className={cn("px-5 py-2.5 text-right", r.rain === 0 && "text-muted-foreground")}
                >
                  {r.rain.toFixed(1)} mm
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Stepper({
  label,
  value,
  unit,
  onChange,
  step = 1,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (v: number) => void;
  step?: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={`Lower ${label}`}
        onClick={() => onChange(value - step)}
        className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] bg-secondary"
      >
        <Minus className="size-4" />
      </button>
      <span key={value} className="drape-swap w-20 text-center font-mono text-sm tabular-nums">
        {value} {unit}
      </span>
      <button
        type="button"
        aria-label={`Raise ${label}`}
        onClick={() => onChange(value + step)}
        className="drape-press grid size-9 place-items-center rounded-[var(--radius-sm)] bg-secondary"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

function Station() {
  const nameId = useId();
  const [name, setName] = useState("Garden");
  const [units, setUnits] = useState<"c" | "f">("c");
  const [frost, setFrost] = useState(true);
  const [frostAt, setFrostAt] = useState(2);
  const [gust, setGust] = useState(false);
  const [gustAt, setGustAt] = useState(50);
  return (
    <div className="mx-auto grid max-w-2xl gap-3">
      <section className={cn(MOD, "drape-enter grid gap-4 p-5")}>
        <div className="grid gap-1.5">
          <label htmlFor={nameId} className={LABEL}>
            Station name
          </label>
          <input
            id={nameId}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 rounded-[var(--radius-sm)] border border-transparent bg-secondary px-3 text-sm outline-none focus-visible:border-foreground/30"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Temperature</p>
            <p className={LABEL}>Used on every module</p>
          </div>
          <div className="flex gap-1 rounded-[var(--radius-md)] bg-secondary p-1">
            {(["c", "f"] as const).map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={units === u}
                onClick={() => setUnits(u)}
                className={cn(
                  "drape-press w-14 rounded-[var(--radius-sm)] py-1.5 font-mono text-sm transition-colors",
                  units === u ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                °{u.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={cn(MOD, "drape-enter grid gap-4 p-5")} style={at(1)}>
        <p className={LABEL}>Alerts</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Frost warning</p>
            <p className="text-xs text-muted-foreground">
              When it drops below the threshold overnight.
            </p>
          </div>
          <Switch on={frost} onChange={setFrost} label="Frost warning" />
        </div>
        <div
          className={cn(
            "flex items-center justify-between gap-3 transition-opacity",
            !frost && "pointer-events-none opacity-40",
          )}
        >
          <span className="text-sm text-muted-foreground">Below</span>
          <Stepper
            label="frost threshold"
            value={frostAt}
            unit={units === "c" ? "°C" : "°F"}
            onChange={setFrostAt}
          />
        </div>
        <div className="h-px bg-foreground/[0.08]" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Strong gusts</p>
            <p className="text-xs text-muted-foreground">Time to tie down the trampoline.</p>
          </div>
          <Switch on={gust} onChange={setGust} label="Strong gusts" />
        </div>
        <div
          className={cn(
            "flex items-center justify-between gap-3 transition-opacity",
            !gust && "pointer-events-none opacity-40",
          )}
        >
          <span className="text-sm text-muted-foreground">Above</span>
          <Stepper
            label="gust threshold"
            value={gustAt}
            unit="km/h"
            step={5}
            onChange={setGustAt}
          />
        </div>
      </section>

      <div className="flex justify-end">
        <ActionButton
          toast={`${name || "Station"} saved`}
          done="Saved"
          className="rounded-[var(--radius-md)]"
        >
          Save station
        </ActionButton>
      </div>
    </div>
  );
}

const NAV: Array<{ key: Page; label: string }> = [
  { key: "overview", label: "Now" },
  { key: "customers", label: "Log" },
  { key: "settings", label: "Station" },
];

export function GaugeShell({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="grid h-[38rem] grid-rows-[auto_1fr]">
      <header className="flex items-center gap-4 px-5 pt-4 pb-3">
        <div className="leading-tight">
          <p className="text-sm font-semibold">stratus</p>
          <p className="font-mono text-[11px] text-muted-foreground">Sat 14 Jun · 15:08</p>
        </div>
        <nav
          className="ml-auto flex gap-1 rounded-[var(--radius-md)] bg-card p-1"
          aria-label="Main"
        >
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => onPage(n.key)}
              aria-current={n.key === page ? "page" : undefined}
              className={cn(
                "drape-press rounded-[var(--radius-sm)] px-4 py-1.5 text-sm font-medium transition-colors",
                n.key === page
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="min-h-0 overflow-y-auto px-5 pb-6" style={{ scrollbarWidth: "thin" }}>
        <div key={page} className="drape-page">
          {page === "overview" ? <Now /> : page === "customers" ? <Log /> : <Station />}
        </div>
      </main>
    </div>
  );
}
