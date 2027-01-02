import { type FormEvent, type PointerEvent, useState } from "react";
import styles from "./inbox-hero.module.css";
import { type Letter, type Place, people } from "./letters";

type Props = {
  letter: Letter;
  place: Place;
  open: boolean;
  /** place in the opening deal, only until the first touch */
  deal?: number;
  nodeRef: (node: HTMLLIElement) => () => void;
  onToggle: () => void;
  onMove: (to: Place) => void;
  onGrab: (e: PointerEvent<HTMLButtonElement>) => void;
};

export function LetterCard(props: Props) {
  const { letter, place, open, deal, nodeRef, onToggle, onMove, onGrab } = props;
  const [replying, setReplying] = useState(false);

  const send = (e: FormEvent) => {
    e.preventDefault();
    onMove("answered");
  };

  return (
    <li
      ref={nodeRef}
      className={styles.letter}
      data-letter={letter.id}
      data-waiting={place === "new"}
      data-deal={deal}
    >
      <button
        type="button"
        className={styles.head}
        aria-expanded={open}
        onClick={onToggle}
        onPointerDown={onGrab}
      >
        <span className={styles.from}>{letter.from}</span>
        <span className={styles.minutes}>{letter.minutes} min</span>
        <span className={styles.subject}>{letter.subject}</span>
      </button>

      {open && !replying && (
        <div className={styles.body}>
          <p>{letter.text}</p>
          <div className={styles.actions}>
            {people
              .filter((p) => p.id !== place)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={styles.solid}
                  onClick={() => onMove(p.id)}
                >
                  To {p.name}
                </button>
              ))}
            <button type="button" className={styles.quiet} onClick={() => setReplying(true)}>
              Answer
            </button>
            <button type="button" className={styles.quiet} onClick={() => onMove("tomorrow")}>
              Tomorrow
            </button>
          </div>
        </div>
      )}

      {open && replying && (
        <form className={styles.body} onSubmit={send}>
          <textarea
            // biome-ignore lint/a11y/noAutofocus: the field replaces the button that was just pressed
            autoFocus
            rows={2}
            required
            aria-label={`Your answer to ${letter.from}`}
            defaultValue={letter.reply}
          />
          <div className={styles.actions}>
            <button type="submit" className={styles.solid}>
              Send answer
            </button>
            <button type="button" className={styles.quiet} onClick={() => setReplying(false)}>
              Back
            </button>
          </div>
        </form>
      )}
    </li>
  );
}
