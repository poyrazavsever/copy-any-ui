import { Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import s from "./dash-files.module.css";
import { BIN, DISK, type Entry, inside, type Kind, kinds, size, weigh } from "./data";

/** The bar is the sum of the files on the drive, so it can not disagree with the folders. */
export function Disk({
  all,
  kind,
  binOpen,
  binOver,
  onKind,
  onBin,
}: {
  all: Entry[];
  kind: Kind | null;
  binOpen: boolean;
  binOver: boolean;
  onKind: (kind: Kind) => void;
  onBin: () => void;
}) {
  const thrown = inside(all, BIN);
  const bin = weigh(thrown);
  const used = weigh(all);
  const parts = kinds.map((k) => ({
    ...k,
    mb: weigh(all.filter((e) => e.kind === k.id && !thrown.includes(e))),
  }));
  return (
    <section className={s.disk} aria-label="Room on the disk">
      <p>
        <strong>{size(used)}</strong> of {DISK / 1000} GB used
        <span>{size(DISK - used)} free</span>
      </p>
      <div className={s.bar} aria-hidden="true">
        {parts.map((k) => (
          <i
            key={k.id}
            data-kind={k.id}
            data-quiet={Boolean(kind) && kind !== k.id}
            style={{ "--part": k.mb / DISK } as CSSProperties}
          />
        ))}
        <i data-kind="bin" style={{ "--part": bin / DISK } as CSSProperties} />
      </div>
      <div className={s.kinds}>
        {parts.map((k) => (
          <button
            key={k.id}
            type="button"
            data-kind={k.id}
            aria-pressed={kind === k.id}
            onClick={() => onKind(k.id)}
          >
            <i />
            <b>{k.name}</b> {size(k.mb)}
          </button>
        ))}
        <button
          type="button"
          data-kind="bin"
          data-drop={BIN}
          data-over={binOver}
          aria-pressed={binOpen}
          onClick={onBin}
        >
          <Trash2 aria-hidden />
          <b>Bin</b> {bin ? size(bin) : "empty"}
        </button>
      </div>
    </section>
  );
}
