import { Check, Undo2 } from "lucide-react";
import type { KeyboardEvent, PointerEvent } from "react";
import { CardPicture, Stamp } from "./art";
import s from "./dash-board.module.css";
import { type Card, people } from "./data";

export function Avatar({ who }: { who: string }) {
  const person = people.find((p) => p.id === who);
  return (
    <span className={s.avatar} data-who={who} aria-hidden="true">
      {person?.initials}
    </span>
  );
}

type Props = {
  card: Card;
  done: boolean;
  /** "gap" while the card is in the hand, "keys" while the keyboard carries it. */
  held?: "gap" | "keys";
  /** Just finished: "near" when dropped by hand, "far" while it still has to fly there. */
  fresh?: "near" | "far";
  quiet: boolean;
  onHold: (e: PointerEvent<HTMLElement>) => void;
  onLift: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  onBlur: () => void;
  onFinish: () => void;
};

export function CardItem({ card, done, held, fresh, quiet, ...on }: Props) {
  const [ready, all] = done ? [card.steps[1], card.steps[1]] : card.steps;
  const name = people.find((p) => p.id === card.who)?.name;
  return (
    <li
      className={s.card}
      data-card={card.id}
      data-held={held}
      data-fresh={fresh}
      data-quiet={quiet || undefined}
      onPointerDown={on.onHold}
    >
      <div className={s.face}>
        {card.picture && <CardPicture name={card.picture} />}
        <div className={s.top}>
          <span className={s.tag} data-tag={card.tag}>
            {card.tag}
          </span>
          <button
            type="button"
            className={s.finish}
            aria-label={done ? `Not done after all: ${card.title}` : `Mark as done: ${card.title}`}
            onClick={on.onFinish}
          >
            <span>{done ? <Undo2 aria-hidden="true" /> : <Check aria-hidden="true" />}</span>
          </button>
        </div>
        <h3 className={s.title}>
          {/* The button covers the card. Space and arrow keys carry it, see the hint on the board. */}
          <button
            type="button"
            className={s.grab}
            aria-describedby="board-hint"
            aria-roledescription="movable card"
            aria-pressed={held === "keys"}
            onClick={(e) => e.detail === 0 && on.onLift()}
            onKeyDown={on.onKeyDown}
            onBlur={on.onBlur}
          >
            {card.title}
          </button>
        </h3>
        {card.note && <p className={s.cardNote}>{card.note}</p>}
        {!done && (
          <div className={s.steps}>
            <span>Steps</span>
            <span>
              {ready} of {all}
            </span>
            <i aria-hidden="true">
              <b style={{ transform: `scaleX(${ready / all})` }} />
            </i>
          </div>
        )}
        <div className={s.foot}>
          <Avatar who={card.who} />
          <span>{name}</span>
          <span className={s.due}>{done ? `Done, was due ${card.due}` : card.due}</span>
        </div>
        {done && <Stamp />}
      </div>
    </li>
  );
}
