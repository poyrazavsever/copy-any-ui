import { useEffect, useRef, useState } from "react";
import { type Message, PEOPLE, THREADS } from "./data";

const DOTS_AFTER = 700;
const ANSWER_AFTER = 2600;

/** All chats, and the sample answers that come back by themselves. `reading` is the open chat. */
export function useThreads(reading: string | null) {
  const [people, setPeople] = useState(PEOPLE);
  const [threads, setThreads] = useState(THREADS);
  const [typing, setTyping] = useState<string[]>([]);
  const waiting = useRef<Record<string, ReturnType<typeof setTimeout>[]>>({});
  const answered = useRef<Record<string, number>>({});
  const made = useRef(0);
  const open = useRef(reading);

  useEffect(() => {
    open.current = reading;
  }, [reading]);

  useEffect(() => {
    const all = waiting.current;
    return () => Object.values(all).flat().forEach(clearTimeout);
  }, []);

  const put = (id: string, message: Omit<Message, "id" | "time" | "fresh">) => {
    made.current += 1;
    const next = { ...message, id: `new${made.current}`, time: "Now", fresh: true };
    setThreads((now) => ({ ...now, [id]: [...(now[id] ?? []), next] }));
  };

  const change = (id: string, part: Partial<(typeof PEOPLE)[number]>) =>
    setPeople((now) => now.map((one) => (one.id === id ? { ...one, ...part } : one)));

  const stopTyping = (id: string) => setTyping((now) => now.filter((one) => one !== id));

  const send = (id: string, text: string, reply?: string) => {
    put(id, { mine: true, text, reply });
    // Writing again before the answer is there: the other person starts over.
    waiting.current[id]?.forEach(clearTimeout);
    stopTyping(id);
    waiting.current[id] = [
      setTimeout(() => setTyping((now) => [...now, id]), DOTS_AFTER),
      setTimeout(() => {
        const answers = PEOPLE.find((one) => one.id === id)?.answers ?? [];
        const turn = answered.current[id] ?? 0;
        answered.current[id] = turn + 1;
        stopTyping(id);
        put(id, { mine: false, text: answers[turn % answers.length] ?? "Okay." });
        if (open.current !== id)
          setPeople((now) =>
            now.map((one) => (one.id === id ? { ...one, unread: one.unread + 1 } : one)),
          );
      }, ANSWER_AFTER),
    ];
  };

  const remove = (id: string, message: string) =>
    setThreads((now) => ({ ...now, [id]: (now[id] ?? []).filter((one) => one.id !== message) }));

  return { people, threads, typing, send, remove, change };
}
