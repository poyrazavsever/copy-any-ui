import { Play } from "lucide-react";
import s from "./dash-files.module.css";
import { type Entry, inside } from "./data";

/** What a file looks like: a photo, a film still, a laid out page or a sheet of writing. */
export function Thumb({ file }: { file: Entry }) {
  if (file.kind === "papers")
    return (
      <span className={s.thumb} data-kind="papers">
        <span className={s.sheet}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </span>
    );
  if (file.kind === "layouts")
    return (
      <span className={s.thumb} data-kind="layouts">
        <span className={s.spread}>
          <img src={file.pic} alt="" draggable={false} />
          <span>
            <i />
            <i />
            <i />
          </span>
        </span>
      </span>
    );
  return (
    <span className={s.thumb} data-kind={file.kind}>
      <img src={file.pic} alt="" draggable={false} />
      {file.kind === "film" && (
        <span className={s.play}>
          <Play aria-hidden />
        </span>
      )}
    </span>
  );
}

/** A flat folder. The fuller it is, the thicker the edge of paper above its front. */
export function Sleeve({
  all,
  folder,
  open = false,
}: {
  all: Entry[];
  folder: Entry;
  open?: boolean;
}) {
  const files = inside(all, folder.id).filter((e) => e.kind);
  const newest = files.filter((e) => e.pic).sort((a, b) => b.day - a.day)[0];
  const mb = files.reduce((a, e) => a + e.mb, 0);
  // Square root, so that a small folder still shows a few sheets.
  const sheets = mb ? Math.min(9, 1 + Math.round(Math.sqrt(mb / 1000) * 0.5)) : 0;
  return (
    <span className={s.sleeve} data-open={open} aria-hidden="true">
      <span className={s.back} />
      {newest && <img src={newest.pic} alt="" draggable={false} />}
      {sheets > 0 && (
        <span className={s.sheets} style={{ "--sheets": sheets } as React.CSSProperties} />
      )}
      <span className={s.front} />
    </span>
  );
}
