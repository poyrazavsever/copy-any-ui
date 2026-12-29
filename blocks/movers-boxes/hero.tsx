"use client";

import { Minus, Plus } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { KindIcon } from "./art";
import { countKinds, KIND_IDS, KINDS, kindVolume, metres, PRESETS, pounds, ROOMS } from "./load";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";
import { Van } from "./van";

export function Header() {
  const { quote, load } = useMove();
  return (
    <header className={s.header}>
      <a className={s.brand} href="#top">
        Both Ends
      </a>
      <nav aria-label="Page">
        <a href="#day">Moving day</a>
        <a href="#boxes">Boxes</a>
        <a href="#checklist">Checklist</a>
        <a href="#storage">Storage</a>
      </nav>
      <a className={s.tel} href="tel:+441632960594">
        01632 960594
      </a>
      {load.volume > 0 && (
        <span className={s.headPrice}>
          {pounds(quote.low)} to {pounds(quote.high)}
        </span>
      )}
      <a className={s.cta} href="#request">
        Send my list
      </a>
    </header>
  );
}

export function Hero() {
  const move = useMove();
  const { load, quote } = move;
  return (
    <section className={s.hero} aria-labelledby="movers-title">
      <div className={s.top}>
        <h1 id="movers-title">How many boxes is that?</h1>
        <div className={s.stage}>
          <Van load={load} onTake={move.takeEntry} />
        </div>
        <div className={s.answer}>
          <p className={s.count}>
            <b>{load.boxes}</b> {load.boxes === 1 ? "box" : "boxes"}
          </p>
          <dl>
            <div>
              <dt>With the furniture</dt>
              <dd>{metres(load.volume)} m³</dd>
            </div>
            <div>
              <dt>{load.van.name}</dt>
              <dd>holds {load.van.holds} m³</dd>
            </div>
            <div>
              <dt>Crew</dt>
              <dd>{load.van.crew} people</dd>
            </div>
            <div className={s.price}>
              <dt>Price</dt>
              <dd>{load.volume ? `${pounds(quote.low)} to ${pounds(quote.high)}` : "£0"}</dd>
            </div>
          </dl>
          <a className={s.sumsLink} href="#sums">
            See the sums
          </a>
        </div>
      </div>
      <Picker />
      <p className={s.srOnly} aria-live="polite">
        {move.said}
      </p>
    </section>
  );
}

function Picker() {
  const move = useMove();
  const [room, setRoom] = useState(ROOMS[0].id);
  const counts = countKinds(move.entries);

  const arrows = (event: KeyboardEvent<HTMLButtonElement>) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const at = ROOMS.findIndex((r) => r.id === room);
    const next = ROOMS[(at + by + ROOMS.length) % ROOMS.length].id;
    setRoom(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <div className={s.picker} id="list">
      <div className={s.pickerHead}>
        <div className={s.tabs} role="tablist" aria-label="Rooms">
          {ROOMS.map((r) => (
            <button
              key={r.id}
              id={`tab-${r.id}`}
              type="button"
              role="tab"
              aria-selected={r.id === room}
              aria-controls="room-panel"
              tabIndex={r.id === room ? 0 : -1}
              onClick={() => setRoom(r.id)}
              onKeyDown={arrows}
            >
              {r.name}
            </button>
          ))}
        </div>
        <fieldset className={s.presets}>
          <legend>Start from</legend>
          {PRESETS.map((p) => (
            <button key={p.id} type="button" onClick={() => move.loadPreset(p.id)}>
              {p.name}
            </button>
          ))}
          <button type="button" onClick={() => move.loadPreset(null)}>
            Empty
          </button>
        </fieldset>
      </div>
      <div role="tabpanel" id="room-panel" aria-labelledby={`tab-${room}`}>
        <ul className={s.items}>
          {KIND_IDS.filter((id) => KINDS[id].room === room).map((id) => {
            const { name, boxes, size } = KINDS[id];
            return (
              <li key={id}>
                <span className={s.tile}>
                  <KindIcon kind={id} />
                </span>
                <span className={s.itemName}>
                  {name}
                  <small>
                    {metres(kindVolume(id))} m³
                    {size && boxes > 0 && `, fills ${boxes} boxes`}
                    {!size && boxes > 1 && `, ${boxes} boxes`}
                  </small>
                </span>
                <span className={s.stepper}>
                  <button
                    type="button"
                    aria-label={`Take out one: ${name}`}
                    disabled={!counts[id]}
                    onClick={() => move.takeKind(id)}
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <output aria-label={`${name}, count`}>{counts[id]}</output>
                  <button
                    type="button"
                    aria-label={`Add one: ${name}`}
                    onClick={() => move.add(id)}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <p className={s.hint} data-full={move.full || undefined}>
        {move.full ? (
          <>
            That is more than one lorry holds. Ring <a href="tel:+441632960594">01632 960594</a> and
            we will plan two.
          </>
        ) : (
          "Every piece is drawn by its volume. Tap one in the van to take it out again."
        )}
      </p>
    </div>
  );
}
