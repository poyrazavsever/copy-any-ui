"use client";

import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { type FormEvent, useCallback, useRef, useState } from "react";
import s from "./dash-parcel.module.css";
import { arrival, type Parcel, parcels, places } from "./data";
import { CityMap } from "./map";
import { along, KM, lines } from "./path";

type Live = { minutes: number; km: string; doors: number; near: string; share: number };

function live(p: Parcel, share: number): Live {
  const line = lines[p.id];
  const { x, y } = along(line, share * line.length);
  const near = places
    .filter((q) => q.kind !== "water")
    .reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a));
  return {
    minutes: Math.round((1 - share) * p.minutes),
    km: ((1 - share) * line.length * KM).toFixed(1),
    doors: p.stops.filter((k) => k > share).length,
    near: near.name,
    share,
  };
}

const groups = [
  { name: "On the way", list: parcels.filter((p) => !p.done) },
  { name: "Delivered", list: parcels.filter((p) => p.done) },
];
const status = (p: Parcel) => (p.done ? "Delivered" : p.leaves ? "Packed" : "In transit");

export function Desk() {
  const [tab, setTab] = useState(0);
  const [parcel, setParcel] = useState(parcels[1]);
  const [run, setRun] = useState(0);
  const [now, setNow] = useState(() => live(parcels[1], parcels[1].at));
  const [notes, setNotes] = useState<Record<string, string>>({});
  const panel = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const drive = useCallback(
    (share: number) => {
      // The bar moves every frame; the figures only render when one of them changes.
      bar.current?.style.setProperty("--share", share.toFixed(4));
      const next = live(parcel, share);
      setNow((old) =>
        old.minutes === next.minutes &&
        old.km === next.km &&
        old.doors === next.doors &&
        old.near === next.near
          ? old
          : next,
      );
    },
    [parcel],
  );
  const pick = (p: Parcel) => {
    setParcel(p);
    if (p.id === parcel.id) setRun(run + 1);
    // Below the map on small screens: go up and watch it fly.
    if (panel.current && getComputedStyle(panel.current).display === "contents") {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
  };

  const total = `${(lines[parcel.id].length * KM).toFixed(1)} km`;
  const headline = parcel.done
    ? `Delivered ${parcel.done}`
    : parcel.leaves
      ? `Leaves ${parcel.leaves}`
      : now.minutes
        ? `${now.minutes} min`
        : "At the door";
  const facts = parcel.done
    ? [
        ["Left", parcel.left ?? ""],
        ["Route", total],
        ["Took", `${parcel.minutes} min`],
      ]
    : [
        ["Near", now.near],
        ["To go", `${now.km} km`],
        ["Doors before yours", String(now.doors)],
      ];

  return (
    <div className={s.desk}>
      <CityMap parcel={parcel} run={run} panel={panel} strip={strip} onDrive={drive} />

      <div ref={panel} className={s.panel}>
        <header className={s.head}>
          <h1>Parcels</h1>
          <fieldset className={s.tabs}>
            <legend className={s.srOnly}>Show</legend>
            {groups.map((g, i) => (
              <label key={g.name}>
                <input
                  type="radio"
                  name="parcel-tab"
                  className={s.srOnly}
                  checked={i === tab}
                  onChange={() => {
                    setTab(i);
                    pick(g.list[i ? 0 : 1]);
                  }}
                />
                <span>{g.name}</span>
              </label>
            ))}
          </fieldset>
        </header>
        <ul className={s.list}>
          {groups[tab].list.map((p) => {
            const open = p.id === parcel.id;
            return (
              <li key={p.id} className={s.card} data-open={open || undefined}>
                <button
                  type="button"
                  className={s.row}
                  aria-expanded={open}
                  aria-controls={`parcel-${p.id}`}
                  onClick={() => pick(p)}
                >
                  <span className={s.trip}>
                    {p.from}
                    <ArrowRight aria-label="to" />
                    {p.to}
                  </span>
                  <span className={s.code}>{p.code}</span>
                  <span className={s.tag} data-is={status(p)}>
                    {status(p)}
                  </span>
                </button>
                <div id={`parcel-${p.id}`} className={s.fold} inert={!open}>
                  <div>
                    <div className={s.bar} ref={open ? bar : undefined}>
                      <i />
                    </div>
                    <dl className={s.facts}>
                      <div>
                        <dt>Sender</dt>
                        <dd>{p.sender}</dd>
                      </div>
                      <div>
                        <dt>Weight</dt>
                        <dd>{p.weight}</dd>
                      </div>
                    </dl>
                    <Courier
                      parcel={p}
                      note={notes[p.id]}
                      onNote={(text) => setNotes({ ...notes, [p.id]: text })}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <section ref={strip} className={s.strip} aria-label="Where it is now">
        <div className={s.eta}>
          <strong>{headline}</strong>
          <span>
            {parcel.done || parcel.leaves ? "" : `${arrival(parcel)} at `}
            {parcel.street}
          </span>
        </div>
        <dl className={s.now}>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          className={s.again}
          disabled={!!parcel.leaves}
          onClick={() => setRun(run + 1)}
        >
          <RotateCcw aria-hidden="true" />
          <span>Drive it again</span>
        </button>
      </section>
    </div>
  );
}

function Courier({
  parcel,
  note,
  onNote,
}: {
  parcel: Parcel;
  note?: string;
  onNote: (text: string) => void;
}) {
  const [write, setWrite] = useState(false);
  const [name, last] = parcel.courier.split(" ");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("note") ?? "").trim();
    if (!text) return;
    onNote(text);
    setWrite(false);
  };
  return (
    <div className={s.courier}>
      <span className={s.face} aria-hidden="true">
        {name[0]}
        {last[0]}
      </span>
      {write ? (
        <form onSubmit={send}>
          <input
            name="note"
            aria-label={`Note for ${name}`}
            placeholder="Leave it by the bikes"
            maxLength={80}
            defaultValue={note}
            // biome-ignore lint/a11y/noAutofocus: the field opens on request
            autoFocus
            onKeyDown={(e) => e.key === "Escape" && setWrite(false)}
          />
          <button type="submit" aria-label="Send the note">
            <Check aria-hidden="true" />
          </button>
        </form>
      ) : (
        <>
          <p aria-live="polite">
            <b>{parcel.courier}</b>
            <span>{note ? `Has your note: ${note}` : "Courier"}</span>
          </p>
          {!parcel.done && (
            <button type="button" onClick={() => setWrite(true)}>
              {note ? "Change" : "Leave a note"}
            </button>
          )}
        </>
      )}
    </div>
  );
}
