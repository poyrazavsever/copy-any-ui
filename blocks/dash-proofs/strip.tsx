import { useState } from "react";
import s from "./dash-proofs.module.css";
import { EXTRA, INCLUDED, pictureOf } from "./data";
import { Photo } from "./photo";
import type { Choice } from "./use-choice";

const many = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** The twelve frames that belong to the order, and the extra ones behind them. */
export function Strip({
  choice,
  sent,
  onSent,
  onOpen,
  at,
}: {
  choice: Choice;
  sent: boolean;
  onSent: (sent: boolean) => void;
  onOpen: (id: string) => void;
  at: string | null;
}) {
  const [asks, setAsks] = useState(false);
  const { slots, count, extra, cost } = choice;
  const open = INCLUDED - Math.min(count, INCLUDED);
  const asking = asks && open > 0 && !sent;

  const text = sent
    ? `Sent with ${many(count, "picture")}${cost ? ` and £${cost} extra` : ""}. Thank you.`
    : asking
      ? count
        ? `${many(open, "frame")} ${open === 1 ? "is" : "are"} still empty.`
        : "Choose a picture first."
      : extra
        ? `${many(extra, "extra picture")} at £${EXTRA} each`
        : open
          ? `${many(open, "frame")} to fill, all included`
          : `All included. One more costs £${EXTRA}.`;

  return (
    <footer className={s.strip}>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a row that scrolls must be reachable */}
      <ol tabIndex={0} aria-label="Your choice">
        {slots.map((id, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: a frame is its place in the row
            key={i}
            data-slot={id ?? undefined}
            data-extra={i >= INCLUDED}
            data-at={id !== null && id === at}
          >
            {id ? (
              <button
                type="button"
                aria-label={`Open ${id}, ${pictureOf(id).title}`}
                onClick={() => onOpen(id)}
              >
                <Photo picture={pictureOf(id)} still />
              </button>
            ) : (
              <span className={s.hidden}>Empty frame</span>
            )}
          </li>
        ))}
      </ol>
      <div className={s.sum}>
        <p>
          <b>
            {count} of {INCLUDED}
          </b>
          {cost > 0 && <b className={s.cost}>+ £{cost}</b>}
        </p>
        <p role="status">{text}</p>
      </div>
      <button
        type="button"
        className={s.send}
        data-quiet={sent}
        onClick={() => {
          if (sent) onSent(false);
          else if (!count || (open && !asks)) setAsks(true);
          else onSent(true);
          if (sent || asks) setAsks(false);
        }}
      >
        {sent ? "Change it" : asking && count ? "Send anyway" : "Send choice"}
      </button>
    </footer>
  );
}
