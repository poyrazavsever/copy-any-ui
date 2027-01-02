"use client";

import { Undo2 } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import styles from "./inbox-hero.module.css";
import { LetterCard } from "./letter-card";
import {
  allMinutes,
  clock,
  dayOf,
  letters,
  lettersIn,
  minutesIn,
  type PersonId,
  type Place,
  people,
  type Sorted,
  start,
} from "./letters";
import { useGlide } from "./use-glide";

const ticks = [0, 15, 30, 45, 60];
const dealt = start.filter((s) => s.place !== "new").map((s) => s.id);
const nameOf = (id: PersonId) => people.find((p) => p.id === id)?.name;

function told(id: string, to: Place) {
  const from = letters.find((l) => l.id === id)?.from;
  if (to === "answered") return `Answer sent to ${from}.`;
  if (to === "tomorrow") return `The letter from ${from} waits until tomorrow.`;
  if (to === "new") return `The letter from ${from} waits again.`;
  return `The letter from ${from} is with ${nameOf(to)}.`;
}

export function AppWindow() {
  const [sorted, setSorted] = useState(start);
  const [past, setPast] = useState<Sorted[]>([]);
  const [open, setOpen] = useState<string | null>(start[0].id);
  const [touched, setTouched] = useState(false);
  const [over, setOver] = useState<Place | null>(null);
  const [news, setNews] = useState("");
  const { hold, remember, leave } = useGlide();
  const summary = useRef<HTMLParagraphElement>(null);
  const tally = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const dragged = useRef(false);

  // after a move the pressed button is gone: hand the focus to what comes next
  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    const next =
      open && board.current?.querySelector<HTMLElement>(`[data-letter="${open}"] button`);
    (next || summary.current)?.focus({ preventScroll: true });
  });

  const show = (next: Sorted, nextOpen: string | null, message: string) => {
    remember();
    setTouched(true);
    setSorted(next);
    setOpen(nextOpen);
    setNews(message);
    focusNext.current = true;
  };

  const move = (id: string, to: Place) => {
    const from = sorted.find((s) => s.id === id)?.place;
    if (!from || from === to) return;
    const next = [...sorted.filter((s) => s.id !== id), { id, place: to }];
    if (to === "answered" || to === "tomorrow") leave(id, tally.current);
    const stays = to === "solveig" || to === "bashir" ? id : null;
    const follow = from === "new" ? (lettersIn(next, "new")[0]?.id ?? null) : stays;
    setPast([...past, sorted]);
    show(next, to === "new" ? id : follow, told(id, to));
  };

  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    setPast(past.slice(0, -1));
    const back = last.find((s) => sorted.find((n) => n.id === s.id)?.place !== s.place);
    show(last, back?.id ?? null, "Taken back.");
  };

  const again = () => {
    setPast([]);
    show(start, start[0].id, "The letters are back.");
  };

  const toggle = (id: string) => {
    if (dragged.current) return;
    remember();
    setTouched(true);
    setOpen(open === id ? null : id);
  };

  /** Mouse and pen can also carry a letter to a column. Touch keeps scrolling the page. */
  const grab = (id: string) => (e: PointerEvent<HTMLButtonElement>) => {
    const card = e.currentTarget.closest("li");
    if (!card || e.pointerType === "touch" || e.button !== 0) return;
    const { clientX: x0, clientY: y0, pointerId } = e;
    dragged.current = false;
    let target: Place | null = null;

    const carry = (m: globalThis.PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      if (!dragged.current && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
      if (!dragged.current) {
        dragged.current = true;
        setTouched(true);
        card.dataset.carried = "true";
      }
      card.style.translate = `${m.clientX - x0}px ${m.clientY - y0}px`;
      const column = document
        .elementFromPoint(m.clientX, m.clientY)
        ?.closest<HTMLElement>("[data-place]");
      target = (column?.dataset.place as Place | undefined) ?? null;
      setOver(target);
    };
    const drop = (m: globalThis.PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", carry);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      if (!dragged.current) return;
      const change = m.type === "pointerup" ? target : null;
      latest.current.land(id, change);
      delete card.dataset.carried;
      card.style.translate = "";
      // the click that follows a drop must not open the letter
      setTimeout(() => {
        dragged.current = false;
      });
    };
    window.addEventListener("pointermove", carry);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
  };

  const land = (id: string, to: Place | null) => {
    remember();
    setOver(null);
    if (to) move(id, to);
  };
  const latest = useRef({ land });
  useEffect(() => {
    latest.current = { land };
  });

  const day = dayOf(sorted);
  const waiting = lettersIn(sorted, "new").length;
  const answered = lettersIn(sorted, "answered").length;
  const tomorrow = lettersIn(sorted, "tomorrow").length;

  const list = (place: Place) => (
    <ul className={styles.list}>
      {lettersIn(sorted, place).map((letter) => (
        <LetterCard
          key={letter.id}
          letter={letter}
          place={place}
          open={open === letter.id}
          deal={!touched && dealt.includes(letter.id) ? dealt.indexOf(letter.id) : undefined}
          nodeRef={hold(letter.id)}
          onToggle={() => toggle(letter.id)}
          onMove={(to) => move(letter.id, to)}
          onGrab={grab(letter.id)}
        />
      ))}
    </ul>
  );

  return (
    <section
      id="inbox"
      className={styles.window}
      data-fresh={!touched}
      aria-label="The inbox of a bike shop, try it"
    >
      <div className={styles.top}>
        <p ref={summary} tabIndex={-1} className={styles.summary}>
          {waiting === 0
            ? "No letter waits"
            : `${waiting} ${waiting === 1 ? "letter waits" : "letters wait"}`}
        </p>
        <div ref={tally} className={styles.tally}>
          {past.length === 0 && (
            <span className={styles.hint}>Give it away, answer it or put it off.</span>
          )}
          {answered > 0 && <span>{answered} answered</span>}
          {tomorrow > 0 && <span>{tomorrow} for tomorrow</span>}
          {past.length > 0 && (
            <button type="button" onClick={undo}>
              <Undo2 aria-hidden="true" size={17} strokeWidth={2} />
              Undo
            </button>
          )}
        </div>
        <p className={styles.finish}>
          {day.total === 0 ? "Nothing left for today" : `All answered by ${clock(day.total)}`}
        </p>
      </div>

      <div className={styles.day} aria-hidden="true">
        <div className={styles.track} data-fresh={!touched}>
          <span
            className={styles.waitingBar}
            style={{ "--part": day.total / allMinutes } as CSSProperties}
          />
          <span
            className={styles.sharedBar}
            style={{ "--part": day.shared / allMinutes } as CSSProperties}
          />
        </div>
        <div className={styles.ticks}>
          {ticks.map((t) => (
            <span key={t} style={{ left: `${(t / allMinutes) * 100}%` }}>
              {clock(t)}
            </span>
          ))}
        </div>
      </div>

      <div ref={board} className={styles.board}>
        <div className={styles.column} data-place="new" data-over={over === "new"}>
          <h2 className={styles.name}>
            Nobody&rsquo;s yet <span>{minutesIn(sorted, "new")} min</span>
          </h2>
          {waiting > 0 ? (
            list("new")
          ) : (
            <div className={styles.clear}>
              <p>Every letter has found its place.</p>
              <button type="button" className={styles.solid} onClick={again}>
                Put the letters back
              </button>
            </div>
          )}
        </div>
        {people.map((p) => (
          <div key={p.id} className={styles.column} data-place={p.id} data-over={over === p.id}>
            <h2 className={styles.name}>
              {p.name} <span>{minutesIn(sorted, p.id)} min</span>
            </h2>
            {list(p.id)}
            {minutesIn(sorted, p.id) === 0 && <p className={styles.free}>Nothing to answer</p>}
          </div>
        ))}
      </div>
      <p className={styles.hidden} aria-live="polite">
        {news}
      </p>
    </section>
  );
}
