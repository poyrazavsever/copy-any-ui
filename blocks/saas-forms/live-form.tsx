"use client";

import { ArrowRight, Check, ChevronDown, Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { choices, type Question } from "./data";
import s from "./saas-forms.module.css";
import { useForm } from "./store";

/** The most that still fits beside the question as buttons. Longer lists become a menu. */
const asButtons = (options: string[]) => options.length < 4 && options.join("").length < 22;

/** An answer only counts while it still fits the question, which may have changed since. */
function valid(q: Question, value = "") {
  const text = value.trim();
  if (q.kind === "choice") return choices(q).includes(text) ? text : "";
  if (q.kind === "yesno") return text === "Yes" || text === "No" ? text : "";
  if (q.kind === "number") return /^\d{1,3}$/.test(text) ? text : "";
  if (q.kind === "date") return /^\d{4}-\d\d-\d\d$/.test(text) ? text : "";
  return text;
}

type FieldProps = {
  q: Question;
  value: string;
  wrong: boolean;
  onChange: (value: string) => void;
};

function Field({ q, value, wrong, onChange }: FieldProps) {
  const id = `answer-${q.id}`;
  const shared = {
    id,
    value,
    "aria-required": q.required,
    "aria-invalid": wrong,
    "aria-describedby": wrong ? `${id}-wrong` : undefined,
  };
  const options = q.kind === "yesno" ? ["Yes", "No"] : choices(q);

  if (q.kind === "yesno" || (q.kind === "choice" && asButtons(options))) {
    return (
      <div
        className={s.picks}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-required={q.required}
        aria-describedby={wrong ? `${id}-wrong` : undefined}
      >
        {options.map((o, i) => (
          <label key={o}>
            <input
              type="radio"
              id={i ? undefined : id}
              name={id}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
    );
  }
  if (q.kind === "choice") {
    return (
      <span className={s.select}>
        <select {...shared} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose one</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </span>
    );
  }
  if (q.kind === "number") {
    const step = (by: number) =>
      onChange(String(Math.max(0, Math.min(999, (Number(value) || 0) + by))));
    return (
      <span className={s.stepper}>
        <button type="button" aria-label={`One less: ${q.title}`} onClick={() => step(-1)}>
          <Minus size={18} aria-hidden="true" />
        </button>
        <input
          {...shared}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          maxLength={3}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        />
        <button type="button" aria-label={`One more: ${q.title}`} onClick={() => step(1)}>
          <Plus size={18} aria-hidden="true" />
        </button>
      </span>
    );
  }
  return (
    <input
      {...shared}
      className={s.line}
      type={q.kind === "date" ? "date" : "text"}
      autoComplete="off"
      maxLength={60}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function LiveForm() {
  const { name, questions, send } = useForm();
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [sent, setSent] = useState(false);

  const answer = (q: Question) => valid(q, values[q.id]);
  const missing = questions.filter((q) => q.required && !answer(q));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (missing.length) {
      setChecked(true);
      setSent(false);
      document.getElementById(`answer-${missing[0].id}`)?.focus();
      return;
    }
    send(Object.fromEntries(questions.map((q) => [q.id, answer(q)])));
    setValues({});
    setChecked(false);
    setSent(true);
  };

  let status = "";
  if (checked && missing.length)
    status =
      missing.length === 1 ? "One answer is missing." : `${missing.length} answers are missing.`;
  else if (sent) status = "Sent. It is in the table below.";

  return (
    <form className={s.live} data-list="" noValidate onSubmit={submit} aria-label="The live form">
      <p className={s.liveName}>{name || "Your form"}</p>
      <ol className={s.rows}>
        {questions.map((q) => {
          const wrong = checked && q.required && !answer(q);
          const id = `answer-${q.id}`;
          const title = q.title || "Your question";
          const grouped = q.kind === "yesno" || (q.kind === "choice" && asButtons(choices(q)));
          return (
            <li key={q.id} data-flip={`form:${q.id}`}>
              <div className={s.asked}>
                {grouped ? (
                  <span id={`${id}-label`}>{title}</span>
                ) : (
                  <label id={`${id}-label`} htmlFor={id}>
                    {title}
                  </label>
                )}
                {wrong && (
                  <small id={`${id}-wrong`} data-wrong="">
                    Please answer this one
                  </small>
                )}
                {!q.required && <small>Optional</small>}
              </div>
              <Field
                q={q}
                value={grouped || q.kind === "choice" ? answer(q) : (values[q.id] ?? "")}
                wrong={wrong}
                onChange={(value) => {
                  setSent(false);
                  setValues((v) => ({ ...v, [q.id]: value }));
                }}
              />
            </li>
          );
        })}
      </ol>
      <div className={s.sending} data-flip="form-foot">
        <button type="submit" className={s.button}>
          Send
          {sent ? (
            <Check size={18} aria-hidden="true" />
          ) : (
            <ArrowRight size={18} aria-hidden="true" />
          )}
        </button>
        <p aria-live="polite">{status}</p>
      </div>
    </form>
  );
}
