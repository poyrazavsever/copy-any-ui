import {
  Check,
  Eye,
  FileText,
  Heart,
  type LucideIcon,
  MessageSquareText,
  Pin,
  ThumbsUp,
} from "lucide-react";
import s from "./dash-team-chat.module.css";
import {
  firstName,
  ME,
  type Message,
  PEOPLE,
  REACTIONS,
  type ReactionId,
  sentencesOf,
} from "./data";
import { RichText } from "./rich-text";
import { SetDrawing } from "./set-drawing";

const ICONS: Record<ReactionId, LucideIcon> = {
  yes: ThumbsUp,
  love: Heart,
  seen: Eye,
  done: Check,
};
const KINDS = Object.keys(REACTIONS) as ReactionId[];

export function MessageItem({
  message,
  follows,
  threadOpen,
  deciding,
  onReact,
  onThread,
  onPin,
  onDecide,
}: {
  message: Message;
  /** Same person as the message above: no name again. */
  follows: boolean;
  threadOpen?: boolean;
  /** The reader is choosing which sentence was decided. */
  deciding?: boolean;
  onReact: (id: string, kind: ReactionId) => void;
  onThread?: (id: string) => void;
  onPin?: (id: string, from: HTMLElement) => void;
  onDecide?: (id: string, sentence: string, from: HTMLElement) => void;
}) {
  const { id, who, text, replies } = message;
  const given = KINDS.filter((k) => message.reactions?.[k]?.length);

  return (
    <article
      aria-label={`${PEOPLE[who].name}, ${message.time}`}
      className={s.message}
      data-follows={follows || undefined}
      data-message={id}
      data-open={threadOpen || undefined}
      // A tap gives the focus that shows the tools on touch screens.
      tabIndex={-1}
    >
      {!follows && (
        <>
          <span aria-hidden="true" className={s.face} style={{ background: PEOPLE[who].tone }}>
            {PEOPLE[who].name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </span>
          <p className={s.who}>
            <strong>{PEOPLE[who].name}</strong> <span>{message.time}</span>
          </p>
        </>
      )}
      <p className={s.text} data-text="">
        {deciding ? (
          sentencesOf(text).map((sentence) => (
            <button
              className={s.sentence}
              key={sentence}
              onClick={(e) => onDecide?.(id, sentence, e.currentTarget)}
              type="button"
            >
              {sentence}
            </button>
          ))
        ) : (
          <RichText text={text} />
        )}
      </p>
      {deciding && <p className={s.ask}>Which sentence was decided? Esc leaves it.</p>}
      {message.drawing && <SetDrawing />}
      {message.file && (
        <p className={s.file}>
          <FileText aria-hidden="true" size={22} strokeWidth={1.6} />
          <strong>{message.file.name}</strong> {message.file.size}
        </p>
      )}
      {(given.length > 0 || (onThread && replies?.length)) && (
        <div className={s.under}>
          {given.map((k) => {
            const people = message.reactions?.[k] ?? [];
            const Icon = ICONS[k];
            return (
              <button
                aria-label={`${REACTIONS[k]}: ${people.map(firstName).join(", ")}`}
                aria-pressed={people.includes(ME)}
                className={s.given}
                key={k}
                onClick={() => onReact(id, k)}
                title={people.map(firstName).join(", ")}
                type="button"
              >
                <Icon aria-hidden="true" size={16} /> {people.length}
              </button>
            );
          })}
          {onThread && !!replies?.length && (
            <button
              aria-expanded={threadOpen}
              className={s.replies}
              onClick={() => onThread(id)}
              type="button"
            >
              {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
      )}
      <div className={s.tools}>
        {KINDS.map((k) => {
          const Icon = ICONS[k];
          return (
            <button
              aria-label={REACTIONS[k]}
              aria-pressed={!!message.reactions?.[k]?.includes(ME)}
              key={k}
              onClick={() => onReact(id, k)}
              title={REACTIONS[k]}
              type="button"
            >
              <Icon aria-hidden="true" size={18} />
            </button>
          );
        })}
        {onThread && (
          <button
            aria-label="Answer in a thread"
            onClick={() => onThread(id)}
            title="Answer in a thread"
            type="button"
          >
            <MessageSquareText aria-hidden="true" size={18} />
          </button>
        )}
        {onPin && (
          <button
            aria-label="Pin as decided"
            onClick={(e) => {
              const words = e.currentTarget
                .closest("article")
                ?.querySelector<HTMLElement>("[data-text]");
              if (words) onPin(id, words);
            }}
            title="Pin as decided"
            type="button"
          >
            <Pin aria-hidden="true" size={18} />
          </button>
        )}
      </div>
    </article>
  );
}
