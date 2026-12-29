"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import type { Topic } from "./data";

const TopicContext = createContext<{ topic: Topic; setTopic: (t: Topic) => void }>({
  topic: "My home",
  setTopic: () => {},
});

/** What the visitor wants to talk about: set by the lists, read by the call back form. */
export function TopicProvider({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<Topic>("My home");
  return <TopicContext value={{ topic, setTopic }}>{children}</TopicContext>;
}

export const useTopic = () => useContext(TopicContext);

export function AskLink({
  topic,
  className,
  children,
}: {
  topic: Topic;
  className?: string;
  children: ReactNode;
}) {
  const { setTopic } = useTopic();
  return (
    // biome-ignore lint/a11y/useValidAnchor: a real link to the form that also fills in its subject
    <a href="#call" className={className} onClick={() => setTopic(topic)}>
      {children}
    </a>
  );
}
