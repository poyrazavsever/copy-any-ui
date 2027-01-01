import { Check } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { fits, open, type Wish, type Word, words } from "./seats";
import s from "./shop-filters.module.css";

function Choice({
  word,
  after,
  wish,
  isOpen,
  onOpen,
  onPick,
}: {
  word: (typeof words)[number];
  /** The comma or full stop that stays with the word when the line breaks. */
  after: string;
  wish: Wish;
  isOpen: boolean;
  onOpen: (word: Word | null) => void;
  onPick: (wish: Wish) => void;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const now = word.options.find((o) => o.value === wish[word.id]) ?? word.options[0];

  useEffect(() => {
    if (!isOpen) return;
    const el = box.current;
    el?.querySelector<HTMLElement>("[aria-checked=true]")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => {
      if (!el?.contains(e.target as Node)) onOpen(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [isOpen, onOpen]);

  const keys = (e: KeyboardEvent) => {
    if (!isOpen) return;
    const all = [...(box.current?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? [])];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      all[(at + step + all.length) % all.length]?.focus();
    } else if (e.key === "Escape") {
      onOpen(null);
      button.current?.focus();
    } else if (e.key === "Tab") onOpen(null);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only listens for the arrow keys of the menu inside
    <span className={s.choice} ref={box} onKeyDown={keys}>
      <button
        ref={button}
        className={s.word}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${word.name}: ${now.text}`}
        data-set={wish[word.id] !== open[word.id]}
        onClick={() => onOpen(isOpen ? null : word.id)}
      >
        {now.text}
      </button>
      {after}
      {isOpen && (
        <span className={s.menu} role="menu" aria-label={word.name}>
          {word.options.map((o) => {
            const next = { ...wish, [word.id]: o.value } as Wish;
            const count = fits(next).length;
            const on = o.value === wish[word.id];
            return (
              <button
                key={o.text}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                data-none={count === 0}
                onClick={() => {
                  onPick(next);
                  onOpen(null);
                  button.current?.focus({ preventScroll: true });
                }}
              >
                <Check aria-hidden="true" />
                {o.text}
                <span>
                  {count}
                  <span className={s.hidden}> {count === 1 ? "fits" : "fit"}</span>
                </span>
              </button>
            );
          })}
        </span>
      )}
    </span>
  );
}

export function Sentence({ wish, onPick }: { wish: Wish; onPick: (wish: Wish) => void }) {
  const [now, setNow] = useState<Word | null>(null);
  const choice = (id: Word, after = "") => (
    <Choice
      word={words.find((w) => w.id === id) ?? words[0]}
      after={after}
      wish={wish}
      isOpen={now === id}
      onOpen={setNow}
      onPick={onPick}
    />
  );
  return (
    <fieldset className={s.sentence}>
      <legend className={s.hidden}>What you are looking for</legend>
      {choice("kind")} for {choice("room", ",")} {choice("price", ",")} {choice("width", ",")} in{" "}
      {choice("look", ".")}
    </fieldset>
  );
}
