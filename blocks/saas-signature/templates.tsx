"use client";

import { type KeyboardEvent, useState } from "react";
import { TEMPLATES } from "./data";
import s from "./saas-signature.module.css";

/** "a [b] c" becomes plain text and underlined blanks. */
function parts(text: string) {
  return text.split(/(\[[^\]]+\])/).map((piece, at) => ({
    key: `${at}-${piece}`,
    blank: piece.startsWith("["),
    text: piece.replace(/^\[|\]$/g, ""),
  }));
}

export function Templates() {
  const [index, setIndex] = useState(0);
  const template = TEMPLATES[index];
  const pieces = parts(template.text);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (index + by + TEMPLATES.length) % TEMPLATES.length;
    setIndex(next);
    (e.currentTarget.children[next] as HTMLElement).focus();
  };

  return (
    <section className={s.templates} id="templates" aria-labelledby="templates-title">
      <div className={s.templatesHead}>
        <h2 id="templates-title">Fill in the blanks</h2>
        <p>A page for each trade, in plain words. Change any sentence, then keep it as yours.</p>
      </div>
      <div className={s.trades} role="tablist" aria-label="Trade" onKeyDown={onKey}>
        {TEMPLATES.map((t, i) => (
          <button
            key={t.trade}
            type="button"
            role="tab"
            id={`trade-${i}`}
            aria-selected={i === index}
            aria-controls="trade-page"
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
          >
            {t.trade}
          </button>
        ))}
      </div>
      <div
        className={s.template}
        id="trade-page"
        role="tabpanel"
        aria-labelledby={`trade-${index}`}
      >
        <p className={s.sentence} key={template.trade}>
          {pieces.map((p) => (p.blank ? <u key={p.key}>{p.text}</u> : p.text))}
        </p>
        <div className={s.also}>
          <h3>Also on the page</h3>
          <ul>
            {template.also.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
