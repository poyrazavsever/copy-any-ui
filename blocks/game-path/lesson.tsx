"use client";

import { Check, Heart, X } from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { type Burst, Confetti } from "./confetti";
import { Figure } from "./figure";
import s from "./game-path.module.css";
import { LESSONS, type Lesson as LessonData, type Question } from "./lessons";
import { type Mood, Pim } from "./pim";
import { Sky } from "./sky";
import { dust, FIGURES, type StarId, starsOf } from "./stars";

const STARS = dust(90, 4211);
const HEARTS = 3;
const CHEERS = ["Right.", "Yes, that's it.", "Well spotted.", "Exactly."];
export const REWARD = { finish: 20, clean: 5 };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function rightAnswer(q: Question) {
  if (q.kind === "word") return `${q.options[q.answer]}.`;
  if (q.kind === "shape") return "The lit one.";
  return q.kind === "find" ? "It is lit up now." : "The thread shows the way.";
}

export function Lesson({
  lesson,
  origin,
  onClose,
}: {
  lesson: LessonData;
  /** Middle of the pressed button: night spreads from there and goes back into it. */
  origin: { x: number; y: number };
  onClose: (result: { finished: boolean; clean: boolean; solved: number }) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const burst = useRef<Burst | null>(null);
  const leaving = useRef(false);

  const [queue, setQueue] = useState([0, 1, 2, 3]);
  const [solved, setSolved] = useState(0);
  const [hearts, setHearts] = useState(HEARTS);
  const [phase, setPhase] = useState<"ask" | "right" | "wrong" | "end" | "out">("ask");
  const [choice, setChoice] = useState<number>();
  const [stars, setStars] = useState<StarId[]>([]);

  const turn = queue[0] ?? 0;
  const q = lesson.questions[turn] as Question;
  const missed = HEARTS - hearts;
  const checked = phase === "right" || phase === "wrong";
  const ready =
    q.kind === "join"
      ? stars.length === q.path.length
      : q.kind === "find"
        ? stars.length === 1
        : choice !== undefined;
  const mood: Mood =
    phase === "right" || phase === "end"
      ? "happy"
      : phase === "wrong" || phase === "out"
        ? "sad"
        : "calm";

  const spread = (open: boolean) => {
    const far = Math.hypot(
      Math.max(origin.x, innerWidth - origin.x),
      Math.max(origin.y, innerHeight - origin.y),
    );
    const small = `circle(44px at ${origin.x}px ${origin.y}px)`;
    const big = `circle(${Math.ceil(far)}px at ${origin.x}px ${origin.y}px)`;
    return dialog.current?.animate(
      calm()
        ? { opacity: open ? [0, 1] : [1, 0] }
        : { clipPath: open ? [small, big] : [big, small] },
      {
        duration: calm() ? 160 : open ? 720 : 520,
        easing: open ? "cubic-bezier(0.6, 0, 0.15, 1)" : "cubic-bezier(0.5, 0, 0.2, 1)",
        fill: open ? "none" : "forwards",
      },
    );
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: opens once, from where the button was
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!el.open) el.showModal();
    heading.current?.focus({ preventScroll: true });
    document.documentElement.style.overflow = "hidden";
    const run = spread(true);
    return () => {
      run?.cancel();
      document.documentElement.style.overflow = "";
      el.close();
    };
  }, []);

  useEffect(() => {
    if (phase === "right" || phase === "wrong" || phase === "end" || phase === "out")
      next.current?.focus({ preventScroll: true });
    if (phase === "end") {
      const fire = setTimeout(() => {
        burst.current?.(innerWidth * 0.5, innerHeight * 0.42, 90, 1.25);
        burst.current?.(innerWidth * 0.2, innerHeight * 0.6, 34);
        burst.current?.(innerWidth * 0.8, innerHeight * 0.6, 34);
      }, 180);
      return () => clearTimeout(fire);
    }
  }, [phase]);

  const leave = async () => {
    if (leaving.current) return;
    leaving.current = true;
    document.documentElement.style.overflow = "";
    await spread(false)?.finished.catch(() => {});
    onClose({ finished: phase === "end", clean: missed === 0, solved });
  };

  const check = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (checked) {
      advance();
      return;
    }
    if (!ready) return;
    const good =
      q.kind === "find"
        ? stars[0] === q.answer
        : q.kind === "join"
          ? q.path.every((id, i) => id === stars[i]) ||
            q.path.every((id, i) => id === stars[stars.length - 1 - i])
          : choice === q.answer;
    if (good) {
      setSolved(solved + 1);
      setPhase("right");
      const from = e.currentTarget.querySelector(
        '[data-state="lit"], [aria-pressed="true"], :checked + *',
      );
      const box = (from ?? e.currentTarget).getBoundingClientRect();
      burst.current?.(box.left + box.width / 2, box.top + box.height / 2, 20, 0.62);
    } else {
      setHearts(hearts - 1);
      setPhase("wrong");
    }
  };

  const advance = () => {
    const rest = queue.slice(1);
    // A missed question comes round again at the end.
    if (phase === "wrong") rest.push(turn);
    setChoice(undefined);
    setStars([]);
    if (hearts === 0) return setPhase("out");
    if (!rest.length) return setPhase("end");
    setQueue(rest);
    setPhase("ask");
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };

  const again = () => {
    setQueue([0, 1, 2, 3]);
    setSolved(0);
    setHearts(HEARTS);
    setPhase("ask");
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };

  const pick = (id: StarId) => {
    if (checked) return;
    if (q.kind === "find") setStars([id]);
    if (q.kind === "join") {
      const i = stars.indexOf(id);
      // Pressing a star already on the thread goes back to it.
      if (i >= 0) setStars(stars.slice(0, i === stars.length - 1 ? i : i + 1));
      else if (stars.length < q.path.length) setStars([...stars, id]);
    }
  };

  const over = phase === "end" || phase === "out";

  return (
    <dialog
      ref={dialog}
      className={s.lesson}
      aria-labelledby="lesson-title"
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
    >
      <div className={s.night} aria-hidden="true">
        {STARS.map((d) => (
          <i
            key={d.key}
            data-blink={d.blink || undefined}
            style={
              {
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: d.size,
                height: d.size,
                animationDelay: `-${d.wait}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {!over && (
        <form className={s.play} onSubmit={check}>
          <div className={s.bar}>
            <button type="button" className={s.close} onClick={leave} aria-label="Leave the lesson">
              <X aria-hidden="true" />
            </button>
            <div
              className={s.progress}
              role="progressbar"
              aria-label="Lesson progress"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={solved}
            >
              <span style={{ transform: `translateX(${solved * 25 - 100}%)` }} />
            </div>
            <p className={s.hearts}>
              <span className={s.srOnly}>{hearts} hearts left</span>
              {[0, 1, 2].map((i) => (
                <Heart key={i} aria-hidden="true" data-gone={i >= hearts || undefined} />
              ))}
            </p>
          </div>

          <div className={s.ask} key={`${turn}-${queue.length}`}>
            <Pim mood={mood} className={s.host} />
            <h2 id="lesson-title" ref={heading} tabIndex={-1}>
              {q.ask}
            </h2>
          </div>

          <div
            className={s.board}
            key={`b${turn}-${queue.length}`}
            data-kind={q.kind}
            data-phase={phase}
          >
            {q.kind === "word" && (
              <Sky
                field={starsOf(FIGURES[q.show])}
                lines={FIGURES[q.show]}
                spin={{ dipper: -8, little: 58, swan: 10, twins: 24 }[q.show as string]}
                named={q.show === "little" ? ["polaris"] : []}
              />
            )}
            {(q.kind === "word" || q.kind === "shape") && (
              <fieldset className={s.options} data-kind={q.kind} disabled={checked}>
                <legend className={s.srOnly}>{q.ask}</legend>
                {q.options.map((o, i) => (
                  <label
                    key={o}
                    className={s.option}
                    data-state={
                      checked
                        ? i === q.answer
                          ? "lit"
                          : i === choice
                            ? "wrong"
                            : "rest"
                        : undefined
                    }
                  >
                    <input
                      type="radio"
                      name="answer"
                      checked={choice === i}
                      onChange={() => setChoice(i)}
                      aria-label={
                        q.kind === "shape" ? `Shape ${i + 1}: ${describe(q.options[i])}` : undefined
                      }
                    />
                    <span className={s.optionFace}>
                      {q.kind === "shape" ? (
                        <Figure id={q.options[i] as keyof typeof FIGURES} line={1.6} />
                      ) : (
                        o
                      )}
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
            {(q.kind === "find" || q.kind === "join") && (
              <Sky
                field={q.field}
                lines={q.lines}
                spin={q.spin}
                picked={stars}
                lit={checked ? (q.kind === "find" ? [q.answer] : q.path) : []}
                wrong={phase === "wrong" && q.kind === "find" ? stars : []}
                named={checked ? (q.kind === "find" ? (q.guide ?? [q.answer]) : q.path) : []}
                joined={
                  q.kind === "join" ? (checked ? q.path : stars) : checked ? (q.guide ?? []) : []
                }
                onPick={pick}
              />
            )}
          </div>

          <div className={s.foot} data-phase={phase}>
            <div className={s.footInner}>
              <div className={s.verdict} role="status">
                {checked && (
                  <>
                    <span className={s.verdictMark} aria-hidden="true">
                      {phase === "right" ? <Check /> : <X />}
                    </span>
                    <p>
                      <strong>
                        {phase === "right" ? CHEERS[turn] : `Not quite. ${rightAnswer(q)}`}
                      </strong>
                      <span>{q.note}</span>
                    </p>
                  </>
                )}
              </div>
              <button
                ref={next}
                type="submit"
                className={s.key}
                data-tone={checked ? phase : "gold"}
                aria-disabled={!checked && !ready}
              >
                <span>{checked ? "Continue" : "Check"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {phase === "end" && (
        <div className={s.end}>
          <div className={s.trophy}>
            <Pim mood="happy" />
            <Figure id={lesson.id} line={1.6} />
          </div>
          <h2 id="lesson-title">{LESSONS[lesson.id].name} is yours.</h2>
          <p className={s.endNote}>{lesson.learned}</p>
          <p className={s.endSparks}>
            <strong>+{REWARD.finish + (missed ? 0 : REWARD.clean)}</strong> sparks
            {missed ? "" : ", five of them for no mistakes"}
          </p>
          <button ref={next} type="button" className={s.key} data-tone="gold" onClick={leave}>
            <span>Back to the path</span>
          </button>
        </div>
      )}

      {phase === "out" && (
        <div className={s.end}>
          <Pim mood="sad" className={s.gloomy} />
          <h2 id="lesson-title">Clouds rolled in.</h2>
          <p className={s.endNote}>
            That was the last heart. The stars are still there, so have another look.
          </p>
          <button ref={next} type="button" className={s.key} data-tone="gold" onClick={again}>
            <span>Start again</span>
          </button>
          <button type="button" className={s.quiet} onClick={leave}>
            Back to the path
          </button>
        </div>
      )}
      <Confetti api={burst} />
    </dialog>
  );
}

const SHAPES: Record<keyof typeof FIGURES, string> = {
  dipper: "four stars in a box with a bent line of three",
  little: "a small box with a curved line",
  queen: "five stars in a zigzag",
  hunter: "a tall hourglass with three stars across the middle",
  lion: "a hook on one side and a triangle on the other",
  swan: "a long cross",
  twins: "two long lines side by side",
};
const describe = (id: string | undefined) => SHAPES[id as keyof typeof FIGURES] ?? "";
