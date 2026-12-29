"use client";

import { Plus, Undo2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LINES_MAX, money, readPrice } from "./data";
import s from "./saas-website-shop.module.css";
import { useShop } from "./store";

/** Text that is also a field: Enter or leaving saves it, Escape puts the old text back. */
function Field({
  value,
  label,
  price,
  onSave,
}: {
  value: string;
  label: string;
  price?: boolean;
  onSave: (text: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const cancelled = useRef(false);
  const wrong = price && readPrice(draft) === null;
  return (
    <input
      type="text"
      className={price ? s.editPrice : s.editName}
      aria-label={label}
      aria-invalid={wrong || undefined}
      inputMode={price ? "decimal" : undefined}
      maxLength={price ? 8 : 32}
      spellCheck={false}
      value={draft}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== "Escape") return;
        cancelled.current = e.key === "Escape";
        e.currentTarget.blur();
      }}
      onBlur={() => {
        const text = draft.trim();
        const same = price ? readPrice(text) === readPrice(value) : text === value;
        if (cancelled.current || wrong || !text || same) setDraft(value);
        else onSave(text);
        cancelled.current = false;
      }}
    />
  );
}

export function Edit() {
  const { name, trade, lines, changes, setLines, undo } = useShop();
  const list = useRef<HTMLUListElement>(null);
  const added = useRef<number | null>(null);

  useEffect(() => {
    if (added.current === null || !lines.some((x) => x.id === added.current)) return;
    list.current?.querySelector<HTMLInputElement>(`[data-line="${added.current}"] input`)?.focus();
    added.current = null;
  }, [lines]);

  function save(id: number, change: { name?: string; pence?: number }) {
    setLines(lines.map((x) => (x.id === id ? { ...x, ...change } : x)));
  }

  function add() {
    const id = Math.max(...lines.map((x) => x.id)) + 1;
    added.current = id;
    setLines([...lines, { id, name: "Something new", pence: 500 }]);
  }

  return (
    <section className={s.edit} id="edit" aria-labelledby="edit-title">
      <div className={s.editHead}>
        <h2 id="edit-title">Tap a price, type the new one</h2>
        <p>
          There is no back office to learn. You change your site on the site itself. Try it: this is
          the list of {name}, and the sample above follows.
        </p>
      </div>
      <ul ref={list} className={s.editList}>
        {lines.map((x) => (
          <li key={`${trade}${x.id}`} data-line={x.id}>
            <Field
              key={`n${x.name}`}
              value={x.name}
              label={`Name of line: ${x.name}`}
              onSave={(text) => save(x.id, { name: text })}
            />
            <Field
              key={`p${x.pence}`}
              price
              value={money(x.pence)}
              label={`Price of ${x.name}`}
              onSave={(text) => save(x.id, { pence: readPrice(text) ?? x.pence })}
            />
            <button
              type="button"
              aria-label={`Remove ${x.name}`}
              disabled={lines.length === 1}
              onClick={() => setLines(lines.filter((y) => y.id !== x.id))}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className={s.editFoot}>
        <button
          type="button"
          className={s.outline}
          onClick={add}
          disabled={lines.length >= LINES_MAX}
        >
          <Plus size={19} aria-hidden="true" />
          Add a line
        </button>
        <button type="button" className={s.outline} onClick={undo} disabled={changes === 0}>
          <Undo2 size={19} aria-hidden="true" />
          Undo
        </button>
        <p role="status">
          {changes === 0
            ? "Nothing changed yet"
            : `${changes} ${changes === 1 ? "change" : "changes"}, already on the sample site`}
        </p>
      </div>
    </section>
  );
}
