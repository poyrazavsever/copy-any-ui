import { type FormEvent, useState } from "react";
import s from "./dash-hiring.module.css";
import {
  byId,
  DAYS,
  first,
  initials,
  type Note,
  noLetter,
  type Person,
  QUESTIONS,
  STAGES,
  type Stage,
  slotId,
  slotText,
  TIMES,
} from "./data";

type Head = {
  person: Person;
  slot?: string;
  onMove: (id: string, to: Stage) => void;
  onNo: (id: string) => void;
};

export function Name({ person, slot, onMove, onNo }: Head) {
  const stage = STAGES.find((st) => st.id === person.stage);
  return (
    <header className={s.name}>
      <h2>{person.name}</h2>
      <p>{person.work}</p>
      <p>{slot ? `Talk on ${slotText(slot)}` : `Can start on ${person.start}`}</p>
      <div>
        {stage?.next && (
          <button
            type="button"
            className={s.main}
            onClick={() => stage.next && onMove(person.id, stage.next)}
          >
            {stage.go}
          </button>
        )}
        {person.stage === "no" ? (
          <button type="button" className={s.main} onClick={() => onMove(person.id, "new")}>
            Put back to new
          </button>
        ) : (
          <button type="button" className={s.plain} onClick={() => onNo(person.id)}>
            Say no
          </button>
        )}
      </div>
    </header>
  );
}

export function Answers({ people }: { people: Person[] }) {
  return (
    <section className={s.answers} data-two={people.length > 1} aria-label="Answers">
      {QUESTIONS.map((q, i) => (
        <section key={q}>
          <h3>{q}</h3>
          {people.map((p) => (
            <p key={p.id}>
              {people.length > 1 && <b>{first(p.name)}</b>}
              {p.answers[i]}
            </p>
          ))}
        </section>
      ))}
    </section>
  );
}

export function Notes({
  person,
  notes,
  onAdd,
}: {
  person: Person;
  notes: Note[];
  onAdd: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  };
  return (
    <section className={s.notes} aria-label="Notes">
      <h3>Notes</h3>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            <b>{n.by}</b> {n.text}
          </li>
        ))}
      </ul>
      <form onSubmit={add}>
        <input
          aria-label={`Note about ${person.name}`}
          placeholder="Write a note"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>
    </section>
  );
}

export function Times({
  person,
  people,
  slots,
  onBook,
}: {
  person: Person;
  people: Person[];
  slots: Record<string, string>;
  onBook: (slot: string) => void;
}) {
  return (
    <section className={s.times} aria-label="Times for a talk">
      <h3>A talk next week</h3>
      <div>
        {DAYS.map((day, d) => (
          <fieldset key={day}>
            <legend>{day.replace(" April", "")}</legend>
            {TIMES.map((time, t) => {
              const slot = slotId(d, t);
              const who = slots[slot];
              const mine = who === person.id;
              const taken = who && !mine ? byId(people, who) : null;
              return (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={mine}
                  disabled={Boolean(taken)}
                  aria-label={`${slotText(slot)}${taken ? `, taken by ${taken.name}` : ""}`}
                  onClick={() => onBook(slot)}
                >
                  {taken ? initials(taken.name) : time}
                </button>
              );
            })}
          </fieldset>
        ))}
      </div>
    </section>
  );
}

export function No({
  person,
  onSend,
  onClose,
}: {
  person: Person;
  onSend: () => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(noLetter(person));
  return (
    <form
      className={s.no}
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSend();
      }}
    >
      <label>
        <h3>A letter to {person.name}</h3>
        <textarea value={text} rows={11} onChange={(e) => setText(e.target.value)} />
      </label>
      <div>
        <button type="submit" className={s.main} disabled={!text.trim()}>
          Send and close
        </button>
        <button type="button" className={s.plain} onClick={onClose}>
          Not now
        </button>
      </div>
    </form>
  );
}
