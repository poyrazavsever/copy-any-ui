import { Pencil, RotateCcw, Trash2, X } from "lucide-react";
import type { CSSProperties } from "react";
import s from "./dash-files.module.css";
import {
  BIN,
  canGo,
  dateOf,
  type Entry,
  kinds,
  pathTo,
  placeName,
  size,
  TOP,
  weigh,
  weightOf,
} from "./data";
import { Sleeve, Thumb } from "./thumb";

export function Details({
  all,
  files,
  picked,
  onMove,
  onRestore,
  onName,
  onOpen,
  onShow,
  onNone,
}: {
  all: Entry[];
  /** The files in view. */
  files: Entry[];
  picked: Entry[];
  onMove: (to: string) => void;
  onRestore: () => void;
  onName: () => void;
  onOpen: (id: string) => void;
  onShow: (e: Entry) => void;
  onNone: () => void;
}) {
  if (picked.length === 0) {
    const big = [...files].sort((a, b) => b.mb - a.mb).slice(0, 6);
    return (
      <aside className={s.details} data-picked="false" aria-label="Details">
        <h2>Biggest in here</h2>
        <ol className={s.big}>
          {big.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => onShow(e)}>
                <b>{e.name}</b>
                <span>{size(e.mb)}</span>
                <i style={{ "--part": e.mb / big[0].mb } as CSSProperties} />
              </button>
            </li>
          ))}
        </ol>
        {big.length === 0 && <p>No files to show.</p>}
      </aside>
    );
  }

  const one = picked.length === 1 ? picked[0] : null;
  const ids = picked.map((e) => e.id);
  const thrown = picked.some((e) => e.in === BIN);
  const folders = all.filter(
    (e) => !e.kind && canGo(all, ids, e.id) && !pathTo(all, e.id).some((p) => p.in === BIN),
  );
  const mb = weigh(picked.map((e) => ({ ...e, mb: weightOf(all, e) })));
  return (
    <aside className={s.details} data-picked="true" aria-label="Details">
      <div className={s.preview} data-many={!one}>
        {picked.slice(0, 3).map((e) => (
          <span key={e.id}>{e.kind ? <Thumb file={e} /> : <Sleeve all={all} folder={e} />}</span>
        ))}
      </div>
      <h2>{one ? one.name : `${picked.length} things picked`}</h2>
      <button type="button" className={s.close} onClick={onNone}>
        <X aria-hidden />
        <span className={s.hidden}>Pick nothing</span>
      </button>
      <dl>
        {one && (
          <div data-more="true">
            <dt>Kind</dt>
            <dd>{one.kind ? kinds.find((k) => k.id === one.kind)?.one : "Folder"}</dd>
          </div>
        )}
        <div>
          <dt>Size</dt>
          <dd>{size(mb)}</dd>
        </div>
        {one && (
          <>
            <div>
              <dt>Changed</dt>
              <dd>
                {dateOf(one.day)}, {one.by}
              </dd>
            </div>
            <div data-more="true">
              <dt>{thrown ? "Was in" : "Lies in"}</dt>
              <dd>{placeName(all, thrown ? (one.was ?? TOP) : one.in)}</dd>
            </div>
          </>
        )}
      </dl>
      <div className={s.actions}>
        {thrown ? (
          <button type="button" data-main="true" onClick={onRestore}>
            <RotateCcw aria-hidden />
            Put back
          </button>
        ) : (
          <>
            {one && !one.kind && (
              <button type="button" data-main="true" onClick={() => onOpen(one.id)}>
                Open
              </button>
            )}
            <label>
              <span className={s.hidden}>Move to a folder</span>
              <select value="" onChange={(e) => onMove(e.target.value.slice(1))}>
                <option value="" disabled>
                  Move to
                </option>
                {canGo(all, ids, TOP) && <option value="/">Shared drive</option>}
                {folders.map((f) => (
                  <option key={f.id} value={`/${f.id}`}>
                    {pathTo(all, f.id)
                      .map((p) => p.name)
                      .join(" / ")}
                  </option>
                ))}
              </select>
            </label>
            {one && (
              <button type="button" onClick={onName}>
                <Pencil aria-hidden />
                Rename
              </button>
            )}
            <button type="button" onClick={() => onMove(BIN)}>
              <Trash2 aria-hidden />
              Bin
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
