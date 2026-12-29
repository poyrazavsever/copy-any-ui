"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { type Before, CREW, type Gearbox, type PerWeek } from "./school";

type Choice = {
  before: Before;
  setBefore: (b: Before) => void;
  perWeek: PerWeek;
  setPerWeek: (n: PerWeek) => void;
  gearbox: Gearbox;
  setGearbox: (g: Gearbox) => void;
  instructor: string;
  setInstructor: (id: string) => void;
};

const ChoiceContext = createContext<Choice | null>(null);

export function useChoice() {
  const value = useContext(ChoiceContext);
  if (!value) throw new Error("useChoice needs a ChoiceProvider");
  return value;
}

/** What the visitor has picked so far: the plan, the gearbox and the instructor end up in the form. */
export function ChoiceProvider({ children }: { children: ReactNode }) {
  const [before, setBefore] = useState<Before>("never");
  const [perWeek, setPerWeek] = useState<PerWeek>(2);
  const [gearbox, setGearboxOnly] = useState<Gearbox>("manual");
  const [instructor, setInstructorOnly] = useState("");

  const setGearbox = (g: Gearbox) => {
    setGearboxOnly(g);
    if (CREW.find((c) => c.id === instructor)?.gearbox !== g) setInstructorOnly("");
  };
  const setInstructor = (id: string) => {
    setInstructorOnly(id);
    const person = CREW.find((c) => c.id === id);
    if (person) setGearboxOnly(person.gearbox);
  };

  return (
    <ChoiceContext
      value={{
        before,
        setBefore,
        perWeek,
        setPerWeek,
        gearbox,
        setGearbox,
        instructor,
        setInstructor,
      }}
    >
      {children}
    </ChoiceContext>
  );
}
