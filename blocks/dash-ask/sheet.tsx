import { useEffect, useRef, useState } from "react";
import type { Answer, Show } from "./ask";
import { Compare } from "./compare";
import s from "./dash-ask.module.css";
import { Delivery } from "./delivery";
import { Fit } from "./fit";
import { PieceRow } from "./pieces";
import { RoundTable } from "./round-table";

const WORD_TIME = 62;

export type SheetData = {
  id: number;
  question: string;
  answer: Answer | null;
  state: "looking" | "writing" | "stopped" | "done";
};

function Shown({ show }: { show: Show }) {
  switch (show.kind) {
    case "row":
      return <PieceRow pieces={show.pieces} />;
    case "compare":
      return <Compare pieces={show.pieces} />;
    case "fit":
      return <Fit first={show.piece} />;
    case "table":
      return <RoundTable chair={show.chair} />;
    case "delivery":
      return <Delivery />;
    case "steps":
      return (
        <ol className={s.steps}>
          {show.steps.map((step) => (
            <li className={s.rise} key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      );
    default:
      return null;
  }
}

export function Sheet({
  sheet,
  open,
  onOpen,
  onWritten,
  onGoOn,
}: {
  sheet: SheetData;
  open: boolean;
  onOpen: () => void;
  onWritten: () => void;
  onGoOn: () => void;
}) {
  const { answer, question, state } = sheet;
  const words = answer?.say.split(" ") ?? [];
  const [fresh] = useState(state !== "done");
  const [written, setWritten] = useState(state === "done" ? words.length : 0);
  const wasOpen = useRef(open);
  const settled = state === "done";
  const root = useRef<HTMLElement>(null);
  const total = words.length;

  useEffect(() => {
    if (state !== "writing") return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (written >= total || still) {
      setWritten(total);
      onWritten();
      return;
    }
    const pause = /[.,]$/.test(words[written - 1] ?? "") ? 4 : 1;
    const timer = setTimeout(() => setWritten(written + 1), WORD_TIME * pause);
    return () => clearTimeout(timer);
  });

  useEffect(() => {
    const turned = wasOpen.current !== open;
    wasOpen.current = open;
    if (!open || (!turned && !fresh)) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () =>
        root.current?.scrollIntoView({
          block: "start",
          behavior: still ? "auto" : "smooth",
        }),
      still ? 0 : settled ? 120 : 460,
    );
    return () => clearTimeout(timer);
  }, [open, fresh, settled]);

  return (
    <section
      aria-label={question}
      className={s.sheet}
      data-fresh={fresh || undefined}
      data-open={open || undefined}
      ref={root}
    >
      <h2 className={s.question}>
        <button aria-expanded={open} onClick={onOpen} tabIndex={open ? -1 : 0} type="button">
          {question}
        </button>
      </h2>
      <div className={s.fold} inert={!open}>
        <div className={s.body}>
          <p className={s.say}>
            {state === "looking" && <span className={s.looking}>Looking</span>}
            {words.map((word, i) => (
              <span
                className={s.word}
                data-written={i < written || undefined}
                // biome-ignore lint/suspicious/noArrayIndexKey: words repeat and never change their order
                key={i}
              >
                {word}{" "}
              </span>
            ))}
          </p>
          {state === "stopped" && (
            <p className={s.stopped}>
              Stopped.
              {answer && (
                <button onClick={onGoOn} type="button">
                  Go on
                </button>
              )}
            </p>
          )}
          {state === "done" && answer && <Shown show={answer.show} />}
        </div>
      </div>
      <p className={s.hidden} role="status">
        {fresh && state === "done" ? answer?.say : ""}
      </p>
    </section>
  );
}
