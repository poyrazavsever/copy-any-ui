import { X } from "lucide-react";
import { useState } from "react";
import s from "./dash-course.module.css";
import { clock, type Note } from "./data";

export function Notes({
  notes,
  time,
  onAdd,
  onRemove,
  onJump,
}: {
  notes: Note[];
  time: number;
  onAdd: (text: string) => void;
  onRemove: (id: number) => void;
  onJump: (at: number) => void;
}) {
  const [text, setText] = useState("");
  return (
    <section className={s.notes}>
      <h2>Your notes</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAdd(text.trim());
          setText("");
        }}
      >
        <input
          aria-label={`Note at ${clock(time)}`}
          placeholder={`Write a note at ${clock(time)}`}
          maxLength={90}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={!text.trim()}>
          Save
        </button>
      </form>
      {notes.length > 0 ? (
        <ul>
          {[...notes]
            .sort((a, b) => a.at - b.at)
            .map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => onJump(n.at)}>
                  <b>{clock(n.at)}</b>
                  <span>{n.text}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Remove the note: ${n.text}`}
                  onClick={() => onRemove(n.id)}
                >
                  <X aria-hidden />
                </button>
              </li>
            ))}
        </ul>
      ) : (
        <p>No notes for this lesson yet.</p>
      )}
    </section>
  );
}
