"use client";

import { createContext, type ReactNode, use, useEffect, useMemo, useState } from "react";
import { type Counts, SUNDAY, sum } from "./goods";

type Ticket = ReturnType<typeof sum> & {
  counts: Counts;
  day: number;
  express: boolean;
  /** What was on the ticket when it was last kept, or null. */
  held: ReturnType<typeof sum> | null;
  /** True while the kept ticket still matches what is on screen. */
  fresh: boolean;
  change: (id: string, by: number) => void;
  setDay: (day: number) => void;
  setExpress: (express: boolean) => void;
  hold: () => void;
};

const TicketContext = createContext<Ticket | null>(null);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [counts, setCounts] = useState<Counts>({ shirt: 2, suit: 1 });
  const [day, setDay] = useState(1);
  const [express, setExpress] = useState(false);
  const [held, setHeld] = useState<Ticket["held"]>(null);

  // Start on the visitor's own day. On a Sunday the first chance is Monday.
  useEffect(() => {
    const today = (new Date().getDay() + 6) % 7;
    setDay(today === SUNDAY ? 0 : today);
  }, []);

  const now = useMemo(() => sum(counts, day, express), [counts, day, express]);

  const value: Ticket = {
    ...now,
    counts,
    day,
    express,
    held,
    fresh: held === now,
    change: (id, by) =>
      setCounts((old) => ({ ...old, [id]: Math.min(20, Math.max(0, (old[id] ?? 0) + by)) })),
    setDay,
    setExpress,
    hold: () => setHeld(now),
  };

  return <TicketContext value={value}>{children}</TicketContext>;
}

export function useTicket() {
  const ticket = use(TicketContext);
  if (!ticket) throw new Error("useTicket needs a TicketProvider above it");
  return ticket;
}
