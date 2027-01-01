import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./dash-visitors.module.css";

/** Comings and goings, over and over. In a real product this is the feed from the server. */
const STEPS = [1, 1, -1, 2, -1, 1, -2, 1, -1, -1, 2, -2];

export function Live() {
  const [beat, setBeat] = useState(0);
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(false);
  }, []);
  useEffect(() => {
    if (!on) return;
    const tick = setInterval(() => {
      if (!document.hidden) setBeat((b) => (b + 1) % STEPS.length);
    }, 2400);
    return () => clearInterval(tick);
  }, [on]);
  const here = STEPS.slice(0, beat).reduce((a, b) => a + b, 14);
  return (
    <p className={s.live} data-on={on}>
      <i aria-hidden="true" key={beat} />
      <b>{here}</b> here now
      <button
        type="button"
        aria-label={on ? "Pause the live count" : "Go on counting"}
        onClick={() => setOn(!on)}
      >
        {on ? <Pause aria-hidden /> : <Play aria-hidden />}
      </button>
    </p>
  );
}
