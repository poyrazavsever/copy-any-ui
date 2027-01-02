import { Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Customer } from "./customers";
import s from "./quotes-stage.module.css";

type Word = { at: number; text: string; stressed: boolean; tail: string };

/** Cuts a quote into words. Punctuation straight after the stressed part stays outside its line. */
function toWords({ before, stressed, after }: Customer["quote"]): Word[] {
  const tail = after.match(/^[^\s]*/)?.[0] ?? "";
  const rest = after.slice(tail.length).trim();
  const plain = (text: string) => ({ text, stressed: false, tail: "" });
  const loud = stressed.split(" ").map((text) => ({ text, stressed: true, tail: "" }));
  loud[loud.length - 1].tail = tail;
  const words = [
    ...before.split(" ").map(plain),
    ...loud,
    ...(rest ? rest.split(" ").map(plain) : []),
  ].map((word, at) => ({ ...word, at }));
  words[0].text = `“${words[0].text}`;
  const last = words[words.length - 1];
  if (last.stressed) last.tail += "”";
  else last.text += "”";
  return words;
}

/** Words as text, with the stressed run in one unbroken mark. */
function runs(words: Word[]): ReactNode {
  const one = (word: Word) => (
    <Fragment key={word.at}>
      {word !== words[0] && !(word.stressed && !words[words.indexOf(word) - 1].stressed) && " "}
      <span data-word="">{word.text}</span>
    </Fragment>
  );
  const first = words.findIndex((word) => word.stressed);
  if (first < 0) return words.map(one);
  const loud = words.filter((word) => word.stressed);
  return (
    <>
      {words.slice(0, first).map(one)}
      {first > 0 && " "}
      <mark className={s.mark} data-mark="">
        {loud.map(one)}
      </mark>
      {loud[loud.length - 1].tail}
      {words.slice(first + loud.length).map(one)}
    </>
  );
}

/**
 * The browser wraps the quote first; then every line it made gets a mask of its own,
 * so the stage can move the text line by line. A new width starts this over.
 */
export function Quote({ quote }: { quote: Customer["quote"] }) {
  const text = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<Word[][] | null>(null);
  const words = toWords(quote);

  useLayoutEffect(() => {
    if (lines || !text.current) return;
    const spans = [...text.current.querySelectorAll<HTMLElement>("[data-word]")];
    const found: Word[][] = [];
    let top = Number.NEGATIVE_INFINITY;
    for (const word of toWords(quote)) {
      const y = spans[word.at].getBoundingClientRect().top;
      if (y > top + 8) found.push([]);
      top = y;
      found[found.length - 1].push(word);
    }
    setLines(found);
  }, [lines, quote]);

  useEffect(() => {
    const el = text.current;
    if (!el) return;
    let width = el.clientWidth;
    let here = true;
    const again = () => here && setLines(null);
    const watch = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      again();
    });
    watch.observe(el);
    document.fonts.ready.then(again);
    return () => {
      here = false;
      watch.disconnect();
    };
  }, []);

  return (
    <p ref={text} className={s.text}>
      {lines
        ? lines.map((line) => (
            <Fragment key={line[0].at}>
              <span className={s.line}>
                <span className={s.inner} data-line="">
                  {runs(line)}
                </span>
              </span>{" "}
            </Fragment>
          ))
        : runs(words)}
    </p>
  );
}
