"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { openings } from "./iso";
import {
  COLOURS,
  CONDITIONS,
  type Colour,
  describe,
  pounds,
  priceJob,
  type Room,
  RULES,
  START,
} from "./quote";
import s from "./quote-painter.module.css";
import { type Coat, RoomView } from "./room-view";
import { Send } from "./send";

const hexOf = (id: Colour) => COLOURS.find((c) => c.id === id)?.hex ?? "";
const MOST_ROOMS = 8;

const SLIDERS = [
  { key: "length", label: "Length", min: 1, max: 9 },
  { key: "width", label: "Width", min: 1, max: 7 },
  { key: "height", label: "Height", min: 2, max: 4 },
] as const;

export function Calculator() {
  const [rooms, setRooms] = useState<Room[]>(START);
  const [openId, setOpenId] = useState(1);
  const [coats, setCoats] = useState<Coat[]>([{ id: 0, hex: hexOf("blue"), fresh: false }]);
  const [spoken, setSpoken] = useState("");
  const runs = useRef(0);
  const nextId = useRef(4);
  const nameField = useRef<HTMLInputElement>(null);

  const room = rooms.find((r) => r.id === openId) ?? (rooms[0] as Room);
  const job = priceJob(rooms);
  const behind = openings(room, room.doors, room.windows).hidden;
  const range = job.total ? `${pounds(job.low)} to ${pounds(job.high)}` : "nothing to paint yet";

  // Read the new range out once the hand is still, not on every step of a slider.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => setSpoken(`New range: ${range}`), 700);
    return () => clearTimeout(t);
  }, [range]);

  // On a phone the drawing sticks to the top; it carries the price once the headline is gone.
  const head = useRef<HTMLHeadingElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = head.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setAway(!entry?.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const change = (part: Partial<Room>) =>
    setRooms((all) => all.map((r) => (r.id === room.id ? { ...r, ...part } : r)));

  /** Sends the roller round again, over whatever is on the wall right now. */
  const roll = (colour: Colour) => {
    runs.current += 1;
    const id = runs.current;
    setCoats((list) => [
      ...list.slice(-3).map((c) => ({ ...c, fresh: false })),
      { id, hex: hexOf(colour), fresh: true },
    ]);
  };

  const dry = useCallback(
    (id: number) =>
      setCoats((list) =>
        list.at(-1)?.id === id ? list.slice(-1).map((c) => ({ ...c, fresh: false })) : list,
      ),
    [],
  );

  const open = (next: Room) => {
    if (next.id === openId) return;
    runs.current += 1;
    setOpenId(next.id);
    setCoats([{ id: runs.current, hex: hexOf(next.colour), fresh: false }]);
  };

  const add = () => {
    const id = nextId.current++;
    const fresh: Room = {
      id,
      name: `Room ${id}`,
      length: 3.6,
      width: 3,
      height: 2.4,
      doors: 1,
      windows: 1,
      walls: true,
      ceiling: false,
      coats: 2,
      condition: "good",
      colour: COLOURS[id % COLOURS.length]?.id ?? "blue",
    };
    setRooms([...rooms, fresh]);
    open(fresh);
    setTimeout(() => nameField.current?.select(), 0);
  };

  const remove = () => {
    const at = rooms.findIndex((r) => r.id === room.id);
    const rest = rooms.filter((r) => r.id !== room.id);
    const next = rest[Math.min(at, rest.length - 1)];
    if (!next) return;
    setRooms(rest);
    open(next);
    setTimeout(() => document.getElementById(`quote-painter-room-${next.id}`)?.focus(), 0);
  };

  return (
    <>
      <div className={s.tool}>
        <header className={s.head}>
          <h2 id="quote-painter-title" ref={head}>
            {describe(rooms)}, <span>{range}.</span>
          </h2>
          <p>
            {job.days === 1 ? "A day" : `About ${job.days} days`} for one painter, paint included.
          </p>
          <p className={s.srOnly} aria-live="polite">
            {spoken}
          </p>
        </header>

        <div className={s.view}>
          <RoomView room={room} coats={coats} onDry={dry} />
          <p className={s.viewPrice} data-on={away || undefined} aria-hidden="true">
            {range}
          </p>
        </div>

        <fieldset className={s.colours}>
          <legend className={s.srOnly}>Wall colour for {room.name}</legend>
          {COLOURS.map((c) => (
            <label key={c.id} className={s.swatch}>
              <input
                type="radio"
                name="quote-painter-colour"
                checked={room.walls && room.colour === c.id}
                onChange={() => {
                  change({ colour: c.id, walls: true });
                  roll(c.id);
                }}
              />
              <span className={s.dab} style={{ background: c.hex }} />
              {c.name}
            </label>
          ))}
        </fieldset>

        <div className={s.panel}>
          <ul className={s.rooms} aria-label="Rooms">
            {job.lines.map((line) => (
              <li key={line.room.id}>
                <button
                  type="button"
                  id={`quote-painter-room-${line.room.id}`}
                  aria-pressed={line.room.id === room.id}
                  onClick={() => open(line.room)}
                >
                  <i
                    style={{ background: line.room.walls ? hexOf(line.room.colour) : undefined }}
                    aria-hidden="true"
                  />
                  <b>{line.room.name || "Unnamed room"}</b>
                  <span>
                    {line.room.length.toFixed(1)} × {line.room.width.toFixed(1)} m
                  </span>
                  <span className={s.money}>{pounds(line.total)}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={s.add}
            onClick={add}
            disabled={rooms.length >= MOST_ROOMS}
          >
            <Plus size={18} aria-hidden="true" />
            {rooms.length >= MOST_ROOMS ? "Eight rooms is the most here" : "Add a room"}
          </button>

          <div className={s.editor}>
            <div className={s.nameRow}>
              <input
                ref={nameField}
                aria-label="Room name"
                value={room.name}
                maxLength={22}
                onChange={(e) => change({ name: e.target.value })}
              />
              {rooms.length > 1 && (
                <button type="button" onClick={remove} aria-label={`Remove ${room.name}`}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className={s.sliders}>
              {SLIDERS.map(({ key, label, min, max }) => (
                <label key={key}>
                  <span>{label}</span>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={0.1}
                    value={room[key]}
                    aria-valuetext={`${room[key].toFixed(1)} metres`}
                    style={
                      {
                        "--at": `${((room[key] - min) / (max - min)) * 100}%`,
                      } as React.CSSProperties
                    }
                    onChange={(e) =>
                      change({ [key]: Math.round(Number(e.target.value) * 10) / 10 })
                    }
                  />
                  <output>{room[key].toFixed(1)} m</output>
                </label>
              ))}
            </div>

            <div className={s.pair}>
              {(["doors", "windows"] as const).map((key) => (
                <fieldset key={key} className={s.stepper}>
                  <legend>{key === "doors" ? "Doors" : "Windows"}</legend>
                  <button
                    type="button"
                    aria-label={`One fewer of the ${key}`}
                    disabled={room[key] === 0}
                    onClick={() => change({ [key]: room[key] - 1 })}
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <output aria-live="polite">{room[key]}</output>
                  <button
                    type="button"
                    aria-label={`One more of the ${key}`}
                    disabled={room[key] === 6}
                    onClick={() => change({ [key]: room[key] + 1 })}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </fieldset>
              ))}
            </div>

            {behind > 0 && (
              <p className={s.behind}>
                {behind === 1 ? "One of these is" : `${behind} of these are`} on the walls we look
                through.
              </p>
            )}

            <div className={s.pair}>
              <fieldset className={s.choice}>
                <legend>Paint the</legend>
                {(["walls", "ceiling"] as const).map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={room[key]}
                      onChange={(e) => {
                        change({ [key]: e.target.checked });
                        if (key === "walls" && e.target.checked) roll(room.colour);
                      }}
                    />
                    <span>{key === "walls" ? "Walls" : "Ceiling"}</span>
                  </label>
                ))}
              </fieldset>
              <fieldset className={s.choice}>
                <legend>Coats</legend>
                {([1, 2, 3] as const).map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name="quote-painter-coats"
                      checked={room.coats === n}
                      onChange={() => {
                        change({ coats: n });
                        if (room.walls) roll(room.colour);
                      }}
                    />
                    <span>{n}</span>
                  </label>
                ))}
              </fieldset>
            </div>

            <fieldset className={s.choice}>
              <legend>State of the walls</legend>
              {CONDITIONS.map((c) => (
                <label key={c.id}>
                  <input
                    type="radio"
                    name="quote-painter-condition"
                    checked={room.condition === c.id}
                    onChange={() => change({ condition: c.id })}
                  />
                  <span>{c.name}</span>
                </label>
              ))}
              <p>{CONDITIONS.find((c) => c.id === room.condition)?.hint}</p>
            </fieldset>
          </div>
        </div>
      </div>

      <div className={s.foot}>
        <div className={s.sum}>
          <h3>How it adds up</h3>
          <table>
            <thead>
              <tr>
                <th scope="col">Room</th>
                <th scope="col">Area</th>
                <th scope="col">Paint</th>
                <th scope="col">Work</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            <tbody>
              {job.lines.map((line) => (
                <tr key={line.room.id}>
                  <th scope="row">{line.room.name || "Unnamed room"}</th>
                  <td>{line.area.toFixed(1)} m²</td>
                  <td>{line.litres} L</td>
                  <td>{line.hours} h</td>
                  <td>{pounds(line.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Sum</th>
                <td>
                  {(job.lines.reduce((n, l) => n + Math.round(l.area * 10), 0) / 10).toFixed(1)} m²
                </td>
                <td>{job.litres} L</td>
                <td>{job.hours} h</td>
                <td>{pounds(job.total)}</td>
              </tr>
              <tr>
                <th scope="row" colSpan={4}>
                  Allowance for surprises, {RULES.spare * 100}%
                </th>
                <td>{pounds(job.spare)}</td>
              </tr>
              <tr className={s.range}>
                <th scope="row" colSpan={2}>
                  To the nearest £10
                </th>
                <td colSpan={3}>{range}</td>
              </tr>
            </tfoot>
          </table>
          <p className={s.rules}>
            An hour is £{RULES.hour} and a litre is £{RULES.litre}. A litre covers {RULES.cover} m²
            once. We roll {RULES.wallPace} m² of wall an hour, {RULES.ceilingPace} m² of ceiling,
            and need {RULES.setUp} hours a room to sheet up and clear away. Filling and sanding take{" "}
            {RULES.prep.good * 60} minutes a square metre on good walls, {RULES.prep.marks * 60} on
            marked ones, {RULES.prep.rough * 60} on rough. Each door takes {RULES.door} m² off, each
            window {RULES.window}. Paint and hours round up to the next half.
          </p>
        </div>
        <Send range={range} rooms={describe(rooms)} ready={job.total > 0} />
      </div>
    </>
  );
}
