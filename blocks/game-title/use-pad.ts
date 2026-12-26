import { useEffect, useRef } from "react";
import type { Action } from "./story";

const buttons: [number, Action][] = [
  [12, "up"],
  [13, "down"],
  [14, "left"],
  [15, "right"],
  [0, "open"],
  [1, "back"],
];

/** Reads the first game controller while one is plugged in: cross, left stick, A and B. */
export function usePad(act: (action: Action) => void, onPad: (on: boolean) => void) {
  const calls = useRef({ act, onPad });
  useEffect(() => {
    calls.current = { act, onPad };
  });

  useEffect(() => {
    let frame = 0;
    const next = new Map<Action, number>();
    const read = (now: number) => {
      const pad = [...navigator.getGamepads()].find((p) => p?.connected);
      if (!pad) {
        frame = 0;
        calls.current.onPad(false);
        return;
      }
      const [x = 0, y = 0] = pad.axes;
      const stick: Partial<Record<Action, boolean>> = {
        up: y < -0.55,
        down: y > 0.55,
        left: x < -0.55,
        right: x > 0.55,
      };
      for (const [i, action] of buttons) {
        const down = pad.buttons[i]?.pressed || stick[action];
        const due = next.get(action);
        if (!down) next.delete(action);
        else if (due === undefined) {
          next.set(action, now + 420);
          calls.current.act(action);
        } else if (now >= due && action !== "open" && action !== "back") {
          next.set(action, now + 130);
          calls.current.act(action);
        }
      }
      frame = requestAnimationFrame(read);
    };
    const start = () => {
      calls.current.onPad(true);
      if (!frame) frame = requestAnimationFrame(read);
    };
    window.addEventListener("gamepadconnected", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("gamepadconnected", start);
    };
  }, []);
}
