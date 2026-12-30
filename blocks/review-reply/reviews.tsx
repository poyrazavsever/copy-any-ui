"use client";

import { ChevronDown } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Bar } from "./bar";
import {
  arrange,
  average,
  monthName,
  type Note,
  notes,
  type Order,
  orders,
  owner,
  type Topic,
  topics,
} from "./notes";
import s from "./review-reply.module.css";
import { useRegroup } from "./use-regroup";
import { Write } from "./write";

const theme = {
  "--sec-bg": "#cde6fb",
  "--sec-fg": "#13244a",
  "--sec-muted": "#4a5b80",
  "--sec-accent": "#ff7d68",
  "--sec-accent-fg": "#13244a",
  "--sec-paper": "#ffffff",
  "--sec-step": "#d3dfee",
  "--sec-error": "#b3261e",
} as CSSProperties;

export function Reviews({ display, body }: { display: string; body: string }) {
  const [own, setOwn] = useState<Note[]>([]);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [order, setOrder] = useState<Order>("unhappy");
  const [open, setOpen] = useState<string[]>(["friday", "sign"]);
  const [sent, setSent] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const all = useMemo(() => [...own, ...notes], [own]);
  const shown = useMemo(() => arrange(all, topic, order), [all, topic, order]);
  const change = useMemo(() => ({ shown, open }), [shown, open]);
  const remember = useRegroup(list, change);
  const mean = average(shown);

  useEffect(() => {
    if (!sent) return;
    const item = list.current?.querySelector<HTMLElement>(`[data-id="${sent}"]`);
    item?.focus({ preventScroll: true });
    item?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [sent]);

  const toggle = (id: string) => {
    remember();
    setOpen((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  };

  const add = (note: Omit<Note, "id">) => {
    remember();
    const id = `own-${own.length + 1}`;
    setOwn((before) => [{ ...note, id }, ...before]);
    setTopic(null);
    setOrder("newest");
    setSent(id);
  };

  return (
    <section
      aria-labelledby="review-reply-title"
      className={s.root}
      style={{ ...theme, "--font-display": display, "--font-body": body } as CSSProperties}
    >
      <header className={s.head}>
        <h2 id="review-reply-title">
          Somebody <span>was unhappy</span>
        </h2>
        <div className={s.side}>
          <div aria-live="polite" className={s.mean}>
            <strong>{mean.toFixed(1)}</strong>
            <div>
              <Bar value={mean} />
              <p>
                of 5, from {shown.length} {shown.length === 1 ? "note" : "notes"}
                {topic ? ` about ${topic.toLowerCase()}` : ""}
              </p>
            </div>
          </div>
          <p className={s.intro}>
            So we left it up, next to our answer and what we changed. The happy notes are here too.
          </p>
        </div>
      </header>

      <div className={s.tools}>
        <fieldset className={s.topics}>
          <legend className={s.hidden}>Show notes about</legend>
          {[null, ...topics].map((t) => {
            const count = arrange(all, t, order).length;
            return (
              <button
                aria-pressed={topic === t}
                key={t ?? "all"}
                onClick={() => {
                  remember();
                  setTopic(t);
                }}
                type="button"
              >
                {t ?? "Everything"} <span>{count}</span>
              </button>
            );
          })}
        </fieldset>
        <label className={s.order}>
          <span className={s.hidden}>Order</span>
          <select
            onChange={(e) => {
              remember();
              setOrder(e.target.value as Order);
            }}
            value={order}
          >
            {(Object.keys(orders) as Order[]).map((key) => (
              <option key={key} value={key}>
                {orders[key]}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" size={20} />
        </label>
      </div>

      <ul className={s.notes} ref={list}>
        {shown.map((note) => {
          const out = open.includes(note.id);
          return (
            <li className={s.item} data-id={note.id} key={note.id} tabIndex={-1}>
              <article className={s.note}>
                <blockquote>{note.text}</blockquote>
                <footer>
                  <p>
                    <strong>{note.name}</strong> <span>{monthName(note.month)}</span>
                  </p>
                  <p className={s.score}>
                    <Bar value={note.score} />
                    <span>{note.score} of 5</span>
                  </p>
                </footer>
              </article>
              {note.reply && (
                <div className={s.pocket}>
                  <div className={s.slip} data-open={out || undefined} data-slip="">
                    <div className={s.say} id={`review-reply-${note.id}`}>
                      <div>
                        <p>{note.reply.text}</p>
                        {note.reply.change && (
                          <p>
                            <strong>Since then:</strong> {note.reply.change}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      aria-controls={`review-reply-${note.id}`}
                      aria-expanded={out}
                      onClick={() => toggle(note.id)}
                      type="button"
                    >
                      {out ? `${owner}, owner` : `${owner} answered`}
                      <ChevronDown aria-hidden="true" size={22} />
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className={s.sample}>
        These notes are sample text. Put the real words of your own customers here.
      </p>

      <Write onSend={add} />
    </section>
  );
}
