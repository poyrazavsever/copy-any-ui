import { Archive, ArrowLeft, Inbox, Mail as MailIcon, Star } from "lucide-react";
import { type FormEvent, type RefObject, useEffect, useRef } from "react";
import s from "./dash-mail.module.css";
import { type Label, type Mail, ME, TEAM } from "./data";
import { LabelMenu, LaterMenu, laterText } from "./menus";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export type Menu = "later" | "label" | null;

export function Reader({
  mail,
  menu,
  draft,
  field,
  onMenu,
  onBack,
  onStar,
  onUnread,
  onPlace,
  onLater,
  onLabel,
  onDraft,
  onSend,
}: {
  mail: Mail;
  menu: Menu;
  draft: string;
  field: RefObject<HTMLTextAreaElement | null>;
  onMenu: (menu: Menu) => void;
  onBack: () => void;
  onStar: () => void;
  onUnread: () => void;
  onPlace: (place: "inbox" | "archive") => void;
  onLater: (day: number) => void;
  onLabel: (label: Label) => void;
  onDraft: (text: string) => void;
  onSend: () => void;
}) {
  const scroll = useRef<HTMLDivElement>(null);
  const count = mail.thread.length;
  const last = useRef({ id: mail.id, count });

  // Another mail starts at its top. A new answer is brought into view.
  useEffect(() => {
    const box = scroll.current;
    if (!box) return;
    const grew = last.current.id === mail.id && count > last.current.count;
    const other = last.current.id !== mail.id;
    last.current = { id: mail.id, count };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (other) box.scrollTop = 0;
    else if (grew) {
      const message = box.querySelector("article:last-of-type");
      message?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    }
  }, [mail.id, count]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    onSend();
  };
  const first = mail.name.split(" ")[0];

  return (
    <section className={s.reader} aria-label="Open mail">
      <div className={s.tools}>
        <button type="button" className={s.back} onClick={onBack}>
          <ArrowLeft aria-hidden />
          <span>List</span>
        </button>
        {mail.place === "inbox" && (
          <button type="button" title="Archive (E)" onClick={() => onPlace("archive")}>
            <Archive aria-hidden />
            <span>Archive</span>
          </button>
        )}
        {(mail.place === "archive" || mail.place === "later") && (
          <button type="button" onClick={() => onPlace("inbox")}>
            <Inbox aria-hidden />
            <span>To inbox</span>
          </button>
        )}
        {mail.place !== "sent" && (
          <LaterMenu
            open={menu === "later"}
            onOpen={(o) => onMenu(o ? "later" : null)}
            onPick={onLater}
          />
        )}
        <LabelMenu
          open={menu === "label"}
          onOpen={(o) => onMenu(o ? "label" : null)}
          chosen={mail.labels}
          onToggle={onLabel}
        />
        {mail.place !== "sent" && (
          <button
            type="button"
            title="Unread (U)"
            className={s.unreadTool}
            aria-pressed={mail.unread}
            onClick={onUnread}
          >
            <MailIcon aria-hidden />
            <span>{mail.unread ? "Mark read" : "Mark unread"}</span>
          </button>
        )}
        <button
          type="button"
          className={s.star}
          title="Star (S)"
          aria-label="Star"
          aria-pressed={mail.star}
          onClick={onStar}
        >
          <Star aria-hidden />
        </button>
      </div>

      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling text must be reachable with the keyboard */}
      <section ref={scroll} className={s.scroll} tabIndex={0} aria-label="Conversation">
        <header>
          <h2>{mail.subject}</h2>
          {(mail.labels.length > 0 || mail.until) && (
            <p className={s.marks}>
              {mail.labels.map((l) => (
                <span key={l} className={s.label}>
                  {l}
                </span>
              ))}
              {mail.until && laterText(mail.until)}
            </p>
          )}
        </header>
        {mail.thread.map((m) => (
          <article key={m.id} data-mine={m.who === ME}>
            <header>
              <span className={s.face} aria-hidden="true">
                {initials(m.who)}
              </span>
              <p>
                <b>{m.who}</b>
                <span>{m.who === ME ? TEAM : mail.address}</span>
              </p>
              <time>{m.when}</time>
            </header>
            {m.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </article>
        ))}
      </section>

      <form className={s.answer} onSubmit={send}>
        <textarea
          ref={field}
          rows={2}
          aria-label={`Answer to ${mail.name}`}
          placeholder={`Answer ${first}`}
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onSend();
            if (e.key === "Escape") e.currentTarget.blur();
          }}
        />
        <button type="submit" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
