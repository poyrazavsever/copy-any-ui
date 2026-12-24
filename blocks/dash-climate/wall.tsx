"use client";

import { ArrowDown, ArrowUp, ChevronRight, CloudSnow } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { Comb } from "./comb";
import s from "./dash-climate.module.css";
import {
  alerts as allAlerts,
  axis,
  degrees,
  energy,
  HIGH,
  LOW,
  type Mode,
  type Range,
  type RoomId,
  rooms,
  water,
} from "./data";
import { Horizon } from "./horizon";

const ranges: { id: Range; name: string; full: string }[] = [
  { id: "day", name: "Day", full: "today" },
  { id: "week", name: "Week", full: "this week" },
  { id: "month", name: "Month", full: "this month" },
];
const modes: Mode[] = ["Heat", "Eco", "Off"];

/** Counts from the last number to the next one; a new number takes over from wherever it is. */
function Count({ value, places = 0 }: { value: number; places?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const from = shown.current;
    const write = (n: number) => {
      shown.current = n;
      if (el.current) el.current.textContent = n.toFixed(places);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || from === value) {
      write(value);
      return;
    }
    let frame = 0;
    let began = 0;
    const run = (now: number) => {
      began ||= now;
      const t = Math.min(1, (now - began) / 650);
      write(from + (value - from) * (1 - (1 - t) ** 4));
      if (t < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [value, places]);
  return (
    <>
      <span className={s.srOnly}>{value.toFixed(places)}</span>
      <span ref={el} aria-hidden="true">
        {value.toFixed(places)}
      </span>
    </>
  );
}

function Change({ value }: { value: number }) {
  if (value === 0) return <span className={s.change}>No change</span>;
  return (
    <span className={s.change} data-up={value > 0 || undefined}>
      {value > 0 ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
      <span className={s.srOnly}>{value > 0 ? "Up" : "Down"}</span>
      {Math.abs(value)}%
    </span>
  );
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; name: string }[];
  onChange: (id: T) => void;
}) {
  const at = options.findIndex((o) => o.id === value);
  const row = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<CSSProperties>();
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const fit = () => {
      const b = el.querySelectorAll("label")[at];
      if (b) setThumb({ width: b.offsetWidth, transform: `translateX(${b.offsetLeft}px)` });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [at]);
  return (
    <div className={s.choice} ref={row} role="radiogroup" aria-label={label}>
      <span className={s.thumb} style={thumb} aria-hidden="true" />
      {options.map((o) => (
        <label key={o.id}>
          <input
            type="radio"
            name={label}
            checked={o.id === value}
            onChange={() => onChange(o.id)}
          />
          <span>{o.name}</span>
        </label>
      ))}
    </div>
  );
}

function Alerts({ room, onSet }: { room: RoomId; onSet: (room: RoomId, value: number) => void }) {
  const [gone, setGone] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const list = allAlerts.filter((a) => !gone.includes(a.id) && (all || a.room === room));
  const name = (id: RoomId) => rooms.find((r) => r.id === id)?.name;
  return (
    <section className={`${s.panel} ${s.alerts}`} aria-labelledby="alerts-title">
      <header>
        <h2 id="alerts-title">
          Alerts <span className={s.soft}>{list.length}</span>
        </h2>
        <button
          type="button"
          className={s.pill}
          aria-pressed={all}
          onClick={() => setAll((v) => !v)}
        >
          All rooms
        </button>
      </header>
      <ul className={s.list}>
        {list.map((a) => (
          <li key={a.id} data-open={open === a.id || undefined}>
            <button
              type="button"
              aria-expanded={open === a.id}
              onClick={() => setOpen(open === a.id ? null : a.id)}
            >
              <strong>{a.title}</strong>
              <span>{all ? `${name(a.room)}. ${a.text}` : a.text}</span>
              <ChevronRight aria-hidden="true" />
            </button>
            <div className={s.more} inert={open !== a.id}>
              <div>
                <p>{a.more}</p>
                <button
                  type="button"
                  className={s.pill}
                  onClick={() => {
                    if (a.set) onSet(a.room, a.set);
                    setGone([...gone, a.id]);
                    setOpen(null);
                  }}
                >
                  {a.set ? `Set ${degrees(a.set)}` : "Mark as done"}
                </button>
              </div>
            </div>
          </li>
        ))}
        {list.length === 0 && <li className={s.empty}>Nothing to look at in here.</li>}
      </ul>
    </section>
  );
}

function Energy({
  data,
  range,
  onRange,
}: {
  data: ReturnType<typeof energy>;
  range: Range;
  onRange: (r: Range) => void;
}) {
  const [at, setAt] = useState<number | null>(null);
  const ticks = axis(Math.max(...data.bars.map((b) => b.total)));
  const top = ticks[4];
  const n = data.bars.length;
  const every = range === "month" ? 7 : range === "day" ? 2 : 1;
  const seen = at !== null && at < n ? at : null;
  const point = (e: { clientX: number; currentTarget: HTMLElement }) => {
    const b = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - b.left) / b.width) * n))));
  };
  return (
    <section className={`${s.panel} ${s.energy}`} aria-labelledby="energy-title">
      <header>
        <h2 id="energy-title">Energy</h2>
        <Choice label="Time range" value={range} options={ranges} onChange={onRange} />
      </header>
      <div className={s.figure}>
        <p className={s.big}>
          <Count value={data.total} places={data.total < 100 ? 1 : 0} />
          <small>kWh</small>
        </p>
        <Change value={data.change} />
      </div>
      <p className={s.legend}>
        <i /> Solar <span className={s.soft}>{data.solar}%</span>
      </p>
      <div className={s.chart}>
        <div className={s.lines} aria-hidden="true">
          {[...ticks].reverse().map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a chart that is stepped through with the arrows */}
        <div
          className={s.bars}
          role="slider"
          tabIndex={0}
          aria-label="Energy by time"
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={(seen ?? 0) + 1}
          aria-valuetext={
            data.bars[seen ?? 0] &&
            `${data.bars[seen ?? 0].label}: ${data.bars[seen ?? 0].total} kWh, ${data.bars[seen ?? 0].solar} from solar`
          }
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
          onBlur={() => setAt(null)}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            setAt(seen === null ? 0 : (seen + by + n) % n);
          }}
        >
          {data.bars.map((b, i) => (
            <span key={`${range}-${b.label}`} data-on={seen === i || undefined}>
              <i
                data-gap={b.solar > 0 || undefined}
                style={{ "--h": (b.total - b.solar) / top, "--y": b.solar / top } as CSSProperties}
              />
              <i data-solar="" style={{ "--h": b.solar / top, "--y": 0 } as CSSProperties} />
              <em>{i % every === 0 ? b.label : ""}</em>
            </span>
          ))}
          {seen !== null && (
            <output
              className={s.tip}
              style={{
                left: `${((seen + 0.5) / n) * 100}%`,
                bottom: `${(data.bars[seen].total / top) * 100}%`,
              }}
            >
              {data.bars[seen].total.toFixed(1)} kWh
            </output>
          )}
        </div>
      </div>
    </section>
  );
}

function Water({ data, range }: { data: ReturnType<typeof water>; range: Range }) {
  const ticks = axis(Math.max(...data.uses.map((u) => u.litres)));
  return (
    <section className={`${s.panel} ${s.water}`} aria-labelledby="water-title">
      <header>
        <h2 id="water-title">Water</h2>
        <p className={s.soft}>{ranges.find((r) => r.id === range)?.full}</p>
      </header>
      <div className={s.figure}>
        <p className={s.big}>
          <Count value={data.total} />
          <small>litres</small>
        </p>
        <Change value={data.change} />
      </div>
      <div className={s.taps} style={{ "--rows": data.uses.length } as CSSProperties}>
        <ul>
          {data.uses.map((u) => (
            <li key={u.name}>
              <span>{u.name}</span>
              <span className={s.pipe}>
                <i style={{ "--w": u.litres / ticks[4] } as CSSProperties} />
                <span className={s.srOnly}>{u.litres} litres</span>
              </span>
            </li>
          ))}
        </ul>
        <div className={s.scale} aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={t} style={{ left: `${i * 25}%` }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Wall() {
  const [room, setRoom] = useState<RoomId>("living");
  const [range, setRange] = useState<Range>("week");
  const [sets, setSets] = useState(
    () => Object.fromEntries(rooms.map((r) => [r.id, r.set])) as Record<RoomId, number>,
  );
  const [mode, setMode] = useState<Mode>("Heat");
  const [fan, setFan] = useState(true);
  const here = rooms.find((r) => r.id === room) ?? rooms[0];
  const set = sets[room];
  const heat = useRef({ value: (set - LOW) / (HIGH - LOW), wake: () => {} });

  const change = useCallback((value: number) => setSets((v) => ({ ...v, [room]: value })), [room]);
  const warm = useCallback((value: number) => {
    heat.current.value = value;
    heat.current.wake();
  }, []);

  const gap = set - here.now;
  const minutes = Math.round((Math.abs(gap) * (gap > 0 ? 18 : 40) * (fan ? 1 : 1.25)) / 5) * 5;
  const long =
    minutes >= 60
      ? `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`
      : `${minutes} min`;
  const status =
    mode === "Off"
      ? "The heating is off"
      : gap === 0
        ? "Just as you like it"
        : gap > 0
          ? `Warm in about ${long}`
          : `Cooler in about ${long}`;

  return (
    <div className={s.wall}>
      <Alerts
        key={room}
        room={room}
        onSet={(id, value) => {
          setSets((v) => ({ ...v, [id]: value }));
          setRoom(id);
        }}
      />

      <section className={`${s.panel} ${s.outside}`} aria-labelledby="outside-title">
        <Horizon heat={heat} />
        <header>
          <h1 id="outside-title">Elder Street 9</h1>
        </header>
        <div className={s.figure}>
          <p className={s.big}>
            3°<small>outside</small>
          </p>
          <CloudSnow aria-hidden="true" />
        </div>
        <p className={s.weather}>
          <span>
            High <b>5°</b>
          </span>
          <span>
            Low <b>−4°</b>
          </span>
          <span>
            Humidity <b>81%</b>
          </span>
        </p>
        <p className={s.tonight}>
          <strong>Snow by the morning</strong>
          The heating starts at 05:40, a little early.
        </p>
      </section>

      <Energy data={energy(room, range, set, mode)} range={range} onRange={setRange} />

      <section className={`${s.panel} ${s.heat}`} aria-labelledby="heat-title">
        <header>
          <h2 id="heat-title">Heating</h2>
          <Choice label="Room" value={room} options={rooms} onChange={setRoom} />
        </header>
        <div className={s.figure}>
          <p className={s.big}>
            <Count value={set} places={1} />°
          </p>
          <p className={s.status} aria-live="polite">
            <span>{degrees(here.now)} right now</span>
            <br />
            {status}
          </p>
          <div className={s.switches}>
            <button
              type="button"
              onClick={() => setMode(modes[(modes.indexOf(mode) + 1) % modes.length])}
            >
              Mode <b>{mode}</b>
            </button>
            <button type="button" aria-pressed={fan} onClick={() => setFan((v) => !v)}>
              Fan <b>{fan ? "On" : "Off"}</b>
            </button>
          </div>
        </div>
        <Comb
          label={`${here.name} temperature`}
          value={set}
          now={here.now}
          off={mode === "Off"}
          onChange={change}
          onHeat={warm}
        />
      </section>

      <Water data={water(room, range)} range={range} />
    </div>
  );
}
