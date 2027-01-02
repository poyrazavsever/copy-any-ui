"use client";

import { X } from "lucide-react";
import { type Ref, useState } from "react";
import styles from "./consulting-hero.module.css";
import { phone, type Question } from "./questions";

type Props = { ref: Ref<HTMLDialogElement>; question: Question };

/** The first talk for the picked question: what happens, what to bring, where to write. */
export function TalkDialog({ ref, question }: Props) {
  const [sentTo, setSentTo] = useState("");

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="talk-title"
      onClose={() => setSentTo("")}
    >
      <form method="dialog" className={styles.closeForm}>
        <button type="submit" className={styles.close} aria-label="Close">
          <X aria-hidden="true" size={22} strokeWidth={1.75} />
        </button>
      </form>

      <h2 id="talk-title" className={styles.talkTitle}>
        {question.button}
      </h2>

      <div aria-live="polite">
        {sentTo && (
          <p className={styles.talkText}>
            Thank you. We will write to <strong>{sentTo}</strong> with a few times for the first
            talk. If you would rather speak now, call {phone.label}.
          </p>
        )}
      </div>

      {!sentTo && (
        <>
          <p className={styles.talkText}>{question.talk}</p>
          <p className={styles.talkText}>
            <strong>Worth bringing:</strong> {question.bring}
          </p>
          <form
            className={styles.talkForm}
            onSubmit={(e) => {
              e.preventDefault();
              setSentTo(String(new FormData(e.currentTarget).get("email")));
            }}
          >
            <label htmlFor="talk-email">Your email</label>
            <input
              id="talk-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@firm.example"
              required
            />
            <button type="submit" className={styles.button}>
              Ask for a time
            </button>
          </form>
        </>
      )}
    </dialog>
  );
}
