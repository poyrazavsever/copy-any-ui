import { SendHorizontal } from "lucide-react";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import s from "./dash-team-chat.module.css";
import { firstName, ME, PEOPLE, type PersonId } from "./data";

const OTHERS = (Object.keys(PEOPLE) as PersonId[]).filter((p) => p !== ME);

export function Composer({ label, onSend }: { label: string; onSend: (text: string) => void }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const list = useId();
  const [text, setText] = useState("");
  const [caret, setCaret] = useState(0);
  const [picked, setPicked] = useState(0);
  const [closed, setClosed] = useState(false);

  const typed = text.slice(0, caret).match(/(?:^|\s)@(\p{L}*)$/u)?.[1];
  const people =
    typed === undefined || closed
      ? []
      : OTHERS.filter((p) => PEOPLE[p].name.toLowerCase().startsWith(typed.toLowerCase()));
  const active = Math.min(picked, people.length - 1);

  const call = (person: PersonId) => {
    const start = caret - (typed?.length ?? 0);
    const next = `${text.slice(0, start)}${firstName(person)} ${text.slice(caret)}`;
    const at = start + firstName(person).length + 1;
    setText(next);
    setCaret(at);
    setPicked(0);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(at, at);
    });
  };
  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
    setCaret(0);
  };
  const keys = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (people.length) {
      const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (by) {
        event.preventDefault();
        setPicked((active + by + people.length) % people.length);
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        call(people[active]);
        return;
      }
      if (event.key === "Escape") {
        event.stopPropagation();
        setClosed(true);
        return;
      }
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <form
      className={s.composer}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      {people.length > 0 && (
        <div aria-label="People" className={s.people} id={list} role="listbox">
          {people.map((p, i) => (
            <div
              aria-selected={i === active}
              className={s.person}
              id={`${list}-${p}`}
              key={p}
              onPointerDown={(e) => {
                e.preventDefault();
                call(p);
              }}
              role="option"
              tabIndex={-1}
            >
              <strong>{PEOPLE[p].name}</strong> {PEOPLE[p].job}
            </div>
          ))}
        </div>
      )}
      <textarea
        aria-activedescendant={people.length ? `${list}-${people[active]}` : undefined}
        aria-autocomplete="list"
        aria-controls={people.length ? list : undefined}
        aria-label={label}
        onBlur={() => setClosed(true)}
        onChange={(e) => {
          setText(e.target.value);
          setCaret(e.target.selectionStart);
          setClosed(false);
          setPicked(0);
        }}
        onKeyDown={keys}
        onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
        placeholder={label}
        ref={field}
        rows={1}
        value={text}
      />
      <button aria-label="Send" disabled={!text.trim()} type="submit">
        <SendHorizontal aria-hidden="true" size={20} />
      </button>
    </form>
  );
}
