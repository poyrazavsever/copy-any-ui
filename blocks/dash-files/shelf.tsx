import { Check } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef } from "react";
import s from "./dash-files.module.css";
import { dateOf, type Entry, inside, placeName, size, weightOf } from "./data";
import { Sleeve, Thumb } from "./thumb";
import type { useCarry } from "./use-carry";

type Props = {
  all: Entry[];
  list: Entry[];
  view: "grid" | "list";
  /** Shows files from all over the drive, so each one says where it lies. */
  wide: boolean;
  inBin: boolean;
  chosen: string[];
  naming: string | null;
  carry: ReturnType<typeof useCarry>;
  onOpen: (id: string) => void;
  onChoose: (id: string, add: boolean) => void;
  onAll: () => void;
  onNone: () => void;
  onName: (id: string, name: string) => void;
  onAskName: (id: string) => void;
  onBin: (ids: string[]) => void;
};

export function Shelf(p: Props) {
  const keys = (e: KeyboardEvent, id?: string) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === "a" && (e.ctrlKey || e.metaKey)) p.onAll();
    else if (e.key === "Escape") p.onNone();
    else if (e.key === "F2" && id) p.onAskName(id);
    else if (e.key === "Delete" && id && !p.inBin) p.onBin(p.chosen.includes(id) ? p.chosen : [id]);
    else return;
    e.preventDefault();
  };

  return (
    <div className={s.scroll}>
      {p.view === "list" && p.list.length > 0 && (
        <div className={s.columns} aria-hidden="true">
          <span>Name</span>
          <span>{p.wide ? "Folder" : "Changed by"}</span>
          <span>Changed</span>
          <span>Size</span>
        </div>
      )}
      <ul className={s.shelf} data-view={p.view}>
        {p.list.map((e) => {
          const on = p.chosen.includes(e.id);
          const mb = weightOf(p.all, e);
          const files = e.kind ? 0 : inside(p.all, e.id).filter((x) => x.kind).length;
          const target = !e.kind && !p.inBin;
          return (
            <li
              key={e.id}
              className={s.item}
              data-item={e.id}
              data-folder={!e.kind}
              data-on={on}
              data-gone={p.carry.carried.includes(e.id)}
              data-over={p.carry.over === e.id}
              {...(target && { "data-drop": e.id })}
            >
              {p.naming === e.id ? (
                <div className={s.open}>
                  <Face all={p.all} e={e} open={false} />
                  <NameField e={e} onName={p.onName} />
                </div>
              ) : (
                <button
                  type="button"
                  className={s.open}
                  aria-pressed={e.kind ? on : undefined}
                  onPointerDown={(ev) => p.carry.take(ev, e.id)}
                  onContextMenu={(ev) => p.carry.dragged() && ev.preventDefault()}
                  onDragStart={(ev) => ev.preventDefault()}
                  onKeyDown={(ev) => keys(ev, e.id)}
                  onClick={(ev) => {
                    if (p.carry.dragged()) return;
                    const add = ev.ctrlKey || ev.metaKey || ev.shiftKey;
                    if (e.kind || add || p.inBin) p.onChoose(e.id, add);
                    else p.onOpen(e.id);
                  }}
                >
                  <Face all={p.all} e={e} open={p.carry.over === e.id} />
                  <span className={s.name}>{e.name}</span>
                  {p.view === "grid" ? (
                    <span className={s.small}>
                      {p.wide
                        ? `${placeName(p.all, e.in)}, ${size(mb)}`
                        : e.kind
                          ? `${size(mb)}, ${dateOf(e.day)}`
                          : files
                            ? `${files} ${files === 1 ? "file" : "files"}, ${size(mb)}`
                            : "Empty"}
                    </span>
                  ) : (
                    <>
                      <span className={s.small}>{p.wide ? placeName(p.all, e.in) : e.by}</span>
                      <span className={s.small}>{dateOf(e.day)}</span>
                      <span className={s.small}>{size(mb)}</span>
                    </>
                  )}
                </button>
              )}
              <label className={s.tick}>
                <input type="checkbox" checked={on} onChange={() => p.onChoose(e.id, true)} />
                <span>
                  <Check aria-hidden />
                </span>
                <span className={s.hidden}>Pick {e.name}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {p.list.length === 0 && (
        <p className={s.none}>
          {p.wide
            ? "Nothing on the drive has that name."
            : p.inBin
              ? "The bin is empty."
              : "Nothing in here yet."}
        </p>
      )}
    </div>
  );
}

function Face({ all, e, open }: { all: Entry[]; e: Entry; open: boolean }) {
  return (
    <span className={s.face} data-face="">
      {e.kind ? <Thumb file={e} /> : <Sleeve all={all} folder={e} open={open} />}
    </span>
  );
}

function NameField({ e, onName }: { e: Entry; onName: (id: string, name: string) => void }) {
  const field = useRef<HTMLInputElement>(null);
  const left = useRef(false);
  useEffect(() => {
    // Everything but the ending is ready to be typed over.
    const dot = e.kind ? e.name.lastIndexOf(".") : -1;
    field.current?.focus();
    field.current?.setSelectionRange(0, dot > 0 ? dot : e.name.length);
  }, [e.kind, e.name]);
  const done = (name: string) => {
    if (left.current) return;
    left.current = true;
    onName(e.id, name);
  };
  return (
    <input
      ref={field}
      className={s.naming}
      aria-label={`New name for ${e.name}`}
      defaultValue={e.name}
      maxLength={60}
      onBlur={(ev) => done(ev.target.value)}
      onKeyDown={(ev) => {
        if (ev.key === "Enter") done(ev.currentTarget.value);
        if (ev.key === "Escape") done(e.name);
      }}
    />
  );
}
