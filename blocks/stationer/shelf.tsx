"use client";

import { Check, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBasket } from "./basket";
import { type Format, formats, papers, pounds } from "./goods";
import s from "./stationer.module.css";

/** Six papers side by side. The format changes all of them at once. */
export function Shelf() {
  const { add } = useBasket();
  const [format, setFormat] = useState<Format>("desk");
  const [added, setAdded] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const chosen = formats.find((f) => f.id === format) ?? formats[1];

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <fieldset className={s.formats}>
        <legend className={s.srOnly}>Format</legend>
        {formats.map((f) => (
          <label key={f.id}>
            <input
              type="radio"
              name="format"
              checked={format === f.id}
              onChange={() => setFormat(f.id)}
            />
            <span>
              {f.name} <b>{pounds(f.price)}</b>
            </span>
          </label>
        ))}
      </fieldset>
      <ul className={s.shelf} data-format={format}>
        {papers.map((p) => (
          <li key={p.id}>
            <div className={s.stand}>
              <div className={s.book}>
                {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
                <img
                  src={p.src}
                  alt={`${p.name}, marbled paper`}
                  width={1280}
                  height={800}
                  loading="lazy"
                />
              </div>
            </div>
            <h3>{p.name}</h3>
            <p>{p.says}</p>
            <button
              type="button"
              className={s.addButton}
              aria-label={`Add ${p.name}, ${chosen.name}, ${pounds(chosen.price)}`}
              onClick={() => {
                add({
                  id: `${p.id}-${format}`,
                  name: p.name,
                  note: `${chosen.name}, ${chosen.size}`,
                  price: chosen.price,
                  src: p.src,
                });
                setAdded(p.id);
                clearTimeout(timer.current);
                timer.current = setTimeout(() => setAdded(""), 1600);
              }}
            >
              {added === p.id ? <Check aria-hidden /> : <Plus aria-hidden />}
              {added === p.id ? "Added" : "Add"}
            </button>
          </li>
        ))}
      </ul>
      <p className={s.size}>
        {chosen.name}: {chosen.size}
        {format === "sheet"
          ? ", posted rolled in a tube."
          : ", sewn, so it opens flat on the first day."}
      </p>
    </>
  );
}
