import { Heading, Info, List, ListChecks, Type } from "lucide-react";
import { useEffect, useRef } from "react";
import s from "./dash-docs.module.css";
import type { Kind } from "./rich";

const kinds: { kind: Kind; name: string; Icon: typeof List }[] = [
  { kind: "text", name: "Text", Icon: Type },
  { kind: "heading", name: "Heading", Icon: Heading },
  { kind: "list", name: "List", Icon: List },
  { kind: "check", name: "Checklist", Icon: ListChecks },
  { kind: "note", name: "Note", Icon: Info },
];

export const found = (word: string) =>
  kinds.filter((k) => k.name.toLowerCase().includes(word.toLowerCase()));

export function SlashMenu({
  x,
  y,
  word,
  at,
  onPick,
}: {
  x: number;
  y: number;
  word: string;
  at: number;
  onPick: (kind: Kind) => void;
}) {
  const list = found(word);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div ref={box} className={s.slash} style={{ left: x, top: y }}>
      {list.length ? (
        <div role="listbox" aria-label="New block">
          {list.map(({ kind, name, Icon }, i) => (
            <button
              key={kind}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={i === at}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(kind)}
            >
              <Icon size={18} aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
      ) : (
        <p>No block is called that.</p>
      )}
      <p className={s.hidden} role="status">
        {list[at]?.name}
      </p>
    </div>
  );
}
