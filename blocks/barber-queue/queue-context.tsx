"use client";

import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { JoinDialog } from "./join-dialog";
import {
  type Action,
  type CutId,
  forecast,
  hasYou,
  isCalled,
  LAST_NAME,
  MINUTE,
  ordinal,
  reduce,
  START,
  type State,
  type Turn,
} from "./shop";

type Queue = {
  state: State;
  turns: Turn[];
  /** Your place in the row, from 1. Zero when you are not in it. */
  place: number;
  inShop: boolean;
  called: boolean;
  /** The list is closed for today. */
  over: boolean;
  running: boolean;
  setRunning: (on: boolean) => void;
  dispatch: Dispatch<Action>;
  openJoin: (cut?: CutId) => void;
};

const Context = createContext<Queue | null>(null);

export function useQueue() {
  const queue = useContext(Context);
  if (!queue) throw new Error("useQueue needs a QueueProvider");
  return queue;
}

export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, START);
  const [running, setRunning] = useState(true);
  const [joining, setJoining] = useState<{ cut: CutId } | null>(null);
  const live = useRef<HTMLDivElement>(null);

  const turns = useMemo(() => forecast(state), [state]);
  const place = state.waiting.findIndex((p) => p.you) + 1;
  const called = isCalled(state);
  const over = state.clock >= LAST_NAME;
  const ticking = running && !called && !joining && !over;

  // With reduced motion the clock waits until somebody presses Go on.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setRunning(false);
  }, []);

  // The clock only runs while somebody can see the queue.
  useEffect(() => {
    const box = live.current;
    if (!ticking || !box) return;
    let seen = false;
    let timer = 0;
    const update = () => {
      clearInterval(timer);
      timer = 0;
      if (seen && !document.hidden)
        timer = window.setInterval(() => dispatch({ type: "tick" }), MINUTE);
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    });
    for (const part of box.querySelectorAll("[data-live]")) io.observe(part);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ticking]);

  const spoken = called
    ? `Your turn. Chair ${state.chairs.findIndex((c) => c.called) + 1} is free.`
    : place
      ? `You are ${ordinal(place)} in the row.`
      : "";

  return (
    <Context
      value={{
        state,
        turns,
        place,
        inShop: hasYou(state),
        called,
        over,
        running,
        setRunning,
        dispatch,
        openJoin: (cut = "dry") => setJoining({ cut }),
      }}
    >
      <div ref={live}>
        {children}
        <p
          role="status"
          style={{
            position: "absolute",
            clipPath: "inset(50%)",
            width: 1,
            height: 1,
            overflow: "hidden",
            margin: 0,
            top: 0,
          }}
        >
          {spoken}
        </p>
        {joining && (
          <JoinDialog
            first={joining.cut}
            turn={turns[turns.length - 1]}
            place={state.waiting.length + 1}
            clock={state.clock}
            onClose={() => setJoining(null)}
            onJoin={(name, cut) => {
              dispatch({ type: "join", name, cut });
              setRunning(true);
              setJoining(null);
              const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
              document
                .getElementById("queue")
                ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
            }}
          />
        )}
      </div>
    </Context>
  );
}
