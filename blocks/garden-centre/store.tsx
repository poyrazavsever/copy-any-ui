"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import {
  type Answers,
  bagPrice,
  bill,
  choose,
  type PlantId,
  QUESTIONS,
  TOOLS,
  type ToolId,
} from "./plants";

/** in: grows at its slot. stay: slides to its slot. out: shrinks where it stood. */
export type Standing = { slot: number; mode: "in" | "stay" | "out" };
export type Bed = Partial<Record<PlantId, Standing>>;

type State = { answers: Answers; ids: PlantId[]; bed: Bed };

const FIRST: Answers = { light: "shade", soil: "clay", water: "forget" };

function firstState(): State {
  const ids = choose(FIRST);
  return {
    answers: FIRST,
    ids,
    bed: Object.fromEntries(ids.map((id, slot) => [id, { slot, mode: "stay" }])),
  };
}

function replant(state: State, answers: Answers): State {
  const ids = choose(answers);
  const bed: Bed = {};
  for (const [id, was] of Object.entries(state.bed) as [PlantId, Standing][])
    bed[id] = { slot: was.slot, mode: "out" };
  ids.forEach((id, slot) => {
    const was = state.bed[id];
    bed[id] = { slot, mode: was && was.mode !== "out" ? "stay" : "in" };
  });
  return { answers, ids, bed };
}

function useStore() {
  const [state, setState] = useState(firstState);
  const [bedTaken, setBedTaken] = useState(false);
  const [tools, setTools] = useState<ToolId[]>([]);
  const [bags, setBags] = useState(0);

  const cost = useMemo(() => bill(state.ids), [state.ids]);
  const toolSum = TOOLS.reduce((sum, t) => sum + (tools.includes(t.id) ? t.price : 0), 0);
  const total = (bedTaken ? cost.total : 0) + toolSum + bagPrice(bags);

  return {
    ...state,
    cost,
    bedTaken,
    setBedTaken,
    tools,
    toolSum,
    bags,
    setBags,
    total,
    answer: (id: keyof Answers, value: string) =>
      setState((s) => replant(s, { ...s.answers, [id]: value } as Answers)),
    toggleTool: (id: ToolId) =>
      setTools((list) => (list.includes(id) ? list.filter((t) => t !== id) : [...list, id])),
  };
}

const Context = createContext<ReturnType<typeof useStore> | null>(null);

export function GardenProvider({ children }: { children: ReactNode }) {
  return <Context value={useStore()}>{children}</Context>;
}

export function useGarden() {
  const value = useContext(Context);
  if (!value) throw new Error("useGarden needs a GardenProvider");
  return value;
}

/** "Shade, clay, I forget", in the visitor's own words. */
export function inWords(answers: Answers) {
  return QUESTIONS.map((q) => q.options.find((o) => o.id === answers[q.id])?.label ?? "")
    .map((label, i) => (i && label !== "I forget" ? label.toLowerCase() : label))
    .join(", ");
}
