"use client";

import { Laptop, Monitor, Smartphone, Tablet } from "lucide-react";
import { type FormEvent, useState } from "react";
import { events, places, type Quiet, type Wire, wire } from "./lines";
import s from "./settings-switchboard.module.css";

export function Table({
  on,
  change,
}: {
  on: Set<Wire>;
  change: (cut: Wire | null, add: Wire | null) => void;
}) {
  return (
    <div className={s.sheet}>
      <table>
        <caption>Where you hear about each event</caption>
        <thead>
          <tr>
            <th scope="col">Event</th>
            {places.map((p) => (
              <th key={p.name} scope="col">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {events.map((ev, e) => (
            <tr key={ev.name}>
              <th scope="row">{ev.name}</th>
              {places.map((pl, p) => {
                const id = wire(e, p);
                return (
                  <td key={pl.name}>
                    <label className={s.tick} data-cord={e % 5}>
                      <input
                        type="checkbox"
                        checked={on.has(id)}
                        onChange={() => (on.has(id) ? change(id, null) : change(null, id))}
                        aria-label={`${ev.name}, ${pl.name}`}
                      />
                    </label>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** Length of the night in words; a start later than the end runs over midnight. */
export const span = (from: string, until: string) => {
  const all = (minutes(until) - minutes(from) + 1440) % 1440 || 1440;
  const h = Math.floor(all / 60);
  const m = all % 60;
  return [h && `${h} ${h === 1 ? "hour" : "hours"}`, m && `${m} minutes`].filter(Boolean).join(" ");
};

const week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function QuietHours({ quiet, set }: { quiet: Quiet; set: (q: Quiet) => void }) {
  const a = (minutes(quiet.from) / 1440) * 100;
  const b = (minutes(quiet.until) / 1440) * 100;
  const parts = a < b ? [[a, b]] : [[a, 100], ...(b > 0 ? [[0, b]] : [])];
  return (
    <div className={s.form}>
      <div className={s.night}>
        <div className={s.day} aria-hidden="true">
          {parts.map(([l, r]) => (
            <i key={l} style={{ left: `${l}%`, width: `${r - l}%` }} />
          ))}
        </div>
        <ol aria-hidden="true">
          {["0:00", "6:00", "12:00", "18:00", "24:00"].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </div>
      <div className={s.pair}>
        <label>
          From
          <input
            type="time"
            value={quiet.from}
            onChange={(e) => e.target.value && set({ ...quiet, from: e.target.value })}
          />
        </label>
        <label>
          Until
          <input
            type="time"
            value={quiet.until}
            onChange={(e) => e.target.value && set({ ...quiet, until: e.target.value })}
          />
        </label>
        <p>
          {span(quiet.from, quiet.until)} without your phone and desktop. Email and the digest make
          no sound, so they stay connected.
        </p>
      </div>
      <fieldset className={s.days}>
        <legend>Nights that start on</legend>
        {week.map((d, i) => (
          <label key={d}>
            <input
              type="checkbox"
              checked={quiet.days[i]}
              onChange={() => set({ ...quiet, days: quiet.days.map((v, k) => (k === i ? !v : v)) })}
              aria-label={d}
            />
            <span aria-hidden="true">{d.slice(0, 2)}</span>
          </label>
        ))}
      </fieldset>
      <label className={s.wideField}>
        May still ring
        <select
          value={quiet.pass}
          onChange={(e) => set({ ...quiet, pass: Number(e.target.value) })}
        >
          <option value={-1}>Nothing</option>
          {events.map((ev, i) => (
            <option key={ev.name} value={i}>
              {ev.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export type Person = { name: string; role: string; zone: string };

export function Profile({ person, save }: { person: Person; save: (p: Person) => void }) {
  const [draft, setDraft] = useState(person);
  const same = JSON.stringify(draft) === JSON.stringify(person);
  const bare = !draft.name.trim();
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!bare) save({ ...draft, name: draft.name.trim() });
  };
  return (
    <form className={s.form} onSubmit={send}>
      <label className={s.wideField}>
        Name
        <input
          value={draft.name}
          autoComplete="name"
          aria-invalid={bare}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </label>
      <label className={s.wideField}>
        What you do
        <input
          value={draft.role}
          autoComplete="organization-title"
          onChange={(e) => setDraft({ ...draft, role: e.target.value })}
        />
      </label>
      <label className={s.wideField}>
        Time zone
        <select value={draft.zone} onChange={(e) => setDraft({ ...draft, zone: e.target.value })}>
          <option>Lisbon, London</option>
          <option>Amsterdam, Berlin, Rome</option>
          <option>Athens, Helsinki</option>
          <option>Istanbul</option>
        </select>
      </label>
      <button type="submit" className={s.main} disabled={same || bare}>
        {bare ? "A name is needed" : same ? "Saved" : "Save changes"}
      </button>
    </form>
  );
}

const devices = [
  { id: 1, icon: Laptop, name: "Laptop in Utrecht", when: "This device" },
  { id: 2, icon: Smartphone, name: "Phone in Utrecht", when: "20 minutes ago" },
  { id: 3, icon: Monitor, name: "Office desktop in Rotterdam", when: "Yesterday, 17:42" },
  { id: 4, icon: Tablet, name: "Tablet in Ghent", when: "3 weeks ago" },
];

export function Sessions() {
  const [open, setOpen] = useState([1, 2, 3, 4]);
  return (
    <div className={s.form}>
      <ul className={s.devices}>
        {devices
          .filter((d) => open.includes(d.id))
          .map((d) => (
            <li key={d.id}>
              <d.icon aria-hidden="true" />
              <p>
                <b>{d.name}</b>
                {d.when}
              </p>
              {d.id > 1 && (
                <button
                  type="button"
                  className={s.plain}
                  aria-label={`Sign out ${d.name}`}
                  onClick={() => setOpen(open.filter((o) => o !== d.id))}
                >
                  Sign out
                </button>
              )}
            </li>
          ))}
      </ul>
      {open.length > 1 ? (
        <button type="button" className={s.main} onClick={() => setOpen([1])}>
          Sign out all others
        </button>
      ) : (
        <p role="status">You are only signed in here.</p>
      )}
    </div>
  );
}

export function Danger() {
  const [word, setWord] = useState("");
  const [gone, setGone] = useState(false);
  if (gone)
    return (
      <div className={s.form}>
        <p role="status">
          Your account will be deleted in 14 days. Until then you can change your mind.
        </p>
        <button
          type="button"
          className={s.main}
          onClick={() => {
            setGone(false);
            setWord("");
          }}
        >
          Keep my account
        </button>
      </div>
    );
  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (word.trim().toLowerCase() === "goodbye") setGone(true);
      }}
    >
      <p>
        Deleting your account removes your messages, files and tasks for everybody in the team. You
        have 14 days to change your mind.
      </p>
      <label className={s.wideField}>
        Type “goodbye” to go on
        <input value={word} autoComplete="off" onChange={(e) => setWord(e.target.value)} />
      </label>
      <button
        type="submit"
        className={`${s.main} ${s.risk}`}
        disabled={word.trim().toLowerCase() !== "goodbye"}
      >
        Delete my account
      </button>
    </form>
  );
}
