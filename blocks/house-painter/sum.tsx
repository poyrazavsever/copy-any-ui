"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { quote, RATE, type Room } from "./data";
import s from "./house-painter.module.css";

const SIZES = [
  { id: "long", name: "Long", min: 2, max: 8 },
  { id: "wide", name: "Wide", min: 2, max: 6 },
  { id: "high", name: "High", min: 2.2, max: 3.4 },
] as const;
const COUNTS = [
  { id: "doors", name: "Doors", min: 0, max: 4 },
  { id: "windows", name: "Windows", min: 0, max: 5 },
] as const;
const m = (n: number) => n.toFixed(1);
const money = (n: number) => `£${n.toLocaleString("en-GB")}`;

/** The four walls unfolded side by side, to scale, with doors and windows where they fit. */
function Unfolded({ room }: { room: Room }) {
  const walls = [room.long, room.wide, room.long, room.wide];
  const all = 2 * (room.long + room.wide);
  let x = 0;
  return (
    <svg
      viewBox={`-0.02 -0.02 ${all + 0.04} 3.44`}
      role="img"
      aria-label="The four walls of the room laid out side by side, to scale"
    >
      {walls.map((w, i) => {
        const from = x;
        x += w;
        const doors = Math.min(1, Math.max(0, room.doors - i));
        const windows = [0, 1, 2, 3].filter((k) => k * 4 + i < room.windows).length;
        const top = 3.4 - room.high;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: the four walls never change places
          <g key={i} transform={`translate(${from} ${top})`}>
            <rect width={w - 0.05} height={room.high} className={s.paint} />
            {doors > 0 && (
              <rect x="0.15" y={room.high - 2.1} width="0.9" height="2.1" className={s.hole} />
            )}
            {Array.from({ length: windows }, (_, k) => (
              <rect
                // biome-ignore lint/suspicious/noArrayIndexKey: windows are alike
                key={k}
                x={Math.min(w - 0.9, 1.15) + k * 0.5}
                y="0.55"
                width={Math.min(0.7, w - 1.3)}
                height="1.15"
                className={s.hole}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Sum() {
  const [room, setRoom] = useState<Room>({
    long: 4.6,
    wide: 3.8,
    high: 2.5,
    doors: 1,
    windows: 2,
    ceiling: true,
  });
  const q = quote(room);
  const set = (part: Partial<Room>) => setRoom((r) => ({ ...r, ...part }));
  const tins = q.wallTins + q.ceilingTins;

  return (
    <section className={s.sum} id="price" aria-labelledby="sum-title">
      <div className={s.sumHead}>
        <h2 id="sum-title">About {money(q.total)}</h2>
        <p>
          For this room, paint and work together, two coats. A guide, not a quote: I come and
          measure, then the price is fixed.
        </p>
      </div>

      <Unfolded room={room} />

      <div className={s.measure}>
        {SIZES.map((f) => (
          <label key={f.id}>
            <span>
              {f.name} <b>{m(room[f.id])} m</b>
            </span>
            <input
              type="range"
              min={f.min}
              max={f.max}
              step={0.1}
              value={room[f.id]}
              onChange={(e) => set({ [f.id]: Number(e.target.value) })}
            />
          </label>
        ))}
        {COUNTS.map((f) => (
          <fieldset key={f.id} className={s.stepper}>
            <legend>{f.name}</legend>
            <button
              type="button"
              aria-label={`Fewer ${f.name.toLowerCase()}`}
              disabled={room[f.id] <= f.min}
              onClick={() => set({ [f.id]: room[f.id] - 1 })}
            >
              <Minus aria-hidden="true" />
            </button>
            <output>{room[f.id]}</output>
            <button
              type="button"
              aria-label={`More ${f.name.toLowerCase()}`}
              disabled={room[f.id] >= f.max}
              onClick={() => set({ [f.id]: room[f.id] + 1 })}
            >
              <Plus aria-hidden="true" />
            </button>
          </fieldset>
        ))}
        <label className={s.tickRow}>
          <input
            type="checkbox"
            checked={room.ceiling}
            onChange={(e) => set({ ceiling: e.target.checked })}
          />
          Ceiling too
        </label>
      </div>

      <dl className={s.working}>
        <div>
          <dt>
            Walls: 2 × ({m(room.long)} + {m(room.wide)}) × {m(room.high)}, less{" "}
            {room.doors === 1 ? "1 door" : `${room.doors} doors`} of {RATE.door} and{" "}
            {room.windows === 1 ? "1 window" : `${room.windows} windows`} of {m(RATE.window)}
          </dt>
          <dd>{m(q.walls)} m²</dd>
        </div>
        {room.ceiling && (
          <div>
            <dt>
              Ceiling: {m(room.long)} × {m(room.wide)}
            </dt>
            <dd>{m(q.ceiling)} m²</dd>
          </div>
        )}
        <div>
          <dt>
            Work: £{RATE.wall} a square metre for walls
            {room.ceiling && `, £${RATE.ceiling} for the ceiling`}
          </dt>
          <dd>{money(q.work)}</dd>
        </div>
        <div>
          <dt>
            Paint: {RATE.coats} coats, a litre covers {RATE.cover} m².{" "}
            {q.wallTins === 1 ? "1 tin" : `${q.wallTins} tins`} for the walls
            {room.ceiling && `, ${q.ceilingTins === 1 ? "1" : q.ceilingTins} for the ceiling`},{" "}
            {RATE.tin} litres each, £{RATE.tinPrice}
          </dt>
          <dd>
            {tins} × £{RATE.tinPrice} = {money(q.paintCost)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
