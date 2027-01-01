import s from "./dash-team-chat.module.css";
import { type Channel, firstName, type Message } from "./data";
import { RichText } from "./rich-text";

type Hit = { message: Message; thread?: string };

const search = (channel: Channel, word: string): Hit[] =>
  channel.messages
    .flatMap((m) => [
      { message: m },
      ...(m.replies ?? []).map((r) => ({ message: r, thread: m.id })),
    ])
    .filter((h) => h.message.text.toLowerCase().includes(word));

export function Found({
  channels,
  find,
  onShow,
}: {
  channels: Channel[];
  find: string;
  onShow: (channel: string, message: string, thread?: string) => void;
}) {
  const word = find.trim().toLowerCase();
  const all = channels
    .map((c) => ({ id: c.id, hits: search(c, word) }))
    .filter((c) => c.hits.length);
  const count = all.reduce((n, c) => n + c.hits.length, 0);

  return (
    <div className={s.found}>
      <p role="status">
        {count
          ? `${count} ${count === 1 ? "message" : "messages"} with "${find.trim()}"`
          : `Nobody has written "${find.trim()}" yet.`}
      </p>
      {all.map((c) => (
        <section key={c.id}>
          <h2>#{c.id}</h2>
          <ul>
            {c.hits.map(({ message, thread }) => (
              <li key={message.id}>
                <button onClick={() => onShow(c.id, thread ?? message.id, thread)} type="button">
                  <span>
                    {firstName(message.who)}, {message.day}
                    {thread && ", in a thread"}
                  </span>
                  <RichText find={word} text={message.text} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
