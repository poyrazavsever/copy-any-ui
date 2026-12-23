"use client";

import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from "react";
import s from "./full-menu.module.css";

// Photos, all Unsplash: Clay Banks, Husien Bisky, Serhat Beyazkaya, Aung Myin Thu, Marsumilae,
// Fernando Andrade, Kym Ellis.
const pages = [
  { id: "home", word: "Home", line: "Small buildings for cold places." },
  { id: "houses", word: "Houses", line: "Nineteen built, two on the drawing board." },
  { id: "interiors", word: "Interiors", line: "Stairs first, then everything else." },
  { id: "furniture", word: "Furniture", line: "Chairs we needed and could not find." },
  { id: "practice", word: "Practice", line: "Six people, one workshop, no renderings." },
  { id: "models", word: "Models", line: "Every house starts in plaster." },
  { id: "journal", word: "Journal", line: "Notes from the site, mostly about weather." },
];
const columns = [pages.slice(0, 4), pages.slice(4)];
const photo = (id: string, size = "") => `/sections/full-menu/${id}${size}.webp`;

export function FullMenu() {
  const [open, setOpen] = useState(true);
  const [current, setCurrent] = useState("interiors");
  // The word under the pointer or keyboard focus. Without one, the current page keeps its photo.
  const [hot, setHot] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const leaving = useRef(0);
  const page = pages.find(({ id }) => id === current) ?? pages[0];
  const shown = hot ?? current;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      toggle.current?.focus();
      setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => clearTimeout(leaving.current), []);

  const flip = () => {
    clearTimeout(leaving.current);
    setHot(null);
    setOpen(!open);
  };

  // Let the photo finish opening before the menu lifts, so a tap shows it too.
  const visit = (event: MouseEvent, id: string) => {
    event.preventDefault();
    clearTimeout(leaving.current);
    setCurrent(id);
    setHot(id);
    leaving.current = window.setTimeout(() => {
      toggle.current?.focus({ preventScroll: true });
      setHot(null);
      setOpen(false);
    }, 620);
  };

  return (
    <div className={s.stage} data-open={open}>
      <header className={s.bar}>
        <a href="#home" className={s.brand}>
          Lund &amp; Tarn
        </a>
        <button
          ref={toggle}
          type="button"
          className={s.toggle}
          aria-expanded={open}
          aria-controls="full-menu"
          onClick={flip}
        >
          <span className={s.swap}>
            <span aria-hidden={!open}>Close</span>
            <span aria-hidden={open}>Menu</span>
          </span>
        </button>
        <a href="mailto:post@lundtarn.example" className={s.contact}>
          Write to us
        </a>
      </header>

      <div className={s.page} inert={open}>
        {/* biome-ignore lint/performance/noImgElement: plain image in a copy-paste block */}
        <img key={page.id} src={photo(page.id)} alt="" />
        <div className={s.caption}>
          <h2>{page.word}</h2>
          <p>{page.line}</p>
        </div>
      </div>

      <nav id="full-menu" className={s.menu} aria-label="Main" inert={!open}>
        <div className={s.columns}>
          {columns.map((column, c) => (
            <ul key={column[0].id}>
              {column.map(({ id, word }, row) => (
                <li
                  key={id}
                  style={
                    { "--row": row + (c ? columns[0].length - column.length : 0) } as CSSProperties
                  }
                >
                  <a
                    href={`#${id}`}
                    className={s.word}
                    data-shown={shown === id}
                    aria-label={word}
                    aria-current={current === id ? "page" : undefined}
                    onClick={(event) => visit(event, id)}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setHot(id)}
                    onPointerLeave={(event) => event.pointerType === "mouse" && setHot(null)}
                    onFocus={() => setHot(id)}
                    onBlur={() => setHot(null)}
                  >
                    <span className={s.photo}>
                      {/* biome-ignore lint/performance/noImgElement: plain image in a copy-paste block */}
                      <img src={photo(id, "-small")} alt="" width={480} height={320} />
                    </span>
                    {[...word].map((letter, i) => (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: letters never reorder
                        key={i}
                        aria-hidden="true"
                        className={s.letter}
                        style={{ "--i": i, "--back": word.length - 1 - i } as CSSProperties}
                      >
                        {letter}
                      </span>
                    ))}
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <p className={s.foot}>
          <span>Small buildings for cold places.</span>
          <span>Tromsø, Norway</span>
        </p>
      </nav>
    </div>
  );
}
