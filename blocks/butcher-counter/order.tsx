"use client";

import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CUTS,
  type Cut,
  type CutId,
  clock,
  collectDays,
  collectHours,
  type Day,
  findCut,
  gramsOf,
  priceOf,
} from "./shop";

export type Line = {
  key: string;
  kind: "cut" | "roast" | "sausage";
  name: string;
  detail: string;
  grams: number;
  pence: number;
  count: number;
};

type Order = {
  /** What lies on the scale. */
  cut: Cut;
  size: number;
  pieces: number;
  cook: number;
  setSize: (n: number) => void;
  setPieces: (n: number) => void;
  setCook: (n: number) => void;
  /** Take a cut out of the counter; origin is the drawing it starts from. */
  pick: (id: CutId, origin: Element | null) => void;
  picks: number;
  origin: RefObject<Element | null>;
  /** The order itself. */
  lines: Line[];
  total: number;
  put: (line: Line) => void;
  drop: (key: string) => void;
  clear: () => void;
  /** Collection, null until the browser knows the date. */
  now: Date | null;
  days: Day[];
  day: Day;
  hours: number[];
  hour: number;
  setDay: (key: string) => void;
  setHour: (h: number) => void;
};

const Context = createContext<Order | null>(null);

export function useOrder() {
  const order = useContext(Context);
  if (!order) throw new Error("useOrder needs an OrderProvider");
  return order;
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [cutId, setCutId] = useState<CutId>("ribeye");
  const [size, setSize] = useState(CUTS[0].start);
  const [pieces, setPieces] = useState(CUTS[0].pieces);
  const [cook, setCook] = useState(1);
  const [picks, setPicks] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const [now, setNow] = useState<Date | null>(null);
  const [dayKey, setDay] = useState("");
  const [wantedHour, setHour] = useState(10);
  const origin = useRef<Element | null>(null);

  useEffect(() => setNow(new Date()), []);

  const value = useMemo<Order>(() => {
    const cut = findCut(cutId);
    const hasRoast = lines.some((l) => l.kind === "roast");
    const hasSausage = lines.some((l) => l.kind === "sausage");
    const days = collectDays(now, hasRoast, hasSausage);
    const day = days.find((d) => d.key === dayKey) ?? days[0];
    const hours = collectHours(day.weekday, hasSausage);
    return {
      cut,
      size,
      pieces,
      cook,
      setSize,
      setPieces,
      setCook,
      pick: (id, from) => {
        const next = findCut(id);
        origin.current = from;
        if (id !== cutId) {
          setCutId(id);
          setSize(next.start);
          setPieces(next.pieces);
          setCook(0);
        }
        setPicks((n) => n + 1);
      },
      picks,
      origin,
      lines,
      total: lines.reduce((sum, l) => sum + l.pence, 0),
      put: (line) =>
        setLines((all) =>
          all.some((l) => l.key === line.key)
            ? all.map((l) => (l.key === line.key ? line : l))
            : [...all, line],
        ),
      drop: (key) => setLines((all) => all.filter((l) => l.key !== key)),
      clear: () => setLines([]),
      now,
      days,
      day,
      hours,
      hour: hours.includes(wantedHour) ? wantedHour : hours[0],
      setDay,
      setHour,
    };
  }, [cutId, size, pieces, cook, picks, lines, now, dayKey, wantedHour]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The order line for what is on the scale, added to the same cut if it is there already. */
export function cutLine(order: Order): Line {
  const { cut, size, pieces, cook, lines } = order;
  const key = `${cut.id}-${size}-${cook}`;
  const count = pieces + (lines.find((l) => l.key === key)?.count ?? 0);
  const grams = gramsOf(cut, size, count);
  const each = cut.unit === "cm" ? `${size} cm thick` : `${size} g each`;
  return {
    key,
    kind: cut.id === "sausage" ? "sausage" : "cut",
    name: `${count} ${count === 1 ? cut.one : cut.many}`,
    detail: `${each}, ${cut.cooks[cook].name.toLowerCase()}`,
    grams,
    pence: priceOf(grams, cut.perKilo),
    count,
  };
}

export const hourText = (h: number) => `${clock(h)} to ${clock(h + 1)}`;
