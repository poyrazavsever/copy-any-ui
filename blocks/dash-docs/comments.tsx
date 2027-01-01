import { Check, ChevronDown, ChevronUp, X } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-docs.module.css";
import { type Comment, ME } from "./data";

const GAP = 12;
type Anchors = Record<string, { top: number; end: number }>;
type Card = { id: string; want: number; height: number };

/** The card in hand stands exactly at its sentence; the others make room for it. */
const arrange = (cards: Card[], active: string | null) => {
  const list = [...cards].sort((a, b) => a.want - b.want);
  const y: number[] = [];
  const k = list.findIndex((c) => c.id === active);
  list.forEach((c, i) => {
    const free = i ? y[i - 1] + list[i - 1].height + GAP : Number.NEGATIVE_INFINITY;
    y[i] = i === k ? c.want : Math.max(c.want, free);
  });
  for (let i = k - 1; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - list[i].height - GAP);
  return Object.fromEntries(list.map((c, i) => [c.id, y[i]]));
};

/** Enter sends, Shift and Enter makes a new line. */
const send = (e: KeyboardEvent<HTMLTextAreaElement>) => {
  if (e.key !== "Enter" || e.shiftKey) return;
  e.preventDefault();
  e.currentTarget.form?.requestSubmit();
};

const textOf = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const box = e.currentTarget.elements.namedItem("text") as HTMLTextAreaElement;
  const text = box.value.trim();
  box.value = "";
  return text;
};

const Face = ({ name }: { name: string }) => (
  <i className={s.face} data-me={name === ME} aria-hidden="true">
    {name
      .split(" ")
      .map((w) => w[0])
      .join("")}
  </i>
);

export function Comments({
  comments,
  anchors,
  active,
  draft,
  onActive,
  onWrite,
  onCancel,
  onAnswer,
  onSettle,
}: {
  comments: Comment[];
  anchors?: Anchors;
  active: string | null;
  draft: string | null;
  onActive: (id: string | null) => void;
  onWrite: (id: string, text: string) => void;
  onCancel: (id: string) => void;
  onAnswer: (id: string, text: string) => void;
  onSettle: (id: string, settled: boolean) => void;
}) {
  const column = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<Record<string, number>>({});
  /** Settled just now: still drawn while it folds into its sentence. */
  const [folding, setFolding] = useState<string[]>([]);

  const alive = comments.filter((c) => !c.settled && (!anchors || anchors[c.id]));
  const settled = comments.filter((c) => c.settled && (!anchors || anchors[c.id]));
  const want = (id: string) =>
    (anchors?.[id]?.top ?? comments.find((c) => c.id === id)?.top ?? 0) - 15;
  const cards = [...alive.map((c) => c.id), ...(draft && anchors?.[draft] ? [draft] : [])].map(
    (id) => ({ id, want: want(id), height: heights[id] ?? 130 }),
  );
  const y = arrange(cards, active);
  const order = [...cards].sort((a, b) => a.want - b.want).map((c) => c.id);
  const here = active ? order.indexOf(active) : -1;

  // Cards grow with answers, so their heights are read after every change.
  useLayoutEffect(() => {
    const next: Record<string, number> = {};
    for (const e of column.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [])
      next[e.dataset.card ?? ""] = e.offsetHeight;
    setHeights((old) =>
      Object.keys(next).length === Object.keys(old).length &&
      Object.entries(next).every(([id, h]) => old[id] === h)
        ? old
        : next,
    );
  });

  useEffect(() => {
    if (!folding.length) return;
    const t = setTimeout(() => setFolding([]), 620);
    return () => clearTimeout(t);
  }, [folding]);

  const settle = (id: string) => {
    setFolding((f) => [...f, id]);
    onSettle(id, true);
  };
  const shown = comments.filter((c) => alive.includes(c) || folding.includes(c.id));

  return (
    <aside className={s.margin} aria-label="Comments" ref={column}>
      {settled.length > 0 && (
        <details className={s.settled}>
          <summary>{settled.length} settled</summary>
          <ul>
            {settled.map((c) => (
              <li key={c.id}>
                <p>{c.text}</p>
                <button type="button" onClick={() => onSettle(c.id, false)}>
                  Open again
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {shown.map((c) => {
        const folds = !alive.includes(c);
        const on = active === c.id && !folds;
        const at = anchors?.[c.id];
        return (
          // biome-ignore lint/a11y/useKeyWithClickEvents: the first button in the card does the same
          <article
            key={c.id}
            className={s.card}
            data-card={folds ? undefined : c.id}
            data-active={on}
            data-folds={folds}
            aria-label={`Comment by ${c.by}`}
            style={
              {
                "--y": `${folds ? want(c.id) : y[c.id]}px`,
                "--end": `${at?.end ?? 0}px`,
              } as CSSProperties
            }
            onClick={() => !folds && onActive(c.id)}
          >
            <button type="button" className={s.who} aria-expanded={on} disabled={folds}>
              <Face name={c.by} />
              <b>{c.by}</b>
              <span>{c.when}</span>
            </button>
            <p>{c.text}</p>
            {c.replies.map((r, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: answers are only added at the end
              <p key={i} className={s.reply}>
                <b>{r.by}</b> {r.text}
              </p>
            ))}
            {on && (
              <form
                onSubmit={(e) => {
                  const text = textOf(e);
                  if (text) onAnswer(c.id, text);
                }}
              >
                <textarea
                  name="text"
                  rows={1}
                  aria-label={`Answer ${c.by}`}
                  placeholder="Answer"
                  onKeyDown={send}
                />
                <button type="submit">Send</button>
                <button
                  type="button"
                  className={s.done}
                  onClick={(e) => {
                    e.stopPropagation();
                    settle(c.id);
                  }}
                >
                  <Check size={18} aria-hidden="true" />
                  Settle
                </button>
              </form>
            )}
          </article>
        );
      })}
      {draft && anchors?.[draft] && (
        <form
          className={s.card}
          data-card={draft}
          data-active="true"
          style={{ "--y": `${y[draft]}px` } as CSSProperties}
          onSubmit={(e) => {
            const text = textOf(e);
            if (text) onWrite(draft, text);
          }}
        >
          <textarea
            // biome-ignore lint/a11y/noAutofocus: you just asked to write here
            autoFocus
            name="text"
            rows={3}
            aria-label="Your comment"
            placeholder="What about these words?"
            onKeyDown={(e) => (e.key === "Escape" ? onCancel(draft) : send(e))}
          />
          <button type="submit">Comment</button>
          <button type="button" className={s.done} onClick={() => onCancel(draft)}>
            Cancel
          </button>
        </form>
      )}
      {order.length > 0 && !draft && (
        <div className={s.steps}>
          <button
            type="button"
            onClick={() => onActive(here < 0 ? order[0] : null)}
            aria-expanded={here >= 0}
          >
            {here < 0
              ? `${order.length} ${order.length === 1 ? "comment" : "comments"}`
              : `${here + 1} of ${order.length}`}
          </button>
          {here >= 0 && (
            <>
              <button
                type="button"
                aria-label="Comment before"
                disabled={here === 0}
                onClick={() => onActive(order[here - 1])}
              >
                <ChevronUp size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next comment"
                disabled={here === order.length - 1}
                onClick={() => onActive(order[here + 1])}
              >
                <ChevronDown size={20} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Close comments" onClick={() => onActive(null)}>
                <X size={20} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
