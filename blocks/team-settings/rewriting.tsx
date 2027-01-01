"use client";

import { useEffect, useRef, useState } from "react";
import s from "./team-settings.module.css";

type Word = { key: number; text: string; state: "old" | "new" | "going" };

/** Longest common run of words: what may stay when one sentence becomes another. */
function kept(from: string[], to: string[]) {
  const table = Array.from({ length: from.length + 1 }, () => new Array(to.length + 1).fill(0));
  for (let i = from.length - 1; i >= 0; i--)
    for (let j = to.length - 1; j >= 0; j--)
      table[i][j] =
        from[i] === to[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < from.length && j < to.length) {
    if (from[i] === to[j]) pairs.push([i++, j++]);
    else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** A sentence that, when it changes, rewrites itself from left to right, word by word. */
export function Rewriting({ text, strong }: { text: string; strong: string }) {
  const [words, setWords] = useState<Word[]>(() =>
    text.split(" ").map((word, key) => ({ key, text: word, state: "old" })),
  );
  const shown = useRef(words);
  const next = useRef(words.length);

  useEffect(() => {
    const show = (value: Word[]) => {
      shown.current = value;
      setWords(value);
    };
    const now = shown.current.filter((word) => word.state !== "going");
    const target = text.split(" ");
    if (now.map((word) => word.text).join(" ") === text) return;
    const fresh = (word: string, state: Word["state"]): Word => ({
      key: next.current++,
      text: word,
      state,
    });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(target.map((word) => fresh(word, "old")));
      return;
    }

    // one list with the words that go and the words that come, in reading order
    const pairs = [
      ...kept(
        now.map((word) => word.text),
        target,
      ),
      [now.length, target.length],
    ];
    const script: { word: Word; to: "stay" | "go" | "come" }[] = [];
    let i = 0;
    let j = 0;
    for (const [a, b] of pairs) {
      while (i < a) script.push({ word: now[i++], to: "go" });
      while (j < b) script.push({ word: fresh(target[j++], "new"), to: "come" });
      if (i < now.length && j < target.length) {
        script.push({ word: { ...now[i++], state: "old" }, to: "stay" });
        j++;
      }
    }

    const changes = script.flatMap((item, index) => (item.to === "stay" ? [] : [index]));
    let done = 0;
    const timer = setInterval(() => {
      done += 1;
      const reached = changes[done - 1] ?? script.length;
      show(
        script.flatMap(({ word, to }, index): Word[] => {
          if (to === "stay") return [word];
          if (to === "come") return index <= reached ? [word] : [];
          if (index < reached - 1) return [];
          return [{ ...word, state: index <= reached ? "going" : "old" }];
        }),
      );
      if (done > changes.length) clearInterval(timer);
    }, 45);
    return () => clearInterval(timer);
  }, [text]);

  const strongWords = strong.split(" ").length;
  return (
    <p className={s.sentence}>
      <span className={s.srOnly} aria-live="polite">
        {text}
      </span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={word.key} data-state={word.state} data-strong={index < strongWords}>
            {word.text}{" "}
          </span>
        ))}
      </span>
    </p>
  );
}
