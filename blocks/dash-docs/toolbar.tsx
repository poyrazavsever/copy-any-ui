import { Bold, Heading, Highlighter, List, MessageSquarePlus } from "lucide-react";
import type { CSSProperties, KeyboardEvent } from "react";
import s from "./dash-docs.module.css";

export type Act = "bold" | "heading" | "list" | "mark" | "comment";
const acts = [
  { id: "bold", name: "Bold", Icon: Bold },
  { id: "heading", name: "Heading", Icon: Heading },
  { id: "list", name: "List", Icon: List },
  { id: "mark", name: "Mark", Icon: Highlighter },
  { id: "comment", name: "Comment", Icon: MessageSquarePlus },
] as const;

/** Left and right walk through the small bar. */
const walk = (e: KeyboardEvent) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const all = [...e.currentTarget.querySelectorAll("button")];
  const at = all.indexOf(document.activeElement as HTMLButtonElement);
  all[(at + step + all.length) % all.length].focus();
};

export function Toolbar({
  x,
  top,
  bottom,
  on,
  onAct,
}: {
  x: number;
  top: number;
  bottom: number;
  on: Act[];
  onAct: (act: Act) => void;
}) {
  return (
    <div
      className={s.bar}
      role="toolbar"
      aria-label="Chosen words"
      tabIndex={-1}
      style={{ "--x": `${x}px`, "--top": `${top}px`, "--bottom": `${bottom}px` } as CSSProperties}
      onKeyDown={walk}
      // The words stay chosen while a button is pressed.
      onPointerDown={(e) => e.preventDefault()}
      onMouseDown={(e) => e.preventDefault()}
    >
      {acts.map(({ id, name, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === "comment" ? undefined : on.includes(id)}
          aria-label={name}
          title={name}
          onClick={() => onAct(id)}
        >
          <Icon size={19} aria-hidden="true" />
          {id === "comment" && <span>Comment</span>}
        </button>
      ))}
    </div>
  );
}
