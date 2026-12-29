"use client";

import { useState } from "react";
import { CONVERSATIONS, fill, pieces, SHORTCUTS } from "./data";
import s from "./saas-helpdesk.module.css";

const PEOPLE = CONVERSATIONS.filter((c) => ["caoimhe", "nils", "lucia"].includes(c.id));

export function Saved() {
  const [typed, setTyped] = useState("/post");
  const [person, setPerson] = useState(PEOPLE[1]);
  const hit = SHORTCUTS.find((x) => x.code === typed.trim().toLowerCase());

  return (
    <section className={s.replies} id="saved" aria-labelledby="saved-title">
      <h2 id="saved-title">Write it well once</h2>
      <div className={s.typing}>
        <label>
          <span>Type a shortcut</span>
          <input
            value={typed}
            maxLength={12}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => setTyped(e.target.value)}
          />
        </label>
        <div className={s.codes}>
          {SHORTCUTS.map((x) => (
            <button
              key={x.code}
              type="button"
              aria-pressed={hit === x}
              onClick={() => setTyped(x.code)}
            >
              {x.code}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className={s.big} aria-live="polite">
          {hit
            ? pieces(hit.text, person.facts).map((p) =>
                p.filled ? <mark key={p.at}>{p.text}</mark> : <span key={p.at}>{p.text}</span>,
              )
            : "No saved reply has that name. Try one of the four."}
        </p>
        <div className={s.under}>
          <fieldset>
            <legend>Sent to</legend>
            {PEOPLE.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p === person}
                onClick={() => setPerson(p)}
              >
                {p.facts.first}
              </button>
            ))}
          </fieldset>
          <p>
            {hit
              ? `You type ${hit.code.length} characters. ${person.facts.first} gets ${fill(hit.text, person.facts).length}.`
              : "The marked words come from the conversation."}
          </p>
        </div>
      </div>
    </section>
  );
}
