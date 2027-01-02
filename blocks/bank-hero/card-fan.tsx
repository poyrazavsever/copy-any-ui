"use client";

import { useEffect, useRef } from "react";
import styles from "./bank-hero.module.css";
import { CardFace, CardMarks } from "./card-face";
import { type CardId, cards } from "./cards";
import { between, type Fan, firstFan, type Pose, poseOf, toClosed, toTransform } from "./poses";

const TRAVEL = 1000;
const LEAN = { x: 13, y: -17 };
const EDGE = [1, 2, 3, 4, 5, 6];

type Trip = { from: Pose; to: Pose; side: number; start: number };

const handTransform = (x: number, y: number) =>
  `rotateX(${(LEAN.x + x).toFixed(3)}deg) rotateY(${(LEAN.y + y).toFixed(3)}deg) rotateZ(5deg)`;
const shineTransform = (turn: number, lean: number) =>
  `translateX(${(turn * 0.9 + lean * 2.2).toFixed(2)}%)`;

const firstPoses = Object.fromEntries(
  cards.map((card) => [card.id, poseOf(firstFan, card.id)]),
) as Record<CardId, Pose>;

/** Three thick cards in a fan. Each card is a label for its radio button in the picker. */
export function CardFan({ fan }: { fan: Fan }) {
  const stage = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const cardEls = useRef(new Map<CardId, HTMLElement>());
  const shineEls = useRef(new Map<CardId, HTMLElement>());
  const poses = useRef({ ...firstPoses });
  const shownFan = useRef(firstFan);
  const travel = useRef<(next: Fan) => void>(() => {});

  // One loop moves the cards and the lean, and sleeps as soon as both are at rest.
  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const trips = new Map<CardId, Trip>();
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    let frame = 0;
    let last = 0;

    const draw = () => {
      for (const { id } of cards) {
        const pose = poses.current[id];
        const el = cardEls.current.get(id);
        const shine = shineEls.current.get(id);
        if (el) el.style.transform = toTransform(pose);
        if (shine) shine.style.transform = shineTransform(pose.turn, lean.y);
      }
      if (hand.current) hand.current.style.transform = handTransform(lean.x, lean.y);
    };

    const step = (now: number) => {
      const follow = 1 - Math.exp(-Math.min(50, now - last) / 130);
      last = now;
      lean.x += (lean.toX - lean.x) * follow;
      lean.y += (lean.toY - lean.y) * follow;
      const resting = Math.abs(lean.toX - lean.x) + Math.abs(lean.toY - lean.y) < 0.01;
      for (const [id, trip] of trips) {
        const time = Math.min(1, Math.max(0, (now - trip.start) / TRAVEL));
        poses.current[id] = between(trip.from, trip.to, time, trip.side);
        if (time === 1) trips.delete(id);
      }
      draw();
      frame = trips.size > 0 || !resting ? requestAnimationFrame(step) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    travel.current = (next) => {
      const before = shownFan.current;
      shownFan.current = next;
      if (still.matches) {
        trips.clear();
        for (const { id } of cards) poses.current[id] = poseOf(next, id);
        draw();
        return;
      }
      for (const { id } of cards) {
        const picked = next.pile[0] === id;
        const side = picked ? (before.places[id] === "right" ? 1 : -1) : 0;
        trips.set(id, {
          from: poses.current[id],
          to: poseOf(next, id),
          side,
          start: performance.now(),
        });
      }
      wake();
    };

    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      const box = area.getBoundingClientRect();
      const clamp = (v: number) => Math.min(1, Math.max(-1, v));
      lean.toY = clamp((e.clientX - box.left) / box.width - 0.5) * 18;
      lean.toX = clamp((e.clientY - box.top) / box.height - 0.5) * -12;
      wake();
    };
    const leave = () => {
      lean.toX = 0;
      lean.toY = 0;
      wake();
    };

    area.addEventListener("pointermove", point);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", point);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  useEffect(() => {
    if (fan !== shownFan.current) travel.current(fan);
  }, [fan]);

  return (
    <div ref={stage} className={styles.stage}>
      <div ref={hand} className={styles.hand} style={{ transform: handTransform(0, 0) }}>
        {cards.map((card) => (
          <label
            key={card.id}
            htmlFor={`card-${card.id}`}
            className={styles.card}
            data-card={card.id}
            data-picked={fan.pile[0] === card.id}
            ref={(el) => {
              if (el) cardEls.current.set(card.id, el);
            }}
            style={{ transform: toTransform(firstPoses[card.id]) }}
          >
            <span
              className={styles.deal}
              style={{ "--closed": toClosed(firstPoses[card.id]) } as React.CSSProperties}
            >
              <span className={styles.shadow} />
              {EDGE.map((layer) => (
                <span
                  key={layer}
                  className={styles.edge}
                  style={{ transform: `translateZ(calc(${-0.0055 * layer} * var(--card)))` }}
                />
              ))}
              <span className={styles.face}>
                <CardFace card={card} />
                <span
                  className={styles.shine}
                  ref={(el) => {
                    if (el) shineEls.current.set(card.id, el);
                  }}
                  style={{ transform: shineTransform(firstPoses[card.id].turn, 0) }}
                />
                <CardMarks name={card.name} />
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
