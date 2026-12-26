"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { type Card, cardOf, groups, type Tongue } from "./cards";
import { Code } from "./code";
import s from "./docs-catalogue.module.css";

/** The headings of a page, in the order they appear. */
export const headings = (c: Card) => [
  { id: "example", title: "Example" },
  ...(c.trial ? [{ id: "try", title: "Try it" }] : []),
  ...(c.params ? [{ id: "parameters", title: "Parameters" }] : []),
  ...(c.returns ? [{ id: "returns", title: "What you get" }] : []),
  ...(c.sections ?? []).map(({ id, title }) => ({ id, title })),
  { id: "see", title: "See also" },
];

/** Writes a value the way JavaScript would, on as few lines as it takes. */
const show = (value: unknown) => {
  if (Array.isArray(value)) {
    const some = value.slice(0, 12).map((v) => JSON.stringify(v));
    const rest = value.length - some.length;
    return `[${some.join(", ")}${rest ? `, and ${rest} more` : ""}]`;
  }
  if (value && typeof value === "object")
    return `{ ${Object.entries(value)
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ")} }`;
  return JSON.stringify(value);
};

function Trial({ card }: { card: Card }) {
  const { fields, call, run } = card.trial as NonNullable<Card["trial"]>;
  const [values, setValues] = useState(fields.map((f) => f.value));
  let answer = "";
  let wrong = false;
  try {
    answer = show(run(values));
  } catch (error) {
    wrong = true;
    answer = (error as Error).message;
  }
  return (
    <section className={s.trial} id="doc-try" aria-labelledby="doc-try-title">
      <h3 id="doc-try-title">Try it</h3>
      <div className={s.fields}>
        {fields.map((f, i) => (
          <label key={f.label}>
            <span>{f.label}</span>
            <input
              value={values[i]}
              size={Math.max(4, values[i].length)}
              maxLength={40}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => setValues(values.map((v, k) => (k === i ? e.target.value : v)))}
            />
          </label>
        ))}
      </div>
      <p className={s.call}>
        <code>{call(values)}</code>
        <output data-wrong={wrong}>{answer}</output>
      </p>
    </section>
  );
}

type Props = {
  card: Card;
  drawer: Card[];
  tongue: Tongue;
  onTongue: (t: Tongue) => void;
  onRefer: (id: string) => void;
  onTurn: (id: string) => void;
};

export function Article({ card, drawer, tongue, onTongue, onRefer, onTurn }: Props) {
  const at = drawer.indexOf(card);
  const [before, after] = [drawer[at - 1], drawer[at + 1]];
  const tab = (c: Card) =>
    ({
      "--tab": `var(--sec-tab-${groups.findIndex((g) => g.id === c.group) + 1})`,
    }) as CSSProperties;

  return (
    <>
      <header className={s.head} style={tab(card)}>
        <h2 id="doc-title" tabIndex={-1}>
          {card.name}
        </h2>
        <p>{card.lead}</p>
      </header>

      <section id="doc-example" aria-label="Example">
        <Code code={card.code} tongue={tongue} onTongue={onTongue} name={card.name} id="doc-code" />
      </section>

      {card.trial && <Trial key={card.id} card={card} />}

      {card.params && (
        <section id="doc-parameters" aria-labelledby="doc-parameters-title">
          <h3 id="doc-parameters-title">Parameters</h3>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">What it is</th>
              </tr>
            </thead>
            <tbody>
              {card.params.map((p) => (
                <tr key={p.name}>
                  <th scope="row">
                    <code>{p.name}</code>
                  </th>
                  <td>
                    <code>{p.type}</code>
                    {p.optional && <span>optional</span>}
                  </td>
                  <td>{p.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {card.returns && (
        <section id="doc-returns" aria-labelledby="doc-returns-title">
          <h3 id="doc-returns-title">What you get</h3>
          <p>{card.returns}</p>
        </section>
      )}

      {card.sections?.map((x) => (
        <section key={x.id} id={`doc-${x.id}`} aria-labelledby={`doc-${x.id}-title`}>
          <h3 id={`doc-${x.id}-title`}>{x.title}</h3>
          <p>{x.text}</p>
          {x.code && (
            <Code
              code={x.code}
              tongue={tongue}
              onTongue={onTongue}
              name={x.title}
              id={`doc-${x.id}-code`}
            />
          )}
        </section>
      ))}

      <section id="doc-see" aria-labelledby="doc-see-title">
        <h3 id="doc-see-title">See also</h3>
        <ul className={s.see}>
          {card.see
            .map(cardOf)
            .filter((c) => drawer.includes(c))
            .map((c) => (
              <li key={c.id} style={tab(c)}>
                <button type="button" onClick={() => onRefer(c.id)}>
                  <b>{c.name}</b>
                  <span>{c.line}</span>
                </button>
              </li>
            ))}
        </ul>
      </section>

      <nav className={s.turn} aria-label="Previous and next card">
        {before ? (
          <button type="button" onClick={() => onTurn(before.id)}>
            <ArrowLeft aria-hidden />
            <span>
              Previous <b>{before.name}</b>
            </span>
          </button>
        ) : (
          <span />
        )}
        {after && (
          <button type="button" onClick={() => onTurn(after.id)}>
            <span>
              Next <b>{after.name}</b>
            </span>
            <ArrowRight aria-hidden />
          </button>
        )}
      </nav>
    </>
  );
}
