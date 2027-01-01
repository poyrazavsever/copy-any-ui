"use client";

import { ArrowUp, Check } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import s from "./dash-votes.module.css";
import { ME, type Order, stateWords, type Wish } from "./data";
import { Roll } from "./roll";

type Props = {
  wishes: Wish[];
  order: Order;
  most: number;
  open: string | null;
  /** The wish that just got a vote: it passes in front of its neighbour. */
  climber: string | null;
  onOpen: (id: string) => void;
  onVote: (id: string) => void;
};

export function List({ wishes, order, most, open, climber, onOpen, onVote }: Props) {
  const rows = useRef(new Map<string, HTMLLIElement>());
  const before = useRef(new Map<string, number>());
  const running = useRef(new Map<string, Animation>());

  // Every row that changed its place glides there from where it was seen last.
  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = new Map<string, number>();
    for (const [id, row] of rows.current) {
      const top = row.offsetTop;
      now.set(id, top);
      const old = before.current.get(id);
      if (calm || old === undefined || old === top) continue;
      const shift = new DOMMatrix(getComputedStyle(row).transform).m42;
      running.current.get(id)?.cancel();
      const up = id === climber;
      const move = row.animate(
        [
          { transform: `translateY(${old + shift - top}px)` },
          ...(up ? [{ transform: `translateY(${(old + shift - top) * 0.5}px) scale(1.025)` }] : []),
          { transform: "none" },
        ],
        { duration: up ? 720 : 620, easing: "cubic-bezier(0.5, 0, 0.15, 1)" },
      );
      running.current.set(id, move);
    }
    before.current = now;
  });

  return (
    <ol className={s.list}>
      {wishes.map((w) => {
        const mine = w.voters.has(ME);
        const closed = w.state === "done";
        return (
          <li
            key={w.id}
            ref={(el) => {
              if (el) rows.current.set(w.id, el);
              else rows.current.delete(w.id);
            }}
            data-open={w.id === open}
            data-climber={w.id === climber}
          >
            <button
              type="button"
              className={s.vote}
              aria-pressed={mine}
              disabled={closed}
              aria-label={`${w.title}: ${w.voters.size} votes. ${closed ? "Done, voting is closed" : mine ? "Take your vote back" : "Vote"}`}
              onClick={() => onVote(w.id)}
            >
              <i style={{ transform: `scaleX(${w.voters.size / most})` }} />
              <strong>
                <Roll>{String(w.voters.size)}</Roll>
              </strong>
              {closed ? (
                <Check aria-hidden="true" />
              ) : mine ? (
                <span>your vote</span>
              ) : (
                <ArrowUp aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className={s.wish}
              aria-pressed={w.id === open}
              onClick={() => onOpen(w.id)}
            >
              <b>{w.title}</b>
              <span>
                {stateWords[w.state]}
                {order === "fast" && `, ${w.week.size} votes this week`}
                {order === "new" && `, ${w.age ? `${w.age} days old` : "new today"}`}
              </span>
            </button>
          </li>
        );
      })}
      {wishes.length === 0 && <li className={s.none}>Nothing here right now.</li>}
    </ol>
  );
}
