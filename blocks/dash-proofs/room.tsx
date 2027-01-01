"use client";

import { Columns2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Compare } from "./compare";
import s from "./dash-proofs.module.css";
import { pictures } from "./data";
import { fly } from "./fly";
import { Large } from "./large";
import { Strip } from "./strip";
import { useChoice } from "./use-choice";
import { Wall } from "./wall";

type View = { kind: "wall" } | { kind: "large"; id: string } | { kind: "compare"; ids: Pair };
export type Pair = [string, string];
export type Filter = "all" | "chosen" | "unsure" | "open";

const filters: { id: Filter; name: string }[] = [
  { id: "all", name: "All" },
  { id: "chosen", name: "Chosen" },
  { id: "unsure", name: "Unsure" },
  { id: "open", name: "Not decided" },
];

export function Room() {
  const choice = useChoice();
  const [view, setView] = useState<View>({ kind: "wall" });
  const [filter, setFilter] = useState<Filter>("all");
  const [sent, setSent] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  /** The picture you come back to. */
  const last = useRef<string | null>(null);

  const fits = (f: Filter, id: string) =>
    f === "all" ||
    (f === "chosen" && choice.isChosen(id)) ||
    (f === "unsure" && choice.isUnsure(id)) ||
    (f === "open" && !choice.isChosen(id) && !choice.isUnsure(id));
  const shown = pictures.filter((p) => fits(filter, p.id));

  /** Chooses or lets go. `from` is the picture on the screen that flies into its frame. */
  const choose = (id: string, from?: Element | null) => {
    if (sent) return;
    const comes = !choice.isChosen(id);
    const copy = from?.cloneNode(true) as Element | undefined;
    const box = from?.getBoundingClientRect();
    flushSync(() => choice.choose(id));
    const slot = room.current?.querySelector<HTMLElement>(`[data-slot="${id}"]`);
    if (!comes || !slot || !from) return;
    const strip = slot.closest("ol");
    if (strip) strip.scrollLeft = slot.offsetLeft - strip.clientWidth / 2;
    // In a filtered wall the picture may already be gone; its copy still flies from there.
    if (from.isConnected) fly(from, slot);
    else if (copy && box) fly(Object.assign(copy, { getBoundingClientRect: () => box }), slot);
  };
  const doubt = (id: string) => !sent && choice.doubt(id);

  const open = (id: string) => {
    last.current = id;
    setView({ kind: "large", id });
  };
  const back = () => setView({ kind: "wall" });
  const compare = (a?: string) => {
    const file = pictures.find((p) => p.id === a)?.file;
    const twin = pictures.find((p) => p.file === file && p.id !== a)?.id;
    const next = pictures[(pictures.findIndex((p) => p.id === a) + 1) % pictures.length].id;
    const [u, v] = choice.unsure.length > 1 ? choice.unsure.slice(-2) : ["01", "02"];
    setView({ kind: "compare", ids: a ? [a, twin ?? next] : [u, v] });
  };

  // Back on the wall, the picture you looked at has the focus again.
  useEffect(() => {
    if (view.kind !== "wall" || !last.current) return;
    room.current?.querySelector<HTMLElement>(`[data-open="${last.current}"]`)?.focus();
    last.current = null;
  }, [view]);

  return (
    <div className={s.room} ref={room}>
      <header className={s.top}>
        <h1>Houses in the north</h1>
        <fieldset className={s.filters}>
          <legend className={s.hidden}>Show</legend>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={view.kind === "wall" && filter === f.id}
              onClick={() => {
                setFilter(f.id);
                back();
              }}
            >
              {f.name} <span>{pictures.filter((p) => fits(f.id, p.id)).length}</span>
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          className={s.compare}
          aria-pressed={view.kind === "compare"}
          onClick={() => (view.kind === "compare" ? back() : compare())}
        >
          <Columns2 size={20} aria-hidden="true" />
          Compare two
        </button>
      </header>

      {view.kind === "wall" && (
        <Wall
          pictures={shown}
          choice={choice}
          locked={sent}
          onOpen={open}
          onChoose={choose}
          onDoubt={doubt}
          onCompare={compare}
        />
      )}
      {view.kind === "large" && (
        <Large
          id={view.id}
          all={shown.some((p) => p.id === view.id) ? shown : pictures}
          choice={choice}
          locked={sent}
          onGo={open}
          onBack={back}
          onChoose={choose}
          onDoubt={doubt}
          onCompare={compare}
        />
      )}
      {view.kind === "compare" && (
        <Compare
          ids={view.ids}
          choice={choice}
          locked={sent}
          onSet={(ids) => setView({ kind: "compare", ids })}
          onBack={back}
          onChoose={choose}
          onDoubt={doubt}
        />
      )}

      <Strip
        choice={choice}
        sent={sent}
        onSent={setSent}
        onOpen={open}
        at={view.kind === "large" ? view.id : null}
      />
    </div>
  );
}
