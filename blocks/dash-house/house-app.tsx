"use client";

import { Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import s from "./dash-house.module.css";
import type { RoomId } from "./house";
import { degrees, HIGHEST, type Lamp, LOWEST, ROOMS, type Room, SCENES, type Scene } from "./rooms";
import { Stage } from "./stage";

const clamp = (v: number) => Math.min(HIGHEST, Math.max(LOWEST, v));

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={s.switch}
      onClick={onChange}
    >
      <span />
    </button>
  );
}

/** A row of dots over a real range input. `mark` is the dot the room is at now. */
function Dots({
  label,
  text,
  min,
  max,
  step,
  value,
  mark,
  off,
  onChange,
}: {
  label: string;
  text: string;
  min: number;
  max: number;
  step: number;
  value: number;
  mark?: number;
  off?: boolean;
  onChange: (v: number) => void;
}) {
  const count = Math.round((max - min) / step) + 1;
  const reached = off ? -1 : Math.round((value - min) / step);
  const marked = mark === undefined ? -1 : Math.round((mark - min) / step);
  return (
    <div className={s.dots}>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={text}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: the dots never move
            key={i}
            data-full={i <= reached || undefined}
            data-end={i === reached || undefined}
            data-mark={i === marked || undefined}
          />
        ))}
      </div>
    </div>
  );
}

function Heating({ room, onTarget }: { room: Room; onTarget: (v: number) => void }) {
  if (room.target === null) {
    return (
      <section className={s.heat} aria-label="Weather">
        <p className={s.big}>{degrees(room.now)}°</p>
        <p className={s.say}>Dry and still. Frost after midnight.</p>
      </section>
    );
  }
  const gap = room.target - room.now;
  const minutes = Math.round(Math.abs(gap) * 14);
  const say =
    gap > 0.04
      ? `Warming to ${degrees(room.target)}°, about ${minutes} min`
      : gap < -0.04
        ? `Cooling to ${degrees(room.target)}°, about ${minutes} min`
        : `Holding ${degrees(room.target)}°`;
  return (
    <section className={s.heat} aria-label="Heating" data-work={gap > 0.04 || undefined}>
      <div className={s.reading}>
        <p className={s.big}>{degrees(room.now)}°</p>
        <button
          type="button"
          aria-label="Half a degree cooler"
          disabled={room.target <= LOWEST}
          onClick={() => onTarget(clamp((room.target ?? 0) - 0.5))}
        >
          <Minus size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Half a degree warmer"
          disabled={room.target >= HIGHEST}
          onClick={() => onTarget(clamp((room.target ?? 0) + 0.5))}
        >
          <Plus size={20} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
      <p className={s.say}>{say}</p>
      <Dots
        label="Heating"
        text={`${degrees(room.target)} degrees`}
        min={LOWEST}
        max={HIGHEST}
        step={0.5}
        value={room.target}
        mark={room.now}
        onChange={onTarget}
      />
    </section>
  );
}

function LampRow({ lamp, onChange }: { lamp: Lamp; onChange: (to: Partial<Lamp>) => void }) {
  return (
    <li className={s.row} data-on={lamp.on || undefined}>
      <div>
        <span className={s.name}>{lamp.name}</span>
        <span className={s.state}>{lamp.on ? `${lamp.level} %` : "Off"}</span>
      </div>
      <Switch on={lamp.on} label={lamp.name} onChange={() => onChange({ on: !lamp.on })} />
      <Dots
        label={`${lamp.name}, brightness`}
        text={lamp.on ? `${lamp.level} per cent` : "Off"}
        min={5}
        max={100}
        step={5}
        value={lamp.level}
        off={!lamp.on}
        onChange={(level) => onChange({ level, on: true })}
      />
    </li>
  );
}

export function HouseApp() {
  const [rooms, setRooms] = useState(ROOMS);
  const [selected, setSelected] = useState<RoomId>("living");
  const [scene, setScene] = useState<string | null>("Evening");
  const title = useId();
  const room = rooms.find((r) => r.id === selected) ?? rooms[0];

  const change = useCallback((id: RoomId, to: (room: Room) => Room) => {
    setScene(null);
    setRooms((all) => all.map((r) => (r.id === id ? to(r) : r)));
  }, []);

  // Rooms drift towards their target. An hour of heating passes in a few seconds here.
  const drifting = rooms.some((r) => r.target !== null && Math.abs(r.target - r.now) > 0.04);
  useEffect(() => {
    if (!drifting) return;
    const timer = setInterval(() => {
      setRooms((all) =>
        all.map((r) => {
          if (r.target === null || Math.abs(r.target - r.now) < 0.04) return r;
          const now = Math.round((r.now + Math.sign(r.target - r.now) * 0.1) * 10) / 10;
          return { ...r, now };
        }),
      );
    }, 900);
    return () => clearInterval(timer);
  }, [drifting]);

  const play = (to: Scene) => {
    setScene(to.name);
    setRooms((all) =>
      all.map((r) => ({
        ...r,
        target: r.target === null ? null : (to.targets[r.id] ?? r.target),
        lamps: r.lamps.map((l) => {
          const level = to.lamps[`${r.id}.${l.id}`];
          return level ? { ...l, on: true, level } : { ...l, on: false };
        }),
      })),
    );
  };

  const lit = rooms.flatMap((r) => r.lamps).filter((l) => l.on);
  const watts = Math.round(
    lit.reduce((sum, l) => sum + (l.watts * l.level) / 100, 0) +
      rooms.reduce((sum, r) => sum + (r.device.on ? r.device.watts : 0), 0),
  );

  return (
    <main className={s.app}>
      <header className={s.head}>
        <h1>14 Alder Lane</h1>
        <p>
          Thursday, 20:31. {lit.length} {lit.length === 1 ? "lamp" : "lamps"} on, using {watts} W
        </p>
      </header>

      <fieldset className={s.scenes}>
        <legend className={s.hidden}>Set the whole house to</legend>
        {SCENES.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={scene === item.name}
            onClick={() => play(item)}
          >
            {item.name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={lit.length === 0}
          onClick={() => {
            setScene(null);
            setRooms((all) =>
              all.map((r) => ({ ...r, lamps: r.lamps.map((l) => ({ ...l, on: false })) })),
            );
          }}
        >
          Lights off
        </button>
      </fieldset>

      <Stage rooms={rooms} selected={selected} onSelect={setSelected} />

      <nav className={s.rooms} aria-label="Rooms">
        {rooms.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-current={r.id === selected || undefined}
            onClick={(e) => {
              setSelected(r.id);
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
            }}
          >
            <span className={s.lit} aria-hidden="true">
              {r.lamps.map((l) => (
                <i key={l.id} style={{ opacity: l.on ? 0.35 + (l.level / 100) * 0.65 : 0.14 }} />
              ))}
            </span>
            <span>{r.name}</span>
            <span className={s.temp}>{degrees(r.now)}°</span>
          </button>
        ))}
      </nav>

      <aside className={s.panel} aria-labelledby={title}>
        <div className={s.intro}>
          <h2 id={title}>{room.name}</h2>
          <p>{room.note}</p>
        </div>
        <Heating
          key={`heat-${room.id}`}
          room={room}
          onTarget={(target) => change(room.id, (r) => ({ ...r, target }))}
        />
        <ul className={s.lamps} aria-label="Lamps">
          {room.lamps.map((lamp) => (
            <LampRow
              key={`${room.id}-${lamp.id}`}
              lamp={lamp}
              onChange={(to) =>
                change(room.id, (r) => ({
                  ...r,
                  lamps: r.lamps.map((l) => (l.id === lamp.id ? { ...l, ...to } : l)),
                }))
              }
            />
          ))}
        </ul>
        <div className={`${s.row} ${s.device}`} data-on={room.device.on || undefined}>
          <div>
            <span className={s.name}>{room.device.name}</span>
            <span className={s.state}>{room.device.on ? room.device.busy : room.device.idle}</span>
          </div>
          <Switch
            on={room.device.on}
            label={room.device.name}
            onChange={() =>
              change(room.id, (r) => ({ ...r, device: { ...r.device, on: !r.device.on } }))
            }
          />
        </div>
      </aside>
    </main>
  );
}
