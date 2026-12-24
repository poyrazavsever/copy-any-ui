"use client";

import { Trash2 } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./dash-agenda.module.css";
import { Liquid, useSize } from "./liquid";
import {
  clock,
  close,
  type Entry,
  fit,
  gaps,
  now,
  open,
  shortest,
  sorted,
  span,
  step,
  today,
} from "./month";

type Props = {
  day: number;
  entries: Entry[];
  editing?: string;
  focus?: string;
  onEdit: (id?: string) => void;
  onChange: (entry: Entry, kind: "new" | "move" | "name") => void;
  onDay: (entry: Entry, day: number) => void;
  onTarget: (day?: number) => void;
  onLive: (entries?: Entry[]) => void;
  onRemove: (entry: Entry) => void;
};

type Drag = {
  kind: "move" | "end" | "new";
  entry: Entry;
  /** Minutes between the pointer and the start of the entry. */
  grip: number;
  moved: boolean;
  day?: number;
};

const hours = Array.from({ length: (close - open) / 60 + 1 }, (_, i) => open + i * 60);
const snap = (m: number) => Math.round(m / step) * step;
const between = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Day(props: Props) {
  const { day, entries, editing, focus, onEdit, onChange, onDay, onTarget, onLive, onRemove } =
    props;
  const [track, size] = useSize<HTMLDivElement>(480, 540);
  const [drag, setDrag] = useState<Drag>();
  const live = useRef<Drag>(undefined);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const count = useRef(0);

  const shown = useMemo(() => {
    if (!drag?.moved) return entries;
    return sorted([...entries.filter((e) => e.id !== drag.entry.id), drag.entry]);
  }, [entries, drag]);
  const free = useMemo(() => gaps(shown), [shown]);

  const drops = useMemo(() => {
    const px = size.height / (close - open);
    return free.map((g) => ({
      x: 25,
      y: ((g.from + g.to) / 2 - open) * px,
      w: Math.min(50, (g.to - g.from) * px - 4),
      h: (g.to - g.from) * px - 4,
    }));
  }, [free, size.height]);

  useEffect(() => {
    if (focus) track.current?.querySelector<HTMLElement>(`[data-id="${focus}"]`)?.focus();
  }, [focus, track]);

  // While a finger carries something, the page must not scroll.
  useEffect(() => {
    const node = track.current;
    const stop = (event: TouchEvent) => live.current && event.preventDefault();
    node?.addEventListener("touchmove", stop, { passive: false });
    return () => node?.removeEventListener("touchmove", stop);
  }, [track]);

  const minute = (y: number) => {
    const box = track.current?.getBoundingClientRect();
    return box ? open + ((y - box.top) / box.height) * (close - open) : open;
  };

  function put(next?: Drag) {
    live.current = next;
    setDrag(next);
    onLive(
      next?.moved
        ? sorted([...entries.filter((e) => e.id !== next.entry.id), next.entry])
        : undefined,
    );
  }

  function down(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button || (event.target as HTMLElement).closest("form")) return;
    const at = minute(event.clientY);
    const from = (event.target as HTMLElement).closest<HTMLElement>("[data-id]");
    const entry = entries.find((e) => e.id === from?.dataset.id);
    const end = (event.target as HTMLElement).dataset.end;
    const { pointerId, clientY, pointerType } = event;
    const node = event.currentTarget;

    const begin = () => {
      node.setPointerCapture(pointerId);
      if (entry) {
        put({ kind: end ? "end" : "move", entry, grip: at - entry.from, moved: false });
        return;
      }
      const gap = free.find((g) => at >= g.from && at < g.to);
      if (!gap || gap.to - gap.from < shortest) return;
      const first = between(Math.floor(at / step) * step, gap.from, gap.to - shortest);
      count.current += 1;
      put({
        kind: "new",
        grip: first,
        moved: false,
        entry: {
          id: `n${day}-${count.current}`,
          title: "",
          from: first,
          to: first + shortest,
          tone: "lake",
        },
      });
    };
    if (pointerType === "mouse") {
      begin();
      return;
    }
    // Fingers scroll first. Holding still for a moment picks the entry up.
    const cancel = () => clearTimeout(hold.current);
    hold.current = setTimeout(() => {
      node.removeEventListener("pointermove", early);
      begin();
      navigator.vibrate?.(8);
      if (live.current) put({ ...live.current, moved: true });
    }, 260);
    const early = (e: PointerEvent) => {
      if (Math.abs(e.clientY - clientY) < 8) return;
      cancel();
      node.removeEventListener("pointermove", early);
    };
    node.addEventListener("pointermove", early);
    node.addEventListener("pointercancel", cancel, { once: true });
  }

  function move(event: ReactPointerEvent) {
    const d = live.current;
    if (!d) return;
    const at = minute(event.clientY);
    const others = entries.filter((e) => e.id !== d.entry.id);
    let { entry } = d;
    if (d.kind === "move") {
      const length = entry.to - entry.from;
      const wish = snap(between(at - d.grip, open, close - length));
      const from = fit(others, length, wish) ?? entry.from;
      entry = { ...entry, from, to: from + length };
    } else {
      const anchor = d.kind === "new" ? d.grip : entry.from;
      const wall = gaps(others).find((g) => anchor >= g.from && anchor < g.to);
      if (!wall) return;
      if (d.kind === "new" && at < anchor)
        entry = { ...entry, from: between(snap(at), wall.from, anchor), to: anchor + shortest };
      else entry = { ...entry, from: anchor, to: between(snap(at), anchor + shortest, wall.to) };
    }
    let target: number | undefined;
    if (d.kind === "move") {
      const under = document
        .elementsFromPoint(event.clientX, event.clientY)
        .map((n) => (n as HTMLElement).closest<HTMLElement>("[data-day]")?.dataset.day)
        .find(Boolean);
      target = under && Number(under) !== day ? Number(under) : undefined;
      if (target !== d.day) onTarget(target);
    }
    const same = entry.from === d.entry.from && entry.to === d.entry.to && target === d.day;
    if (!same) put({ ...d, entry, moved: true, day: target });
  }

  function up(event: ReactPointerEvent) {
    clearTimeout(hold.current);
    const d = live.current;
    if (!d) {
      // A short tap on free time with a finger makes an hour, on an entry opens it.
      if (event.pointerType !== "mouse" && event.type === "pointerup") tap(event);
      return;
    }
    put();
    onTarget(undefined);
    if (event.type === "pointercancel") return;
    if (d.kind === "new") {
      const wall = free.find((g) => d.grip >= g.from && d.grip < g.to);
      const entry = d.moved
        ? d.entry
        : { ...d.entry, to: Math.min(d.entry.from + 60, wall?.to ?? close) };
      onChange(entry, "new");
    } else if (d.day) onDay(d.entry, d.day);
    else if (d.moved) onChange(d.entry, "move");
    else onEdit(d.entry.id);
  }

  function tap(event: ReactPointerEvent) {
    const node = event.target as HTMLElement;
    if (node.closest("form")) return;
    const id = node.closest<HTMLElement>("[data-id]")?.dataset.id;
    if (id) {
      onEdit(id);
      return;
    }
    const at = minute(event.clientY);
    const gap = free.find((g) => at >= g.from && at < g.to);
    if (!gap || gap.to - gap.from < shortest) return;
    const from = between(Math.floor(at / 30) * 30, gap.from, gap.to - shortest);
    count.current += 1;
    onChange(
      {
        id: `n${day}-${count.current}`,
        title: "",
        from,
        to: Math.min(from + 60, gap.to),
        tone: "lake",
      },
      "new",
    );
  }

  function key(event: KeyboardEvent, entry: Entry) {
    const others = entries.filter((e) => e.id !== entry.id);
    const way = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const turn = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Enter" || event.key === " ") onEdit(entry.id);
    else if (event.key === "Delete" || event.key === "Backspace") onRemove(entry);
    else if (turn) onDay(entry, day + turn);
    else if (way && event.shiftKey) {
      const wall = gaps(others).find((g) => entry.from >= g.from && entry.from < g.to);
      const to = between(entry.to + way * step, entry.from + shortest, wall?.to ?? close);
      if (to !== entry.to) onChange({ ...entry, to }, "move");
    } else if (way) {
      const length = entry.to - entry.from;
      // Walk on until there is a free place, so entries can pass each other.
      for (let at = entry.from + way * step; at >= open && at + length <= close; at += way * step)
        if (fit(others, length, at) === at) {
          onChange({ ...entry, from: at, to: at + length }, "move");
          break;
        }
    } else return;
    event.preventDefault();
  }

  return (
    <div
      ref={track}
      className={s.track}
      data-dragging={drag?.moved || undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <ol className={s.hours} aria-hidden="true">
        {hours.map((h) => (
          <li key={h} style={{ "--from": h } as CSSProperties}>
            {clock(h).slice(0, 2)}
          </li>
        ))}
      </ol>
      <div className={s.gapColumn}>
        <Liquid drops={drops} soft={18} round={25} />
      </div>
      <ul className={s.free} aria-hidden="true">
        {free
          .filter((g) => g.to - g.from >= 30)
          .map((g) => {
            // The label steps aside when the red line would run through it.
            const middle = (g.from + g.to) / 2;
            const crossed = day === today && Math.abs(middle - now) < 18;
            const at = crossed ? now + (middle < now ? -22 : 22) : middle;
            return (
              <li key={g.from} style={{ "--from": at } as CSSProperties}>
                {span(g.to - g.from)} free
              </li>
            );
          })}
      </ul>
      <ul className={s.entries}>
        {shown.map((entry) => {
          const carried = drag?.entry.id === entry.id && drag.moved;
          const length = entry.to - entry.from;
          return (
            <li
              key={entry.id}
              className={s.entry}
              data-tone={entry.tone}
              data-carried={carried || undefined}
              data-leaving={(carried && drag.day !== undefined) || undefined}
              data-size={length <= 30 ? "line" : length <= 45 ? "short" : undefined}
              data-editing={editing === entry.id || undefined}
              style={{ "--from": entry.from, "--to": entry.to } as CSSProperties}
            >
              {editing === entry.id ? (
                <Editor
                  entry={entry}
                  onName={(title) => onChange({ ...entry, title }, "name")}
                  onRemove={() => onRemove(entry)}
                />
              ) : (
                <button
                  type="button"
                  data-id={entry.id}
                  aria-describedby="agenda-keys"
                  onKeyDown={(event) => key(event, entry)}
                >
                  <span className={s.name}>{entry.title || "New entry"}</span>
                  <span className={s.when}>
                    {clock(entry.from)} to {clock(entry.to)}
                    {entry.place && <span className={s.place}>{entry.place}</span>}
                  </span>
                  <span className={s.end} data-end="1" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {day === today && (
        <p className={s.now} style={{ "--from": now } as CSSProperties}>
          <span className={s.srOnly}>It is {clock(now)}</span>
        </p>
      )}
    </div>
  );
}

function Editor({
  entry,
  onName,
  onRemove,
}: {
  entry: Entry;
  onName: (title: string) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => input.current?.select(), []);
  const save = () => {
    if (done.current) return;
    done.current = true;
    onName(input.current?.value.trim() || entry.title || "New entry");
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) save();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        done.current = true;
        if (entry.title) onName(entry.title);
        else onRemove();
      }}
    >
      <input
        ref={input}
        defaultValue={entry.title}
        placeholder="What is it?"
        aria-label={`Name, ${clock(entry.from)} to ${clock(entry.to)}`}
      />
      <button
        type="button"
        aria-label={`Remove ${entry.title || "new entry"}`}
        onClick={() => {
          done.current = true;
          onRemove();
        }}
      >
        <Trash2 aria-hidden="true" />
      </button>
    </form>
  );
}
