"use client";

import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { ANSWERS, type Answer, TOPICS } from "./answers";
import { Picture } from "./drawings";
import s from "./help-centre.module.css";

const REASONS = ["It is not my case", "I did not understand it", "I did it, and it did not work"];

function Useful({ onWrite }: { onWrite: () => void }) {
  const [said, setSaid] = useState<"yes" | "no" | null>(null);
  const [reason, setReason] = useState("");
  return (
    <div className={s.useful} aria-live="polite">
      {said === null && (
        <>
          <p>Did this help?</p>
          <button type="button" onClick={() => setSaid("yes")}>
            Yes
          </button>
          <button type="button" onClick={() => setSaid("no")}>
            No
          </button>
        </>
      )}
      {said === "yes" && <p>Good to hear. Thank you for telling us.</p>}
      {said === "no" && !reason && (
        <>
          <p>What was wrong with it?</p>
          {REASONS.map((text) => (
            <button key={text} type="button" onClick={() => setReason(text)}>
              {text}
            </button>
          ))}
        </>
      )}
      {reason && (
        <>
          <p>Thank you, we will work on it. Do you want to ask a person?</p>
          <button type="button" onClick={onWrite}>
            Write to us
          </button>
        </>
      )}
    </div>
  );
}

export function AnswerView({ answer, onWrite }: { answer: Answer; onWrite: () => void }) {
  const topic = TOPICS.find((item) => item.id === answer.topic);
  const others = ANSWERS.filter((item) => item.topic === answer.topic && item !== answer);
  return (
    <div className={s.answer}>
      <aside>
        <a href="#help" className={s.back}>
          <ArrowLeft size={20} /> All questions
        </a>
        <h3>{topic?.name}</h3>
        <ul>
          {others.map((item) => (
            <li key={item.id}>
              <a href={`#help/${item.id}`}>{item.title}</a>
            </li>
          ))}
        </ul>
      </aside>
      <article data-picture={Boolean(answer.drawing)}>
        <h2 tabIndex={-1} id="answer-title">
          {answer.title}
        </h2>
        <p className={s.lead}>{answer.lead}</p>
        <ol>
          {answer.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {answer.drawing && <Picture name={answer.drawing} />}
        {answer.after && <p className={s.after}>{answer.after}</p>}
        <Useful onWrite={onWrite} />
      </article>
    </div>
  );
}
