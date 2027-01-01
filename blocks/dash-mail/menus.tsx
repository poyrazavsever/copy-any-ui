import { Check, Clock, Tag } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import s from "./dash-mail.module.css";
import { dayName, LAST, type Label, labels, TODAY, weekday } from "./data";

function Menu({
  name,
  hint,
  icon,
  open,
  onOpen,
  children,
}: {
  name: string;
  hint: string;
  icon: ReactNode;
  open: boolean;
  onOpen: (open: boolean) => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onOpen);
  close.current = onOpen;

  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLElement>("[data-first]")?.focus();
    const away = (e: PointerEvent) =>
      !box.current?.contains(e.target as Node) && close.current(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close.current(false);
      box.current?.querySelector("button")?.focus();
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={box} className={s.menu}>
      <button type="button" aria-expanded={open} title={hint} onClick={() => onOpen(!open)}>
        {icon}
        <span>{name}</span>
      </button>
      {open && <div className={s.sheet}>{children}</div>}
    </div>
  );
}

type Shared = { open: boolean; onOpen: (open: boolean) => void };

/** Two quick answers and the rest of the month. */
export function LaterMenu({ onPick, ...menu }: Shared & { onPick: (day: number) => void }) {
  const days = Array.from({ length: LAST - 11 }, (_, i) => i + 12);
  return (
    <Menu name="Later" hint="Later (B)" icon={<Clock aria-hidden />} {...menu}>
      <button type="button" data-first className={s.quick} onClick={() => onPick(15)}>
        Tomorrow <span>Thursday</span>
      </button>
      <button type="button" className={s.quick} onClick={() => onPick(19)}>
        Monday <span>19 April</span>
      </button>
      <fieldset className={s.month}>
        <legend>April</legend>
        {days.slice(0, 7).map((d) => (
          <span key={d} aria-hidden="true">
            {weekday(d).slice(0, 2)}
          </span>
        ))}
        {days.map((d) => (
          <button
            key={d}
            type="button"
            disabled={d <= TODAY}
            aria-label={`${weekday(d)} ${d} April`}
            data-today={d === TODAY}
            onClick={() => onPick(d)}
          >
            {d}
          </button>
        ))}
      </fieldset>
      <p>It comes back at 8:00 in the morning.</p>
    </Menu>
  );
}

export function LabelMenu({
  chosen,
  onToggle,
  ...menu
}: Shared & { chosen: Label[]; onToggle: (label: Label) => void }) {
  return (
    <Menu name="Label" hint="Label (L)" icon={<Tag aria-hidden />} {...menu}>
      {labels.map((l, i) => (
        <button
          key={l}
          type="button"
          className={s.quick}
          data-first={i === 0 || undefined}
          aria-pressed={chosen.includes(l)}
          onClick={() => onToggle(l)}
        >
          {l}
          {chosen.includes(l) && <Check aria-hidden />}
        </button>
      ))}
    </Menu>
  );
}

export const laterText = (day: number) => `Back ${dayName(day)}`;
