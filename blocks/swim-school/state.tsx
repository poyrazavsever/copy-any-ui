"use client";

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { LevelId, Who } from "./school";

type School = {
  who: Who;
  setWho: (who: Who) => void;
  /** 0 to 3: the question on show. */
  step: number;
  setStep: (step: number) => void;
  level: LevelId | null;
  setLevel: (level: LevelId | null) => void;
  /** Id of the group or holiday week in the booking form. */
  choice: string;
  setChoice: (id: string) => void;
};

const Context = createContext<School | null>(null);

export function SchoolProvider({ children }: { children: ReactNode }) {
  const [who, setWho] = useState<Who>("child");
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState<LevelId | null>(null);
  const [choice, setChoice] = useState("");
  const value = useMemo(
    () => ({ who, setWho, step, setStep, level, setLevel, choice, setChoice }),
    [who, step, level, choice],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSchool() {
  const school = useContext(Context);
  if (!school) throw new Error("useSchool needs a SchoolProvider");
  return school;
}

/** A plain link to another part of the page that also sets something on the way. */
export function Jump({
  to,
  onJump,
  ...rest
}: { to: `#${string}`; onJump: () => void } & Omit<ComponentProps<"a">, "href" | "onClick">) {
  // biome-ignore lint/a11y/useValidAnchor: it does move to that part of the page
  return <a href={to} onClick={onJump} {...rest} />;
}

const REST_AFTER = 60_000;

/** True while the element is on screen, the tab is open and somebody was here in the last minute. */
export function useAwake(ref: RefObject<Element | null>) {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let onScreen = false;
    let timer = 0;
    const wake = () => {
      window.clearTimeout(timer);
      const go = onScreen && !document.hidden;
      setAwake(go);
      if (go) timer = window.setTimeout(() => setAwake(false), REST_AFTER);
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    observer.observe(element);
    const events = ["pointermove", "pointerdown", "keydown", "scroll"] as const;
    for (const name of events) window.addEventListener(name, wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      for (const name of events) window.removeEventListener(name, wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [ref]);
  return awake;
}
