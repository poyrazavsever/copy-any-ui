import { type RefObject, useEffect, useRef, useState } from "react";
import s from "./dash-docs.module.css";

/** The headings of the page. The one you are reading is marked. */
export function Outline({
  headings,
  words,
  page,
  desk,
}: {
  headings: { text: string; top: number }[];
  words?: number;
  page: RefObject<HTMLDivElement | null>;
  desk: RefObject<HTMLDivElement | null>;
}) {
  const [at, setAt] = useState(-1);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const look = () => {
      const top = page.current?.getBoundingClientRect().top ?? 0;
      const line = -top + innerHeight * 0.3;
      setAt(Math.max(0, headings.filter((h) => h.top <= line).length - 1));
    };
    look();
    const box = desk.current;
    box?.addEventListener("scroll", look, { passive: true });
    return () => box?.removeEventListener("scroll", look);
  }, [headings, page, desk]);

  const go = (i: number) => {
    const block = [...(page.current?.querySelectorAll("h2") ?? [])].filter((h) =>
      h.textContent?.trim(),
    )[i];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    block?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    if (menu.current) menu.current.open = false;
  };

  const list = (
    <ol>
      {headings.map((h, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: two headings may have the same words
        <li key={i}>
          <button
            type="button"
            aria-current={i === at ? "location" : undefined}
            onClick={() => go(i)}
          >
            {h.text}
          </button>
        </li>
      ))}
    </ol>
  );
  const size = words ? `${words} words, ${Math.max(1, Math.round(words / 220))} min` : "";

  return (
    <>
      <nav className={s.outline} aria-label="On this page">
        {list}
        <p>{size}</p>
      </nav>
      <details className={s.contents} ref={menu}>
        <summary>{headings[at]?.text ?? "Contents"}</summary>
        <div>
          {list}
          <p>{size}</p>
        </div>
      </details>
    </>
  );
}
