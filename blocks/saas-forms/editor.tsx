"use client";

import {
  Calendar,
  ChevronDown,
  GripVertical,
  Hash,
  List,
  ToggleLeft,
  Trash2,
  Type,
} from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { KINDS, type Kind, MOST } from "./data";
import { type Drag, pickUp } from "./reorder";
import s from "./saas-forms.module.css";
import { useForm } from "./store";

const ICONS = { text: Type, choice: List, number: Hash, date: Calendar, yesno: ToggleLeft };

export function Editor() {
  const { stage, name, rename, questions, edit, add, remove, move, news } = useForm();
  const drag = useRef<Drag | null>(null);
  const [open, setOpen] = useState("");

  const within = (selector: string) => stage.current?.querySelector<HTMLElement>(selector);

  const grab = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (e.button !== 0 || drag.current || !stage.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    drag.current = pickUp(stage.current, id, e.clientY);
  };

  const place = (id: string, to: number) => {
    drag.current = null;
    move(id, to);
    // Reordering can move the button in the document, which drops its focus.
    within(`[data-grip="${id}"]`)?.focus({ preventScroll: true });
  };

  const drop = (id: string) => drag.current && place(id, drag.current.to());

  const keys = (e: KeyboardEvent, id: string, i: number) => {
    if (drag.current) {
      if (e.key === "Escape") place(id, drag.current.from);
      return;
    }
    const to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: questions.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to >= 0 && to < questions.length && to !== i) place(id, to);
  };

  const create = (kind: Kind) => {
    const id = add(kind);
    if (!id) return;
    setOpen(id);
    const field = within(`[data-title="${id}"]`) as HTMLInputElement | null | undefined;
    field?.focus({ preventScroll: true });
    field?.select();
  };

  const discard = (id: string, i: number) => {
    const next = questions[i + 1] ?? questions[i - 1];
    remove(id);
    within(`[data-grip="${next?.id}"]`)?.focus({ preventScroll: true });
  };

  return (
    <section className={s.editor} data-list="" aria-label="Form editor">
      <label className={s.formName}>
        <span className={s.hidden}>Name of the form</span>
        <input value={name} maxLength={32} onChange={(e) => rename(e.target.value)} />
      </label>

      <ol className={s.rows}>
        {questions.map((q, i) => (
          <li key={q.id} data-flip={`editor:${q.id}`} data-open={open === q.id || undefined}>
            <button
              type="button"
              className={s.grip}
              data-grip={q.id}
              aria-label={`Move “${q.title}”, question ${i + 1} of ${questions.length}. Use the arrow keys.`}
              onPointerDown={(e) => grab(e, q.id)}
              onPointerMove={(e) => drag.current?.move(e.clientY)}
              onPointerUp={() => drop(q.id)}
              onPointerCancel={() => drop(q.id)}
              onKeyDown={(e) => keys(e, q.id, i)}
            >
              <GripVertical size={22} aria-hidden="true" />
            </button>
            <input
              className={s.title}
              data-title={q.id}
              aria-label={`Question ${i + 1}`}
              value={q.title}
              maxLength={48}
              onFocus={() => setOpen(q.id)}
              onChange={(e) => edit(q.id, { title: e.target.value })}
            />
            <button
              type="button"
              className={s.more}
              aria-expanded={open === q.id}
              aria-label={`Settings of question ${i + 1}`}
              onClick={() => setOpen(open === q.id ? "" : q.id)}
            >
              <ChevronDown size={20} aria-hidden="true" />
            </button>
            <div className={s.settings}>
              <span className={s.select}>
                <select
                  aria-label={`Type of question ${i + 1}`}
                  value={q.kind}
                  onChange={(e) => edit(q.id, { kind: e.target.value as Kind })}
                >
                  {KINDS.map((k) => (
                    <option key={k.kind} value={k.kind}>
                      {k.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </span>
              {q.kind === "choice" && (
                <input
                  className={s.options}
                  aria-label={`Choices of question ${i + 1}, separated by commas`}
                  value={q.options}
                  maxLength={80}
                  onChange={(e) => edit(q.id, { options: e.target.value })}
                />
              )}
              <button
                type="button"
                role="switch"
                aria-checked={q.required}
                aria-label={`Question ${i + 1} is required`}
                className={s.switch}
                onClick={() => edit(q.id, { required: !q.required })}
              >
                Required
                <i aria-hidden="true" />
              </button>
              <button
                type="button"
                className={s.bin}
                aria-label={`Remove question ${i + 1}`}
                disabled={questions.length === 1}
                onClick={() => discard(q.id, i)}
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ol>

      <fieldset
        className={`${s.bare} ${s.adding}`}
        data-flip="editor-foot"
        aria-label="Add a question"
      >
        <span aria-hidden="true">{questions.length < MOST ? "Add" : "Full"}</span>
        {KINDS.map((k) => {
          const Icon = ICONS[k.kind];
          return (
            <button
              key={k.kind}
              type="button"
              aria-label={`Add a question: ${k.label}`}
              disabled={questions.length >= MOST}
              onClick={() => create(k.kind)}
            >
              <Icon size={16} aria-hidden="true" />
              {k.label}
            </button>
          );
        })}
      </fieldset>
      <p className={s.hidden} aria-live="polite">
        {news}
      </p>
    </section>
  );
}
