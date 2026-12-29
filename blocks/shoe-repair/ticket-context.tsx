"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { type Part, type Picks, pick } from "./jobs";

type Ticket = {
  part: Part;
  picks: Picks;
  day: number;
  open: (part: Part) => void;
  choose: (part: Part, id: string | null) => void;
  setDay: (day: number) => void;
};

const Context = createContext<Ticket | null>(null);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [part, setPart] = useState<Part>("heel");
  const [picks, setPicks] = useState<Picks>({ heel: "rubber" });
  const [day, setDay] = useState(1);

  return (
    <Context.Provider
      value={{
        part,
        picks,
        day,
        open: setPart,
        choose: (which, id) => setPicks((old) => pick(old, which, id)),
        setDay,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useTicket() {
  const ticket = useContext(Context);
  if (!ticket) throw new Error("useTicket needs a TicketProvider");
  return ticket;
}
