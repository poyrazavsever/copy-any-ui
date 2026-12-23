"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./impact.module.css";
import { type Face, topics } from "./topics";

const SLOTS = topics[0].faces.map((_, i) => i);
/** Order in which the tiles turn: a wave from the top left corner. */
const WAVE = [0, 1, 3, 1.6, 2.6, 4, 3.6, 4.8];

function FaceView({ face, hidden }: { face: Face; hidden?: boolean }) {
  if (face.kind === "photo")
    return (
      // biome-ignore lint/performance/noImgElement: small static webp, no optimisation needed
      <img
        className={s.photo}
        src={`/sections/impact/${face.src}.webp`}
        alt={hidden ? "" : face.alt}
        draggable={false}
      />
    );
  return (
    <span className={s.number} data-solid={face.solid || undefined}>
      <strong>{face.value}</strong>
      <span>{face.label}</span>
    </span>
  );
}

/**
 * One tile of the board. Like a real split board it can only turn forwards, one card at a time,
 * so going from the first topic to the last passes through the one between, a little faster.
 */
function Tile({ slot, target }: { slot: number; target: number }) {
  const [card, setCard] = useState({ now: target, before: target });
  const root = useRef<HTMLLIElement>(null);
  const goal = useRef(target);
  const [started, setStarted] = useState(false);

  useLayoutEffect(() => {
    goal.current = target;
  }, [target]);

  // First step after a pause that depends on the place in the wave. Later steps follow on finish.
  useEffect(() => {
    if (started || card.now === target) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCard({ now: target, before: target });
      return;
    }
    const id = setTimeout(() => {
      setStarted(true);
      setCard((c) => ({ now: (c.now + 1) % topics.length, before: c.now }));
    }, WAVE[slot] * 85);
    return () => clearTimeout(id);
  }, [target, card.now, slot, started]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || card.now === card.before) return;
    const more = card.now !== goal.current;
    const half = more ? 130 : 210;
    const get = (n: string) => el.querySelector<HTMLElement>(`[data-part="${n}"]`);
    const fall = get("fall")?.animate(
      [
        { transform: "perspective(900px) rotateX(0deg)", filter: "brightness(1)" },
        { transform: "perspective(900px) rotateX(-90deg)", filter: "brightness(0.6)" },
      ],
      { duration: half, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)", fill: "both" },
    );
    const land = get("land")?.animate(
      [
        {
          transform: "perspective(900px) rotateX(90deg)",
          filter: "brightness(1.25)",
          easing: "cubic-bezier(0.2, 0.5, 0.5, 1)",
        },
        {
          transform: "perspective(900px) rotateX(0deg)",
          filter: "brightness(1)",
          offset: more ? 1 : 0.55,
          easing: "ease-out",
        },
        ...(more
          ? []
          : [
              { transform: "perspective(900px) rotateX(9deg)", offset: 0.74, easing: "ease-in" },
              { transform: "perspective(900px) rotateX(0deg)", filter: "brightness(1)" },
            ]),
      ],
      { duration: more ? half : half * 1.9, delay: half, fill: "both" },
    );
    if (land)
      land.onfinish = () => {
        setCard((c) =>
          c.now === goal.current
            ? { now: c.now, before: c.now }
            : { now: (c.now + 1) % topics.length, before: c.now },
        );
        if (card.now === goal.current) setStarted(false);
      };
    return () => {
      fall?.cancel();
      land?.cancel();
    };
  }, [card]);

  const now = topics[card.now].faces[slot];
  const before = topics[card.before].faces[slot];
  const turning = card.now !== card.before;

  return (
    <li ref={root} className={s.tile} style={{ "--slot": slot } as CSSProperties}>
      <div className={s.card}>
        <FaceView face={now} />
      </div>
      {turning && (
        <div aria-hidden="true">
          <div className={`${s.card} ${s.lower}`}>
            <FaceView face={before} hidden />
          </div>
          <div className={`${s.card} ${s.upper}`} data-part="fall">
            <FaceView face={before} hidden />
          </div>
          <div className={`${s.card} ${s.lower}`} data-part="land">
            <FaceView face={now} hidden />
          </div>
        </div>
      )}
    </li>
  );
}

export function FlipBoard({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (topic + step + topics.length) % topics.length;
    setTopic(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={s.layout}>
      <div className={s.side}>
        {children}
        <div className={s.tabs} role="tablist" aria-label="Topic">
          {topics.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`impact-tab-${t.id}`}
              aria-selected={i === topic}
              aria-controls="impact-board"
              tabIndex={i === topic ? 0 : -1}
              className={s.tab}
              onClick={() => setTopic(i)}
              onKeyDown={onKey}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className={s.texts}>
          {topics.map((t, i) => (
            <p
              key={t.id}
              className={s.text}
              data-on={i === topic || undefined}
              aria-hidden={i !== topic}
            >
              {t.text}
            </p>
          ))}
        </div>
      </div>
      <div
        id="impact-board"
        className={s.board}
        role="tabpanel"
        aria-labelledby={`impact-tab-${topics[topic].id}`}
      >
        <ul className={s.grid}>
          {SLOTS.map((slot) => (
            <Tile key={slot} slot={slot} target={topic} />
          ))}
        </ul>
        {/* The other topics' photos, loaded early so no tile turns to an empty face. */}
        <div hidden>
          {topics.slice(1).flatMap((t) =>
            t.faces.map((f) =>
              f.kind === "photo" ? (
                // biome-ignore lint/performance/noImgElement: preload only
                <img key={f.src} src={`/sections/impact/${f.src}.webp`} alt="" />
              ) : null,
            ),
          )}
        </div>
      </div>
    </div>
  );
}
