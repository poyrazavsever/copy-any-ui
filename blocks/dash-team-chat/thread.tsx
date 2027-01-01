import { X } from "lucide-react";
import { type RefObject, useLayoutEffect, useRef } from "react";
import { Composer } from "./composer";
import s from "./dash-team-chat.module.css";
import { firstName, type Message, type ReactionId } from "./data";
import { MessageItem } from "./message";

/** Keeps the sheet level with its message while the channel scrolls. */
function useBeside(
  sheet: RefObject<HTMLElement | null>,
  scroller: RefObject<HTMLElement | null>,
  message: string,
) {
  useLayoutEffect(() => {
    const el = sheet.current;
    const box = scroller.current;
    const origin = box?.querySelector(`[data-message="${message}"]`);
    if (!el || !box || !origin) return;
    const place = () => {
      const top = origin.getBoundingClientRect().top - box.getBoundingClientRect().top;
      const last = box.clientHeight - el.offsetHeight - 16;
      el.style.setProperty("--top", `${Math.max(0, Math.min(top, last))}px`);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(el);
    watch.observe(box);
    box.addEventListener("scroll", place, { passive: true });
    return () => {
      watch.disconnect();
      box.removeEventListener("scroll", place);
    };
  });
}

export function Thread({
  message,
  first,
  scroller,
  onReact,
  onSend,
  onClose,
}: {
  message: Message;
  /** Open from the start: shown only where there is room beside the channel. */
  first: boolean;
  scroller: RefObject<HTMLElement | null>;
  onReact: (id: string, kind: ReactionId) => void;
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const sheet = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const replies = message.replies ?? [];
  const count = replies.length;
  useBeside(sheet, scroller, message.id);

  useLayoutEffect(() => {
    if (count) list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [count]);

  return (
    <section
      aria-label={`Thread under ${firstName(message.who)}'s message`}
      className={s.thread}
      data-first={first || undefined}
      ref={sheet}
    >
      <header>
        <h2>
          {count
            ? `${count} ${count === 1 ? "reply" : "replies"} to ${firstName(message.who)}`
            : `Answer ${firstName(message.who)}`}
        </h2>
        <button aria-label="Close the thread" onClick={onClose} type="button">
          <X aria-hidden="true" size={20} />
        </button>
      </header>
      <p className={s.origin}>{message.text}</p>
      <div aria-live="polite" className={s.answers} ref={list}>
        {replies.map((r, i) => (
          <MessageItem
            follows={replies[i - 1]?.who === r.who}
            key={r.id}
            message={r}
            onReact={onReact}
          />
        ))}
      </div>
      <Composer label="Answer here" onSend={onSend} />
    </section>
  );
}
