"use client";

import { useRef, useState } from "react";
import s from "./dash-hiring.module.css";
import {
  people as all,
  notes as before,
  booked,
  byId,
  JOB,
  ME,
  type Note,
  type Person,
  type Stage,
} from "./data";
import { Lists, labelOf } from "./lists";
import { Answers, Name, No, Notes, Times } from "./person";

type Done = { people: Person[]; moved: string; text: string };

export function Hiring() {
  const [people, setPeople] = useState<Person[]>(all);
  const [notes, setNotes] = useState<Note[]>(before);
  const [slots, setSlots] = useState<Record<string, string>>(booked);
  const [open, setOpen] = useState("gn");
  const [other, setOther] = useState<string | null>(null);
  const [no, setNo] = useState<string | null>(null);
  const [done, setDone] = useState<Done[]>([]);
  const [moved, setMoved] = useState<string | null>(null);
  const lists = useRef<HTMLElement>(null);
  const desk = useRef<HTMLDivElement>(null);

  const person = byId(people, open);
  const second = other ? byId(people, other) : null;
  const slotOf = (id: string) => Object.keys(slots).find((k) => slots[k] === id);

  const show = (el: HTMLElement | null) => {
    if (!matchMedia("(max-width: 1000px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };
  const pick = (id: string) => {
    setNo(null);
    setOpen(id);
    if (id === other) setOther(null);
    show(desk.current);
  };
  /** Moved people join the end of their new list. */
  const move = (id: string, to: Stage) => {
    const who = byId(people, id);
    setDone((d) => [...d, { people, moved: id, text: `${who.name}: ${labelOf(to)}` }]);
    setMoved(id);
    setPeople([...people.filter((p) => p.id !== id), { ...who, stage: to }]);
    setNo(null);
    if (to === "no")
      setSlots((now) => Object.fromEntries(Object.entries(now).filter(([, p]) => p !== id)));
    show(lists.current);
  };
  const last = done.at(-1);
  const undo = () => {
    if (!last) return;
    setMoved(last.moved);
    setPeople(last.people);
    setDone((d) => d.slice(0, -1));
  };
  const book = (slot: string) =>
    setSlots((now) => {
      const rest = Object.fromEntries(Object.entries(now).filter(([, p]) => p !== open));
      return now[slot] === open ? rest : { ...rest, [slot]: open };
    });
  const head = { onMove: move, onNo: setNo };

  return (
    <div className={s.page}>
      <header className={s.top}>
        <h1>{JOB}</h1>
        <p>Harefoot Bicycles. {people.length} people, open until 30 April</p>
        <p role="status" className={s.said}>
          {last && (
            <>
              {last.text}{" "}
              <button type="button" onClick={undo}>
                Undo
              </button>
            </>
          )}
        </p>
      </header>

      <Lists people={people} open={open} other={other} moved={moved} onOpen={pick} box={lists} />

      <div className={s.desk} ref={desk}>
        {no ? (
          <No
            key={no}
            person={byId(people, no)}
            onSend={() => move(no, "no")}
            onClose={() => setNo(null)}
          />
        ) : (
          <>
            <div className={s.names}>
              <Name person={person} slot={slotOf(open)} {...head} />
              {second && <Name person={second} slot={slotOf(second.id)} {...head} />}
              <label className={s.beside}>
                <span>{second ? "Side by side with" : "Put side by side with"}</span>
                <select value={other ?? ""} onChange={(e) => setOther(e.target.value || null)}>
                  <option value="">nobody</option>
                  {all
                    .filter((p) => p.id !== open)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <Answers people={second ? [person, second] : [person]} />
            {!second && (
              <div className={s.team}>
                <Times person={person} people={people} slots={slots} onBook={book} />
                <Notes
                  key={open}
                  person={person}
                  notes={notes.filter((n) => n.person === open)}
                  onAdd={(text) =>
                    setNotes((n) => [...n, { id: n.length + 1, person: open, by: ME, text }])
                  }
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
