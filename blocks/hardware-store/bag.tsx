"use client";

import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { money } from "./data";
import s from "./hardware-store.module.css";

export type Line = {
  id: string;
  name: string;
  detail: string;
  pence: number;
  /** Hire only: paid now, handed back with the tool. */
  deposit?: number;
};

type Entry = Line & { count: number };
type Bag = {
  entries: Entry[];
  add: (lines: { line: Line; count: number }[]) => void;
  put: (line: Line) => void;
  setCount: (id: string, count: number) => void;
};

const BagContext = createContext<Bag | null>(null);

export function useBag() {
  const bag = useContext(BagContext);
  if (!bag) throw new Error("useBag needs a BagProvider");
  return bag;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([]);

  const add = useCallback<Bag["add"]>((lines) => {
    setEntries((old) => {
      const next = [...old];
      for (const { line, count } of lines) {
        const at = next.findIndex((e) => e.id === line.id);
        if (at < 0) next.push({ ...line, count });
        else next[at] = { ...next[at], count: Math.min(999, next[at].count + count) };
      }
      return next;
    });
  }, []);

  const put = useCallback<Bag["put"]>((line) => {
    setEntries((old) => {
      const entry = { ...line, count: 1 };
      return old.some((e) => e.id === line.id)
        ? old.map((e) => (e.id === line.id ? entry : e))
        : [...old, entry];
    });
  }, []);

  const setCount = useCallback<Bag["setCount"]>((id, count) => {
    setEntries((old) =>
      count < 1
        ? old.filter((e) => e.id !== id)
        : old.map((e) => (e.id === id ? { ...e, count } : e)),
    );
  }, []);

  const value = useMemo(() => ({ entries, add, put, setCount }), [entries, add, put, setCount]);
  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function Stepper({
  value,
  onChange,
  label,
  min = 1,
  max = 999,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  min?: number;
  max?: number;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would need a legend, the label is enough here
    <div className={s.stepper} role="group" aria-label={label}>
      <button
        type="button"
        aria-label="One less"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label="One more"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

/** A button that says what it just did, then goes back to work. */
export function AddButton({
  children,
  done = "In the bag",
  onAdd,
  className = "",
}: {
  children: ReactNode;
  done?: string;
  onAdd: () => void;
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={`${s.button} ${className}`}
      onClick={() => {
        onAdd();
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1600);
      }}
    >
      <span aria-live="polite" className={s.buttonText}>
        {added ? (
          <>
            <Check size={20} aria-hidden="true" /> {done}
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
}

export function BagButton() {
  const { entries, setCount } = useBag();
  const dialog = useRef<HTMLDialogElement>(null);
  const [heldFor, setHeldFor] = useState("");
  const pieces = entries.reduce((n, e) => n + e.count, 0);
  const goods = entries.reduce((n, e) => n + e.count * e.pence, 0);
  const deposit = entries.reduce((n, e) => n + (e.deposit ?? 0), 0);

  return (
    <>
      <button
        type="button"
        className={s.bagButton}
        onClick={() => {
          setHeldFor("");
          dialog.current?.showModal();
        }}
      >
        <ShoppingBag size={20} aria-hidden="true" />
        <span>
          {pieces ? (
            <>
              {pieces} in the bag, {money(goods)}
            </>
          ) : (
            "Bag is empty"
          )}
        </span>
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a native dialog, the click is only for the backdrop */}
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="bag-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className={s.dialogInner}>
          <div className={s.dialogTop}>
            <h2 id="bag-title">{heldFor ? "It is behind the counter" : "Your paper bag"}</h2>
            <button
              type="button"
              className={s.close}
              aria-label="Close the bag"
              onClick={() => dialog.current?.close()}
            >
              <X size={24} aria-hidden="true" />
            </button>
          </div>

          {heldFor ? (
            <p role="status" className={s.held}>
              Ask for the bag marked <b>{heldFor}</b>. We keep it for two days. You pay{" "}
              {money(goods + deposit)} when you collect.
            </p>
          ) : entries.length ? (
            <>
              <ul className={s.bagList}>
                {entries.map((e) => (
                  <li key={e.id}>
                    <p>
                      <b>{e.name}</b>
                      <span>{e.detail}</span>
                    </p>
                    {e.deposit ? (
                      <button
                        type="button"
                        className={s.textButton}
                        onClick={() => setCount(e.id, 0)}
                      >
                        Take out
                      </button>
                    ) : (
                      <Stepper
                        value={e.count}
                        min={0}
                        label={`How many: ${e.name} ${e.detail}`}
                        onChange={(n) => setCount(e.id, n)}
                      />
                    )}
                    <strong>{money(e.count * e.pence)}</strong>
                  </li>
                ))}
              </ul>
              <dl className={s.sums}>
                {deposit ? (
                  <div>
                    <dt>Deposits, back when the tools are</dt>
                    <dd>{money(deposit)}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>To pay at the counter</dt>
                  <dd>{money(goods + deposit)}</dd>
                </div>
              </dl>
              <form
                className={s.holdForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
                  if (name) setHeldFor(name);
                }}
              >
                <label>
                  Name on the bag
                  <input name="name" required maxLength={40} autoComplete="given-name" />
                </label>
                <button type="submit" className={s.button}>
                  Hold it for me
                </button>
              </form>
            </>
          ) : (
            <p className={s.held}>Nothing in it yet. One screw is enough to start.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
