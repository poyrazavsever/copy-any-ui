import { Check, X } from "lucide-react";
import { useState } from "react";
import s from "./dash-course.module.css";
import type { Question } from "./data";

/** Three questions, one after the other. A wrong answer can be tried again. */
export function CheckUp({ questions }: { questions: Question[] }) {
  const [at, setAt] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const [first, setFirst] = useState(0);
  const q = questions[at];
  const solved = q && tried.includes(q.right);

  return (
    <section className={s.check}>
      <h2>
        Check yourself
        <span>{q ? `${at + 1} of ${questions.length}` : ""}</span>
      </h2>
      {q ? (
        <>
          <p>{q.ask}</p>
          <ul>
            {q.answers.map((a, i) => {
              const seen = tried.includes(i);
              return (
                <li key={a}>
                  <button
                    type="button"
                    data-seen={seen ? (i === q.right ? "right" : "wrong") : undefined}
                    disabled={seen || solved}
                    onClick={() => {
                      setTried([...tried, i]);
                      if (i === q.right && tried.length === 0) setFirst(first + 1);
                    }}
                  >
                    {a}
                    {seen && (i === q.right ? <Check aria-hidden /> : <X aria-hidden />)}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={s.verdict}>
            <p role="status">
              {solved ? "Right." : tried.length ? "Not that one. Try again." : ""}
            </p>
            {solved && (
              <button
                type="button"
                onClick={() => {
                  setAt(at + 1);
                  setTried([]);
                }}
              >
                {at + 1 < questions.length ? "Next question" : "See how it went"}
              </button>
            )}
          </div>
        </>
      ) : (
        <div className={s.result}>
          <p role="status">
            <strong>
              {first} of {questions.length}
            </strong>{" "}
            right at the first try
          </p>
          <button
            type="button"
            onClick={() => {
              setAt(0);
              setTried([]);
              setFirst(0);
            }}
          >
            Ask me again
          </button>
        </div>
      )}
    </section>
  );
}
