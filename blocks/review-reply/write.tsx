"use client";

import { type FormEvent, useRef, useState } from "react";
import { type Note, owner, type Topic, topics } from "./notes";
import s from "./review-reply.module.css";

const SCORES = [
  { value: 1, label: "Very unhappy" },
  { value: 2, label: "Unhappy" },
  { value: 3, label: "It was all right" },
  { value: 4, label: "Happy" },
  { value: 5, label: "Very happy" },
];

export function Write({ onSend }: { onSend: (note: Omit<Note, "id">) => void }) {
  const [text, setText] = useState("");
  const [score, setScore] = useState(0);
  const [about, setAbout] = useState<Topic[]>([]);
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const wrong = {
    text: tried && text.trim().length < 3,
    score: tried && !score,
    name: tried && !name.trim(),
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const missing =
      text.trim().length < 3 ? "text" : !score ? "score" : !name.trim() ? "name" : null;
    if (missing) {
      setTried(true);
      form.current?.querySelector<HTMLElement>(`[name="review-reply-${missing}"]`)?.focus();
      return;
    }
    onSend({ text: text.trim(), score, topics: about, name: name.trim(), month: "" });
    setText("");
    setScore(0);
    setAbout([]);
    setName("");
    setTried(false);
  };

  return (
    <div className={s.write}>
      <div className={s.invite}>
        <h3>Now you</h3>
        <p>Happy or not, write it as you would say it. {owner} reads every note and answers.</p>
      </div>
      <form className={s.form} noValidate onSubmit={submit} ref={form}>
        <label className={s.field}>
          <span>What happened?</span>
          <textarea
            aria-describedby={wrong.text ? "review-reply-text-error" : undefined}
            aria-invalid={wrong.text}
            maxLength={400}
            name="review-reply-text"
            onChange={(e) => setText(e.target.value)}
            rows={3}
            value={text}
          />
        </label>
        {wrong.text && (
          <p className={s.error} id="review-reply-text-error">
            A few words are enough.
          </p>
        )}

        <fieldset aria-describedby={wrong.score ? "review-reply-score-error" : undefined}>
          <legend>
            How do you feel about it?{" "}
            <span className={s.feeling}>{SCORES.find((o) => o.value === score)?.label}</span>
          </legend>
          <div className={s.scores}>
            {SCORES.map((option) => (
              <label data-on={option.value <= score || undefined} key={option.value}>
                <input
                  aria-label={`${option.value} of 5, ${option.label}`}
                  checked={score === option.value}
                  name="review-reply-score"
                  onChange={() => setScore(option.value)}
                  type="radio"
                />
                <span aria-hidden="true">{option.value}</span>
              </label>
            ))}
          </div>
          {wrong.score && (
            <p className={s.error} id="review-reply-score-error">
              Pick a step from 1 to 5.
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend>What is it about?</legend>
          <div className={s.about}>
            {topics.map((topic) => (
              <label key={topic}>
                <input
                  checked={about.includes(topic)}
                  onChange={() =>
                    setAbout((list) =>
                      list.includes(topic) ? list.filter((t) => t !== topic) : [...list, topic],
                    )
                  }
                  type="checkbox"
                />
                <span>{topic}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.sign}>
          <div>
            <label className={s.field}>
              <span>Your first name</span>
              <input
                aria-describedby={wrong.name ? "review-reply-name-error" : undefined}
                aria-invalid={wrong.name}
                autoComplete="given-name"
                maxLength={30}
                name="review-reply-name"
                onChange={(e) => setName(e.target.value)}
                type="text"
                value={name}
              />
            </label>
            {wrong.name && (
              <p className={s.error} id="review-reply-name-error">
                So that {owner} knows whom to answer.
              </p>
            )}
          </div>
          <button className={s.send} type="submit">
            Pin it up
          </button>
        </div>
      </form>
    </div>
  );
}
