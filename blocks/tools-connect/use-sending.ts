import { useCallback, useEffect, useRef, useState } from "react";
import { START, TOOLS, type Tool, type ToolId } from "./data";
import type { Way } from "./geometry";
import { leaves, TRAVEL } from "./timing";

const ALL = { over: 9, back: 9 };
const NONE = { over: 0, back: 0 };

/** Which tools are connected, which one is shown, and how many parcels have arrived. */
export function useSending() {
  const [shownId, setShownId] = useState<ToolId>(START.shown);
  const [connected, setConnected] = useState<ToolId[]>(START.connected);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState<Record<Way, number>>(ALL);
  const timers = useRef<number[]>([]);

  const shown = TOOLS.find((tool) => tool.id === shownId) as Tool;

  const stop = useCallback(() => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  }, []);

  useEffect(() => stop, [stop]);

  const send = useCallback(
    (tool: Tool) => {
      stop();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setRun(0);
        setDone(ALL);
        return;
      }
      setRun((n) => n + 1);
      setDone(NONE);
      for (const way of ["over", "back"] as const) {
        tool[way].forEach((_, i) => {
          timers.current.push(
            window.setTimeout(
              () => setDone((d) => ({ ...d, [way]: i + 1 })),
              leaves(way, i) + TRAVEL - 60,
            ),
          );
        });
      }
    },
    [stop],
  );

  const pick = (tool: Tool) => {
    setShownId(tool.id);
    setConnected((list) => (list.includes(tool.id) ? list : [...list, tool.id]));
    send(tool);
  };

  const disconnect = () => {
    stop();
    setDone(NONE);
    setConnected((list) => list.filter((id) => id !== shownId));
  };

  return { shown, connected, run, done, send, pick, disconnect };
}
