"use client";

import { Download } from "lucide-react";
import { useEffect, useRef } from "react";
import { shown, slugOf, toCsv } from "./data";
import s from "./saas-forms.module.css";
import { useForm } from "./store";

export function Answers() {
  const { name, questions, answers } = useForm();
  const scroller = useRef<HTMLElement>(null);
  const newest = answers[0]?.sent === "Just now" ? answers[0].id : "";

  useEffect(() => {
    const row = newest && scroller.current?.querySelector("tbody tr");
    if (!row) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    if (!calm)
      row.animate(
        [
          { opacity: 0, transform: "translateY(-24px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 520, delay: 180, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)", fill: "backwards" },
      );
  }, [newest]);

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([`\ufeff${toCsv(questions, answers)}`], { type: "text/csv" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugOf(name)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className={s.answers} id="answers" aria-labelledby="answers-title">
      <div className={s.answersHead}>
        <h2 id="answers-title">{answers.length} answers so far</h2>
        <button type="button" onClick={download}>
          <Download size={18} aria-hidden="true" />
          Download as CSV
        </button>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area needs keyboard focus */}
      <section ref={scroller} className={s.scroller} tabIndex={0} aria-label="Table of answers">
        <table>
          <thead>
            <tr>
              <th scope="col">Sent</th>
              {questions.map((q) => (
                <th key={q.id} scope="col">
                  {q.title || "Your question"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {answers.map((a) => (
              <tr key={a.id} data-new={a.id === newest || undefined}>
                <td>{a.sent}</td>
                {questions.map((q) => (
                  <td key={q.id}>{shown(a.values[q.id], q.kind) || "–"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
