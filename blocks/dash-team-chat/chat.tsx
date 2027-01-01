"use client";

import { ArrowDown, Search, X } from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Composer } from "./composer";
import s from "./dash-team-chat.module.css";
import { sentencesOf } from "./data";
import { Decided, type Lift } from "./decided";
import { Found } from "./found";
import { MessageItem } from "./message";
import { Thread } from "./thread";
import { unreadOf, useChat } from "./use-chat";

export function Chat() {
  const chat = useChat();
  const { channel } = chat;
  const scroller = useRef<HTMLDivElement>(null);
  const [thread, setThread] = useState<string | null>("s4");
  const [touched, setTouched] = useState(false);
  const [deciding, setDeciding] = useState<string | null>(null);
  const [lift, setLift] = useState<Lift | null>(null);
  const [find, setFind] = useState("");
  /** A message to bring into view once it is drawn. */
  const [show, setShow] = useState<{ id: string } | null>(null);

  const landed = useCallback(() => setLift(null), []);
  const openThread = (id: string | null) => {
    setTouched(true);
    setThread(id);
  };
  const open = (id: string) => {
    setFind("");
    setDeciding(null);
    setLift(null);
    if (id !== channel.id) openThread(null);
    chat.open(id);
  };
  const decide = (message: string, sentence: string, from: HTMLElement) => {
    setDeciding(null);
    if (channel.decided.some((d) => d.sentence === sentence)) return;
    setLift({ sentence, from: from.getBoundingClientRect() });
    chat.decide({ message, sentence });
  };
  const pin = (id: string, words: HTMLElement) => {
    const text = channel.messages.find((m) => m.id === id)?.text ?? "";
    if (sentencesOf(text).length === 1) decide(id, text, words);
    else setDeciding(deciding === id ? null : id);
  };

  useEffect(() => {
    const el = show && scroller.current?.querySelector<HTMLElement>(`[data-message="${show.id}"]`);
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      block: "center",
      behavior: still ? "auto" : "smooth",
    });
    if (still) return;
    const blink = el.animate(
      [{ backgroundColor: "var(--sec-lift)" }, { backgroundColor: "transparent" }],
      { duration: 1600, easing: "ease-in" },
    );
    return () => blink.cancel();
  }, [show]);

  useEffect(() => {
    if (!deciding) return;
    const leave = (e: KeyboardEvent) => e.key === "Escape" && setDeciding(null);
    addEventListener("keydown", leave);
    return () => removeEventListener("keydown", leave);
  }, [deciding]);

  /** How many new messages wait below the visible part. */
  const [below, setBelow] = useState(0);
  const fresh = chat.line
    ? channel.messages.length - channel.messages.findIndex((m) => m.id === chat.line)
    : 0;
  const searching = !!find.trim();
  useEffect(() => {
    const box = scroller.current;
    const el = box?.querySelector(`[data-message="${chat.line}"]`);
    setBelow(0);
    if (!box || !el || searching) return;
    const watch = new IntersectionObserver(([e]) => setBelow(e.isIntersecting ? 0 : fresh), {
      root: box,
      rootMargin: "10000px 0px 0px",
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [chat.line, fresh, searching]);

  const origin = channel.messages.find((m) => m.id === thread);

  return (
    <div className={s.app}>
      <nav aria-label="Channels" className={s.side}>
        <p className={s.brand}>Flywheel Scenery</p>
        <ul>
          {chat.channels.map((c) => {
            const unread = c.id === channel.id ? 0 : unreadOf(c);
            return (
              <li key={c.id}>
                <button
                  aria-current={c.id === channel.id ? "page" : undefined}
                  onClick={() => open(c.id)}
                  type="button"
                >
                  <strong>#{c.id}</strong>
                  {unread > 0 && (
                    <em>
                      {unread}
                      <i className={s.hidden}> new</i>
                    </em>
                  )}
                  <span>{c.about}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={s.play}>
          The Tide Clerk
          <span>opens Thursday 18 March</span>
        </p>
      </nav>

      <div className={s.main}>
        <header className={s.top}>
          <h1>#{channel.id}</h1>
          <p>{channel.about}</p>
          <search className={s.search}>
            <Search aria-hidden="true" size={18} />
            <input
              aria-label="Search every channel"
              onChange={(e) => setFind(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setFind("")}
              placeholder="Search"
              type="text"
              value={find}
            />
            {find && (
              <button aria-label="Clear the search" onClick={() => setFind("")} type="button">
                <X aria-hidden="true" size={18} />
              </button>
            )}
          </search>
        </header>

        {find.trim() ? (
          <Found
            channels={chat.channels}
            find={find}
            onShow={(id, message, inThread) => {
              open(id);
              if (inThread) openThread(inThread);
              setShow({ id: message });
            }}
          />
        ) : (
          <>
            <Decided
              channel={channel}
              lift={lift}
              onLanded={landed}
              onRemove={chat.undecide}
              onShow={(id) => setShow({ id })}
            />
            <div
              className={s.room}
              data-first={touched ? undefined : ""}
              data-thread={origin ? "" : undefined}
            >
              <div
                aria-label={`Messages in ${channel.id}`}
                className={s.messages}
                key={channel.id}
                ref={scroller}
                role="log"
                // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling list must be reachable by keyboard
                tabIndex={0}
              >
                {channel.messages.map((m, i) => {
                  const above = channel.messages[i - 1];
                  const newDay = above?.day !== m.day;
                  const isNew = chat.line === m.id;
                  return (
                    <Fragment key={m.id}>
                      {(newDay || isNew) && (
                        <p className={s.day} data-new={isNew || undefined}>
                          {isNew ? "New since you were here" : m.day}
                        </p>
                      )}
                      <MessageItem
                        deciding={deciding === m.id}
                        follows={above?.who === m.who && !newDay && !isNew}
                        message={m}
                        onDecide={decide}
                        onPin={pin}
                        onReact={chat.toggleReaction}
                        onThread={(id) =>
                          openThread(thread === id && (touched || innerWidth > 1180) ? null : id)
                        }
                        threadOpen={thread === m.id}
                      />
                    </Fragment>
                  );
                })}
              </div>
              {below > 0 && (
                <button
                  className={s.below}
                  onClick={() => chat.line && setShow({ id: chat.line })}
                  type="button"
                >
                  <ArrowDown aria-hidden="true" size={18} />
                  {below} new
                </button>
              )}
              {origin && (
                <Thread
                  first={!touched}
                  key={origin.id}
                  message={origin}
                  onClose={() => openThread(null)}
                  onReact={chat.toggleReaction}
                  onSend={(text) => chat.send(text, origin.id)}
                  scroller={scroller}
                />
              )}
            </div>
            <div className={s.write}>
              <Composer
                key={channel.id}
                label={`Write to #${channel.id}`}
                onSend={(text) => setShow({ id: chat.send(text) })}
              />
              <p>Enter sends. Type @ to call somebody.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
