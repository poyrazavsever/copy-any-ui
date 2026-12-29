"use client";

import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { type Answer, EXAMPLES, KINDS, type Kind, MOST, type Question } from "./data";
import { flip } from "./reorder";

type Store = {
  stage: RefObject<HTMLDivElement | null>;
  name: string;
  rename: (name: string) => void;
  questions: Question[];
  answers: Answer[];
  loaded: string;
  news: string;
  edit: (id: string, change: Partial<Question>) => void;
  add: (kind: Kind) => string | undefined;
  remove: (id: string) => void;
  /** Moves a question to another place, 0 is the first. */
  move: (id: string, to: number) => void;
  load: (slug: string) => void;
  send: (values: Record<string, string>) => void;
};

const Context = createContext<Store | null>(null);

export function useForm() {
  const store = useContext(Context);
  if (!store) throw new Error("useForm needs a FormProvider around it");
  return store;
}

export function FormProvider({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const count = useRef(0);
  const [form, setForm] = useState({
    name: EXAMPLES[0].name,
    questions: EXAMPLES[0].questions,
    loaded: EXAMPLES[0].slug,
  });
  const [answers, setAnswers] = useState(EXAMPLES[0].answers);
  const [news, setNews] = useState("");

  const store = useMemo<Store>(() => {
    const { questions } = form;
    const arrange = (next: Question[], text: string, held?: string) =>
      flip(
        stage.current,
        () =>
          flushSync(() => {
            setForm((f) => ({ ...f, questions: next }));
            setNews(text);
          }),
        held,
      );
    return {
      stage,
      ...form,
      answers,
      news,
      rename: (name) => setForm((f) => ({ ...f, name })),
      edit: (id, change) =>
        setForm((f) => ({
          ...f,
          questions: f.questions.map((q) => (q.id === id ? { ...q, ...change } : q)),
        })),
      add: (kind) => {
        const made = KINDS.find((k) => k.kind === kind);
        if (!made || questions.length >= MOST) return;
        count.current += 1;
        const id = `new-${count.current}`;
        const next = { id, title: made.title, kind, required: false, options: "This, That" };
        arrange([...questions, next], `${made.title} added as question ${questions.length + 1}.`);
        return id;
      },
      remove: (id) => {
        const gone = questions.find((q) => q.id === id);
        arrange(
          questions.filter((q) => q.id !== id),
          `${gone?.title || "Question"} removed.`,
        );
      },
      move: (id, to) => {
        const mine = questions.find((q) => q.id === id);
        if (!mine) return;
        const next = questions.filter((q) => q.id !== id);
        const place = Math.max(0, Math.min(next.length, to));
        next.splice(place, 0, mine);
        arrange(next, `${mine.title} is now question ${place + 1} of ${next.length}.`, id);
      },
      load: (slug) => {
        const example = EXAMPLES.find((e) => e.slug === slug);
        if (!example) return;
        flip(stage.current, () =>
          flushSync(() => {
            setForm({ name: example.name, questions: example.questions, loaded: slug });
            setAnswers(example.answers);
            setNews(`${example.name} is in the editor.`);
          }),
        );
      },
      send: (values) => {
        count.current += 1;
        const id = `sent-${count.current}`;
        setAnswers((a) => [{ id, sent: "Just now", values }, ...a]);
      },
    };
  }, [form, answers, news]);

  return <Context.Provider value={store}>{children}</Context.Provider>;
}
