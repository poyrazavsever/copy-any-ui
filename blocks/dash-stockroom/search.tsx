import { Search } from "lucide-react";
import { type KeyboardEvent, useId, useState } from "react";
import s from "./dash-stockroom.module.css";
import type { Item } from "./data";

export function Find({
  items,
  onHint,
  onPick,
}: {
  items: Item[];
  onHint: (bay: string | null) => void;
  onPick: (item: Item) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length
    ? items
        .filter((i) => words.every((w) => `${i.name} ${i.bay}`.toLowerCase().includes(w)))
        .slice(0, 6)
    : [];
  const shown = open && words.length > 0;

  const light = (n: number, list = found) => {
    setAt(n);
    onHint(list[n]?.bay ?? null);
  };
  const take = (item: Item) => {
    setText(item.name);
    setOpen(false);
    onHint(null);
    onPick(item);
  };
  const type = (value: string) => {
    setText(value);
    setOpen(true);
    const next = value.toLowerCase().split(/\s+/).filter(Boolean);
    const first = next.length
      ? items.find((i) => next.every((w) => `${i.name} ${i.bay}`.toLowerCase().includes(w)))
      : undefined;
    setAt(0);
    onHint(first?.bay ?? null);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      onHint(null);
    }
    if (!shown || !found.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      light((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
    }
    if (e.key === "Enter") {
      e.preventDefault();
      take(found[at]);
    }
  };

  return (
    <div className={s.find}>
      <Search aria-hidden="true" />
      <input
        type="text"
        role="combobox"
        aria-label="Look for an item or a bay"
        aria-expanded={shown}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={shown && found.length ? `${id}-${at}` : undefined}
        placeholder="Look for an item or a bay"
        value={text}
        onChange={(e) => type(e.target.value)}
        onKeyDown={keys}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          onHint(null);
        }}
      />
      <div className={s.found} hidden={!shown}>
        <div role="listbox" id={`${id}-list`} aria-label="Items">
          {found.map((i, n) => (
            <div
              key={i.id}
              id={`${id}-${n}`}
              role="option"
              tabIndex={-1}
              aria-selected={n === at}
              onPointerMove={() => n !== at && light(n)}
              onPointerDown={(e) => {
                e.preventDefault();
                take(i);
              }}
            >
              <span>{i.name}</span>
              <span>{i.count} pieces</span>
              <b>{i.bay}</b>
            </div>
          ))}
        </div>
        {!found.length && <p>Nothing here is called that.</p>}
      </div>
    </div>
  );
}
