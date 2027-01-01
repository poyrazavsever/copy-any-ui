import { useState } from "react";
import { EXTRA, earlier, INCLUDED } from "./data";

type Slots = (string | null)[];
const empty = (n: number): Slots => Array.from({ length: n }, () => null);

/** Puts a picture into the first empty frame, or behind the twelve as an extra one. */
export const put = (slots: Slots, id: string): Slots => {
  const at = slots.indexOf(null);
  return at < 0 ? [...slots, id] : slots.map((x, i) => (i === at ? id : x));
};

/** Takes it out. An extra picture, if there is one, moves up into the free frame. */
export const take = (slots: Slots, id: string): Slots => {
  const at = slots.indexOf(id);
  if (at < 0) return slots;
  if (slots.length > INCLUDED) {
    const last = slots[slots.length - 1];
    return slots.slice(0, -1).map((x, i) => (i === at ? last : x));
  }
  return slots.map((x, i) => (i === at ? null : x));
};

export function useChoice() {
  const [slots, setSlots] = useState<Slots>(() => earlier.chosen.reduce(put, empty(INCLUDED)));
  const [unsure, setUnsure] = useState(earlier.unsure);
  const [notes, setNotes] = useState(earlier.notes);

  const count = slots.filter(Boolean).length;
  const extra = Math.max(0, count - INCLUDED);

  return {
    slots,
    unsure,
    notes,
    count,
    extra,
    cost: extra * EXTRA,
    isChosen: (id: string) => slots.includes(id),
    isUnsure: (id: string) => unsure.includes(id),
    choose: (id: string) => {
      setSlots((x) => (x.includes(id) ? take(x, id) : put(x, id)));
      setUnsure((x) => x.filter((u) => u !== id));
    },
    doubt: (id: string) => {
      setUnsure((x) => (x.includes(id) ? x.filter((u) => u !== id) : [...x, id]));
      setSlots((x) => take(x, id));
    },
    note: (id: string, text: string) => setNotes((x) => ({ ...x, [id]: text })),
  };
}
export type Choice = ReturnType<typeof useChoice>;
