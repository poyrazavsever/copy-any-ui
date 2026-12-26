"use client";

import { type CSSProperties, useState } from "react";
import { useBasket } from "./basket";
import { formats, INITIALS_PRICE, papers, pounds } from "./goods";
import type { Pattern } from "./patterns";
import s from "./stationer.module.css";

const pages = ["Plain", "Ruled", "Dotted", "Squared"] as const;
const desk = formats[1];

/** A notebook lying open: the paper inside the cover, the first page, the initials. */
export function Yours() {
  const { add } = useBasket();
  const [paper, setPaper] = useState<Pattern>("gelgit");
  const [page, setPage] = useState<(typeof pages)[number]>("Dotted");
  const [letters, setLetters] = useState("");
  const [added, setAdded] = useState(false);
  const chosen = papers.find((p) => p.id === paper) ?? papers[0];
  const price = desk.price + (letters ? INITIALS_PRICE : 0);
  const change = <T,>(set: (v: T) => void) => {
    return (v: T) => {
      set(v);
      setAdded(false);
    };
  };

  return (
    <div className={s.yours}>
      <div
        className={s.open}
        role="img"
        aria-label={`An open notebook with ${chosen.name} endpapers, ${page.toLowerCase()} pages${letters ? ` and the initials ${letters}` : ""}`}
      >
        <div className={s.leftPage}>
          {papers.map((p) => (
            // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
            <img
              key={p.id}
              src={p.src}
              alt=""
              width={1280}
              height={800}
              loading="lazy"
              data-on={p.id === paper}
            />
          ))}
        </div>
        <div className={s.rightPage}>
          {pages.map((p) => (
            <span key={p} className={s.ruling} data-lines={p} data-on={p === page} />
          ))}
          <b key={letters}>{letters}</b>
        </div>
      </div>

      <form
        className={s.choices}
        onSubmit={(e) => {
          e.preventDefault();
          add({
            id: `made-${paper}-${page}-${letters}`,
            name: `${chosen.name}, made for you`,
            note: `Desk, ${page.toLowerCase()} pages${letters ? `, stamped ${letters}` : ""}`,
            price,
            src: chosen.src,
          });
          setAdded(true);
        }}
      >
        <h2 id="yours-title">Now the inside</h2>
        <fieldset>
          <legend>Paper</legend>
          <div className={s.swatches}>
            {papers.map((p) => (
              <label key={p.id} title={p.name}>
                <input
                  type="radio"
                  name="paper"
                  aria-label={p.name}
                  checked={paper === p.id}
                  onChange={() => change(setPaper)(p.id)}
                />
                <span style={{ "--paper": `url("${p.src}")` } as CSSProperties} />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Pages</legend>
          <div className={s.segments}>
            {pages.map((p) => (
              <label key={p}>
                <input
                  type="radio"
                  name="pages"
                  checked={page === p}
                  onChange={() => change(setPage)(p)}
                />
                <span>{p}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className={s.field}>
          <span>
            Initials, {pounds(INITIALS_PRICE)} <i>up to three letters</i>
          </span>
          <input
            type="text"
            value={letters}
            maxLength={3}
            autoComplete="off"
            onChange={(e) =>
              change(setLetters)(e.target.value.replace(/[^\p{L}]/gu, "").toUpperCase())
            }
          />
        </label>
        <button type="submit" className={s.button}>
          {added ? "In your basket" : `Add for ${pounds(price)}`}
        </button>
      </form>
    </div>
  );
}
