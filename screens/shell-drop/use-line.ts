import { useEffect, useState } from "react";
import { DROP } from "./data";

export type Phase = "out" | "waiting" | "yours" | "late" | "bought";

/** Where you are in the line. It keeps moving while you look at the other page. */
export function useLine(joined: boolean) {
  const [phase, setPhase] = useState<Phase>(joined ? "waiting" : "out");
  const [step, setStep] = useState(0);
  const [closes, setCloses] = useState(DROP.closesIn);
  const [held, setHeld] = useState(DROP.heldFor);

  // People ahead of you finish one group after another.
  useEffect(() => {
    if (phase !== "waiting") return;
    const timer = setTimeout(() => {
      if (step < DROP.ahead.length - 1) setStep(step + 1);
      else setPhase("yours");
    }, DROP.stepMs);
    return () => clearTimeout(timer);
  }, [phase, step]);

  const closing = closes > 0;
  useEffect(() => {
    if (!closing) return;
    const timer = setInterval(() => setCloses((now) => Math.max(now - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, [closing]);

  useEffect(() => {
    if (phase !== "yours") return;
    const timer = setTimeout(() => {
      if (held > 1) setHeld(held - 1);
      else setPhase("late");
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, held]);

  const join = () => {
    setStep(0);
    setHeld(DROP.heldFor);
    setPhase("waiting");
  };
  return { phase, ahead: DROP.ahead[step], closes, held, join, buy: () => setPhase("bought") };
}
