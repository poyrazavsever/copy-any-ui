"use client";

import { ChevronRight, FolderPlus, LayoutGrid, List, Search, X } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import s from "./dash-files.module.css";
import {
  BIN,
  canGo,
  type Entry,
  inside,
  type Kind,
  kinds,
  pathTo,
  placeName,
  size,
  start,
  TODAY,
  TOP,
  weigh,
  weightOf,
} from "./data";
import { Details } from "./details";
import { Disk } from "./disk";
import { Shelf } from "./shelf";
import { Sleeve, Thumb } from "./thumb";
import { useCarry } from "./use-carry";

type Sort = "name" | "size" | "day";
const many = (n: number) => `${n} ${n === 1 ? "thing" : "things"}`;

export function Drive() {
  const [all, setAll] = useState(start);
  const [here, setHere] = useState(TOP);
  const [chosen, setChosen] = useState<string[]>([]);
  const [naming, setNaming] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState<Sort>("day");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind | null>(null);
  const [told, setTold] = useState<{ text: string; before?: Entry[] } | null>(null);

  // The note about the last step leaves by itself, after enough time to undo.
  useEffect(() => {
    if (!told) return;
    const wait = setTimeout(() => setTold(null), 9000);
    return () => clearTimeout(wait);
  }, [told]);

  const words = query.trim().toLowerCase();
  const wide = Boolean(words || kind);
  const shown = useMemo(() => {
    const kept = all.filter((e) => e.in !== BIN && !pathTo(all, e.in).some((p) => p.in === BIN));
    const list = wide
      ? kept.filter((e) => (!kind || e.kind === kind) && e.name.toLowerCase().includes(words))
      : all.filter((e) => e.in === here);
    return [...list].sort(
      (a, b) =>
        Number(Boolean(a.kind)) - Number(Boolean(b.kind)) ||
        (sort === "size"
          ? weightOf(all, b) - weightOf(all, a)
          : sort === "day"
            ? b.day - a.day
            : 0) ||
        a.name.localeCompare(b.name, "en", { numeric: true }),
    );
  }, [all, here, kind, sort, wide, words]);
  const picked = all.filter((e) => chosen.includes(e.id));

  const go = (id: string) => {
    setHere(id);
    setChosen([]);
    setNaming(null);
    setQuery("");
    setKind(null);
  };
  const choose = (id: string, add: boolean) =>
    setChosen((now) =>
      add
        ? now.includes(id)
          ? now.filter((x) => x !== id)
          : [...now, id]
        : now.length === 1 && now[0] === id
          ? []
          : [id],
    );

  const change = (next: Entry[], text: string) => {
    setAll(next);
    setTold({ text, before: all });
    setChosen([]);
    setNaming(null);
  };
  const move = (ids: string[], to: string) => {
    const what =
      ids.length === 1 ? (all.find((e) => e.id === ids[0])?.name ?? "") : many(ids.length);
    change(
      all.map((e) =>
        ids.includes(e.id) ? { ...e, in: to, was: to === BIN ? e.in : undefined } : e,
      ),
      `${what} moved to ${to === BIN ? "the bin" : placeName(all, to)}.`,
    );
  };
  const restore = (ids: string[]) => {
    const safe = (was = TOP) =>
      was === TOP || all.some((e) => e.id === was && !pathTo(all, was).some((p) => p.in === BIN))
        ? was
        : TOP;
    change(
      all.map((e) => (ids.includes(e.id) ? { ...e, in: safe(e.was), was: undefined } : e)),
      `${many(ids.length)} put back.`,
    );
  };
  const empty = () => {
    const gone = inside(all, BIN);
    change(
      all.filter((e) => !gone.includes(e)),
      `Bin emptied, ${size(weigh(gone))} free again.`,
    );
  };
  const rename = (id: string, name: string) => {
    setNaming(null);
    const old = all.find((e) => e.id === id);
    const clean = name.trim();
    if (!old || !clean || clean === old.name) return;
    setAll(all.map((e) => (e.id === id ? { ...e, name: clean } : e)));
    setTold({ text: `${old.name} is now ${clean}.`, before: all });
  };
  const create = () => {
    const id = `new ${all.length} ${all.filter((e) => e.id.startsWith("new")).length}`;
    const where = here === BIN || wide ? TOP : here;
    if (where !== here || wide) go(where);
    setAll([...all, { id, in: where, name: "New folder", mb: 0, day: TODAY, by: "You" }]);
    setChosen([]);
    setNaming(id);
  };
  const undo = () => {
    if (!told?.before) return;
    const before = told.before;
    setAll(before);
    if (here !== BIN && here !== TOP && !before.some((e) => e.id === here)) setHere(TOP);
    setTold(null);
  };

  const carry = useCarry({
    pick: (id) => {
      const ids = chosen.includes(id) ? chosen : [id];
      setChosen(ids);
      return ids;
    },
    allowed: (ids, to) => canGo(all, ids, to),
    drop: move,
    draw: (id) => {
      const e = all.find((x) => x.id === id);
      return e && (e.kind ? <Thumb file={e} /> : <Sleeve all={all} folder={e} />);
    },
  });

  const path = pathTo(all, here);
  const title = wide
    ? kind
      ? `All ${kinds.find((k) => k.id === kind)?.name.toLowerCase()}`
      : "Found"
    : placeName(all, here);
  const weight = weigh(wide ? shown : inside(all, here));
  const files = (wide ? shown : inside(all, here)).filter((e) => e.kind);
  const count = files.length;

  return (
    <>
      <div className={s.main}>
        <header className={s.top}>
          <p className={s.brand}>Larkmoss</p>
          <label className={s.search}>
            <Search aria-hidden />
            <span className={s.hidden}>Search the whole drive</span>
            <input
              type="search"
              placeholder="Search the drive"
              value={query}
              onChange={(e) => {
                setKind(null);
                setQuery(e.target.value);
                setChosen([]);
              }}
            />
          </label>
          <button type="button" className={s.create} onClick={create}>
            <FolderPlus aria-hidden />
            <span>New folder</span>
          </button>
        </header>

        <div className={s.head}>
          <nav aria-label="Where you are">
            {!wide &&
              here !== TOP &&
              [{ id: TOP, name: "Shared drive" }, ...path.slice(0, -1)].map((p) => (
                <Fragment key={p.id}>
                  <button
                    type="button"
                    data-drop={p.id}
                    data-over={carry.over === p.id}
                    onClick={() => go(p.id)}
                  >
                    {p.name}
                  </button>
                  <ChevronRight aria-hidden />
                </Fragment>
              ))}
            <h1>{title}</h1>
            {wide && (
              <button type="button" className={s.clear} onClick={() => go(here)}>
                <X aria-hidden />
                <span className={s.hidden}>Back to {placeName(all, here)}</span>
              </button>
            )}
          </nav>
          <p className={s.count} role="status">
            {count} {count === 1 ? "file" : "files"}
            {weight > 0 && `, ${size(weight)}`}
          </p>
          <div className={s.tools}>
            {here === BIN && !wide ? (
              <button
                type="button"
                className={s.empty}
                disabled={inside(all, BIN).length === 0}
                onClick={empty}
              >
                Empty the bin
              </button>
            ) : (
              <label>
                <span className={s.hidden}>Order</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="day">Newest first</option>
                  <option value="size">Biggest first</option>
                  <option value="name">By name</option>
                </select>
              </label>
            )}
            <fieldset>
              <legend className={s.hidden}>View</legend>
              <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
                <LayoutGrid aria-hidden />
                <span className={s.hidden}>Grid</span>
              </button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
                <List aria-hidden />
                <span className={s.hidden}>List</span>
              </button>
            </fieldset>
          </div>
        </div>

        <Shelf
          key={`${here} ${kind}`}
          all={all}
          list={shown}
          view={view}
          wide={wide}
          inBin={here === BIN && !wide}
          chosen={chosen}
          naming={naming}
          carry={carry}
          onOpen={go}
          onChoose={choose}
          onAll={() => setChosen(shown.map((e) => e.id))}
          onNone={() => setChosen([])}
          onName={rename}
          onAskName={setNaming}
          onBin={(ids) => move(ids, BIN)}
        />

        <Disk
          all={all}
          kind={kind}
          binOpen={here === BIN && !wide}
          binOver={carry.over === BIN}
          onKind={(k) => {
            setKind(k === kind ? null : k);
            setSort("size");
            setQuery("");
            setChosen([]);
          }}
          onBin={() => go(BIN)}
        />

        {told && (
          <div className={s.told} role="status">
            <span>{told.text}</span>
            {told.before && (
              <button type="button" onClick={undo}>
                Undo
              </button>
            )}
            <button type="button" className={s.close} onClick={() => setTold(null)}>
              <X aria-hidden />
              <span className={s.hidden}>Close</span>
            </button>
          </div>
        )}
      </div>

      <Details
        all={all}
        files={files}
        picked={picked}
        onMove={(to) => move(chosen, to)}
        onRestore={() => restore(chosen)}
        onName={() => setNaming(chosen[0])}
        onOpen={go}
        onShow={(e) => {
          go(e.in);
          setChosen([e.id]);
        }}
        onNone={() => setChosen([])}
      />
      {carry.pile}
    </>
  );
}
