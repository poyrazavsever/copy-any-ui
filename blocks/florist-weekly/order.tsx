"use client";

import { X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./florist-weekly.module.css";
import {
  addUp,
  type Extras,
  fridays,
  type Mood,
  noExtras,
  plainWeek,
  pounds,
  type SingleId,
  type Size,
  sizes,
  stops,
  type Week,
} from "./fridays";

type Order = {
  size: Size;
  setSize: (v: Size) => void;
  mood: Mood;
  setMood: (v: Mood) => void;
  every: number;
  setEvery: (v: number) => void;
  weeks: Week[];
  setWeek: (index: number, change: Partial<Week>) => void;
  extras: Extras;
  setExtra: (id: SingleId, count: number) => void;
  stop: number;
  setStop: (v: number) => void;
  sum: ReturnType<typeof addUp>;
  open: () => void;
};

const Context = createContext<Order | null>(null);

export function useOrder() {
  const order = useContext(Context);
  if (!order) throw new Error("useOrder needs an OrderProvider");
  return order;
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [size, setSize] = useState<Size>("M");
  const [mood, setMood] = useState<Mood>("Blush");
  const [every, setRhythm] = useState(1);
  const [weeks, setWeeks] = useState<Week[]>(() => fridays.map(() => plainWeek));
  const [extras, setExtras] = useState(noExtras);
  const [stop, setStop] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  const order = useMemo<Order>(
    () => ({
      size,
      setSize,
      mood,
      setMood,
      every,
      // A new rhythm forgets skipped and added weeks, but keeps moved days and presents.
      setEvery: (v) => {
        setRhythm(v);
        setWeeks((all) => all.map((w) => ({ ...w, on: undefined })));
      },
      weeks,
      setWeek: (index, change) =>
        setWeeks((all) => all.map((w, i) => (i === index ? { ...w, ...change } : w))),
      extras,
      setExtra: (id, count) => setExtras((all) => ({ ...all, [id]: count })),
      stop,
      setStop,
      sum: addUp(size, every, weeks, extras),
      open: () => dialog.current?.showModal(),
    }),
    [size, mood, every, weeks, extras, stop],
  );

  return (
    <Context.Provider value={order}>
      {children}
      <OrderDialog dialog={dialog} order={order} />
    </Context.Provider>
  );
}

export function OrderButton({ children }: { children?: ReactNode }) {
  const { open, sum } = useOrder();
  return (
    <button type="button" className={s.button} onClick={open} disabled={!sum.total}>
      {children ?? <>Order, {pounds(sum.total)}</>}
    </button>
  );
}

function OrderDialog({
  dialog,
  order,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  order: Order;
}) {
  const [sent, setSent] = useState("");
  const { sum, size, stop, setStop } = order;
  const place = stops[stop];
  const parts = [
    sum.bunches && `${sum.bunches} ${sizes[size].name} ${sum.bunches === 1 ? "bunch" : "bunches"}`,
    sum.singlesCount && `${sum.singlesCount} single`,
  ].filter(Boolean);
  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-labelledby="fw-order-title"
      onClose={() => setSent("")}
    >
      <button
        type="button"
        className={s.close}
        aria-label="Close"
        onClick={() => dialog.current?.close()}
      >
        <X aria-hidden="true" />
      </button>
      {sent ? (
        <div role="status">
          <h2 id="fw-order-title">Thank you, {sent}</h2>
          <p>
            We ring your bell on {sum.first}, between {place.from} and {place.to}. If nobody is in,
            the flowers wait in the shade with a drink of water.
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(String(new FormData(e.currentTarget).get("name")).trim() || "neighbour");
          }}
        >
          <h2 id="fw-order-title">Where do they go?</h2>
          <p>
            {parts.join(" and ")}, first on {sum.first}. {pounds(sum.total)} in all, paid on the day
            of each delivery.
          </p>
          <label>
            Your name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            House and street
            <input name="street" autoComplete="street-address" required />
          </label>
          <label>
            Part of town
            <select value={stop} onChange={(e) => setStop(Number(e.target.value))}>
              {stops.map((x, i) => (
                <option key={x.name} value={i}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className={s.button}>
            Send the order
          </button>
        </form>
      )}
    </dialog>
  );
}
