import s from "./checkout-card.module.css";
import type { Card, Field } from "./order";

/** One place for a character. A new one drops in and is pressed into the plastic. */
function Slot({ value, empty }: { value?: string; empty: string }) {
  return (
    <span className={s.slot} data-empty={!value || undefined}>
      <i key={value ?? "none"}>{value ?? empty}</i>
    </span>
  );
}

const four = [0, 1, 2, 3];

/** The card you type on. Purely a picture: the fields beside it carry the meaning. */
export function PlasticCard({
  card,
  back,
  at,
  onTurn,
}: {
  card: Card;
  back: boolean;
  at: Field | null;
  onTurn: () => void;
}) {
  const name = card.name.trim();
  return (
    <div
      className={s.card}
      data-goes="card"
      data-back={back || undefined}
      onClick={onTurn}
      aria-hidden="true"
    >
      <div className={s.plastic}>
        <div className={s.front}>
          <svg
            aria-hidden="true"
            className={s.print}
            viewBox="0 0 380 240"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="330" cy="20" r="102" fill="#f5b83d" />
            <circle cx="330" cy="20" r="70" fill="#e4532f" />
            <circle cx="330" cy="20" r="38" fill="#fdf6e6" />
          </svg>
          <svg aria-hidden="true" className={s.chip} viewBox="0 0 48 36">
            <rect width="48" height="36" rx="7" fill="#f0d79a" />
            <path
              d="M0 12h15v12H0M48 12H33v12h15M15 12C15 5 18 0 18 0M33 12c0-7-3-12-3-12M15 24c0 7 3 12 3 12M33 24c0 7-3 12-3 12M15 18h18"
              fill="none"
              stroke="#a07c33"
              strokeWidth="1.6"
            />
          </svg>
          <p className={s.number} data-at={at === "number" || undefined}>
            {four.map((g) => (
              <span key={g}>
                {four.map((i) => (
                  <Slot key={i} value={card.number[g * 4 + i]} empty="0" />
                ))}
              </span>
            ))}
          </p>
          <p
            className={s.holder}
            data-at={at === "name" || undefined}
            data-empty={!name || undefined}
          >
            {name || "Your name"}
          </p>
          <p className={s.until} data-at={at === "date" || undefined}>
            {four.map((i) => (
              <span key={i}>
                {i === 2 && <span data-empty={card.date.length < 3 || undefined}>/</span>}
                <Slot value={card.date[i]} empty={i < 2 ? "M" : "Y"} />
              </span>
            ))}
          </p>
        </div>
        <div className={s.rear}>
          <div className={s.stripe} />
          <div className={s.sign}>
            <span data-at={at === "code" || undefined}>
              {[0, 1, 2].map((i) => (
                <Slot key={i} value={card.code[i]} empty="0" />
              ))}
            </span>
          </div>
          <p>Test card. Valid nowhere, good for nothing but trying this page.</p>
        </div>
      </div>
    </div>
  );
}
