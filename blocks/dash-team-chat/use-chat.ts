import { useState } from "react";
import { CHANNELS, type Channel, type Decision, ME, type Message, type ReactionId } from "./data";

const react = (message: Message, id: string, kind: ReactionId): Message => {
  if (message.id !== id)
    return message.replies
      ? { ...message, replies: message.replies.map((r) => react(r, id, kind)) }
      : message;
  const before = message.reactions?.[kind] ?? [];
  const after = before.includes(ME) ? before.filter((p) => p !== ME) : [...before, ME];
  return { ...message, reactions: { ...message.reactions, [kind]: after } };
};

/** All of the chat's state. Swap the setters for calls to your own server. */
export function useChat() {
  const [channels, setChannels] = useState<Channel[]>(CHANNELS);
  const [current, setCurrent] = useState(CHANNELS[0].id);
  /** Where the line "New" is drawn while a channel is open. */
  const [line, setLine] = useState(CHANNELS[0].unread);
  const [sent, setSent] = useState(0);

  const channel = channels.find((c) => c.id === current) as Channel;
  const edit = (change: (c: Channel) => Channel, id = current) =>
    setChannels((all) => all.map((c) => (c.id === id ? change(c) : c)));

  const open = (id: string) => {
    if (id === current) return;
    edit((c) => ({ ...c, unread: undefined }));
    edit((c) => ({ ...c, unread: undefined }), id);
    setLine(channels.find((c) => c.id === id)?.unread);
    setCurrent(id);
  };
  const send = (text: string, thread?: string) => {
    const message: Message = {
      id: `new${sent}`,
      who: ME,
      day: "Tuesday 2 March",
      time: "now",
      text,
    };
    setSent(sent + 1);
    if (!thread) setLine(undefined);
    edit((c) => ({
      ...c,
      unread: undefined,
      messages: thread
        ? c.messages.map((m) =>
            m.id === thread ? { ...m, replies: [...(m.replies ?? []), message] } : m,
          )
        : [...c.messages, message],
    }));
    return message.id;
  };
  const toggleReaction = (id: string, kind: ReactionId) =>
    edit((c) => ({ ...c, messages: c.messages.map((m) => react(m, id, kind)) }));
  const decide = (decision: Decision) => edit((c) => ({ ...c, decided: [decision, ...c.decided] }));
  const undecide = (sentence: string) =>
    edit((c) => ({
      ...c,
      decided: c.decided.filter((d) => d.sentence !== sentence),
    }));

  return {
    channels,
    channel,
    line,
    open,
    send,
    toggleReaction,
    decide,
    undecide,
  };
}

/** Messages that came after the last one you have read. */
export const unreadOf = (c: Channel) =>
  c.unread ? c.messages.length - c.messages.findIndex((m) => m.id === c.unread) : 0;
