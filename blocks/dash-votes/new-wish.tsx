"use client";

import { useEffect, useRef, useState } from "react";
import s from "./dash-votes.module.css";
import { alike, ME, type Wish } from "./data";

type Props = {
  wishes: Wish[];
  onVote: (id: string) => void;
  onSave: (title: string, more: string) => void;
  onClose: () => void;
};

export function NewWish({ wishes, onVote, onSave, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [more, setMore] = useState("");
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => field.current?.focus({ preventScroll: true }), []);
  const near = alike(
    title,
    wishes.filter((w) => w.state !== "done"),
  ).slice(0, 3);

  return (
    <form
      className={s.write}
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim().length > 3) onSave(title.trim(), more.trim());
      }}
    >
      <h2>Write a wish</h2>
      <label>
        What should it do?
        <input
          ref={field}
          value={title}
          maxLength={60}
          placeholder="Search in my pictures"
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <div className={s.near} aria-live="polite">
        {near.length > 0 && (
          <>
            <h3>Somebody may have asked already</h3>
            <ul>
              {near.map((w) => (
                <li key={w.id}>
                  <p>
                    <b>{w.title}</b>
                    <span>{w.voters.size} votes</span>
                  </p>
                  <button type="button" onClick={() => onVote(w.id)}>
                    {w.voters.has(ME) ? "You voted, show it" : "Vote for this"}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <label>
        When do you need it?
        <textarea rows={3} value={more} onChange={(e) => setMore(e.target.value)} />
      </label>
      <div>
        <button type="submit" className={s.strong} disabled={title.trim().length < 4}>
          Add the wish
        </button>
        <button type="button" onClick={onClose}>
          Leave it
        </button>
      </div>
    </form>
  );
}
