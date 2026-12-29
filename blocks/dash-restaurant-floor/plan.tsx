import type { CSSProperties } from "react";
import s from "./dash-restaurant-floor.module.css";
import {
  chairs,
  isLate,
  NOW,
  type Shift,
  type Sitting,
  type Stage,
  seatsOf,
  sittingAt,
  stageAt,
  TABLES,
  tableOf,
  unitName,
  unitOf,
} from "./shift";

export const WORD: Record<Stage, string> = {
  free: "Free",
  seated: "Seated",
  ordered: "Ordered",
  eating: "Eating",
  paying: "Paying",
};

/** Middle of the table, or of the pair, on both floors. */
function place(ids: number[]) {
  const ts = ids.map(tableOf);
  const mid = (get: (t: (typeof ts)[number]) => number) =>
    ts.reduce((n, t) => n + get(t), 0) / ts.length;
  return {
    "--wx": mid((t) => t.wide[0]),
    "--wy": mid((t) => t.wide[1]),
    "--tx": mid((t) => t.tall[0]),
    "--ty": mid((t) => t.tall[1]),
  };
}

function describe(ids: number[], x?: Sitting) {
  const base = `${unitName(ids)}, ${seatsOf(ids)} seats`;
  if (!x) return `${base}, free`;
  const late = isLate(x) ? ", waiting too long" : "";
  return `${base}, ${x.party.size} guests, ${WORD[x.stage].toLowerCase()} for ${NOW - x.since} minutes${late}`;
}

type Props = {
  shift: Shift;
  /** Tables of the current selection. */
  picked: number[];
  /** Tables that fit the chosen party. */
  fitting?: number[];
  /** The suggestion pointed at right now. */
  aim: number[];
  show?: Stage;
  moving: boolean;
  onTable: (id: number) => void;
};

export function Plan({ shift, picked, fitting, aim, show, moving, onTable }: Props) {
  const dim = (id: number) =>
    (fitting && !fitting.includes(id)) || (show && stageAt(shift, id) !== show) || undefined;

  return (
    <div className={s.room} data-moving={moving || undefined}>
      <span className={s.windows} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className={s.pass} aria-hidden="true">
        Kitchen
      </span>
      <span className={s.door} aria-hidden="true">
        <i />
        <span>Door</span>
      </span>

      {chairs(shift).map((c) => {
        const ids = unitOf(shift, c.table);
        const taken = c.order < (sittingAt(shift, c.table)?.party.size ?? 0);
        return (
          <span
            key={c.key}
            aria-hidden="true"
            className={s.chair}
            data-taken={taken || undefined}
            data-between={c.between || undefined}
            data-joined={ids.length > 1 || undefined}
            data-dim={dim(c.table)}
            style={
              {
                ...place(ids),
                "--ox": c.x,
                "--oy": c.y,
                "--turn": `${c.turn}deg`,
                "--order": c.order,
              } as CSSProperties
            }
          >
            <i />
          </span>
        );
      })}

      {TABLES.map((t) => {
        const ids = unitOf(shift, t.id);
        const x = sittingAt(shift, t.id);
        const side = ids.length < 2 ? undefined : ids[0] === t.id ? "left" : "right";
        const minutes = x ? NOW - x.since : 0;
        return (
          <button
            key={t.id}
            id={`dash-restaurant-floor-${t.id}`}
            type="button"
            className={s.table}
            data-stage={x?.stage ?? "free"}
            data-late={isLate(x) || undefined}
            data-side={side}
            data-round={t.round}
            data-dim={dim(t.id)}
            data-aim={aim.includes(t.id) || undefined}
            aria-pressed={picked.includes(t.id)}
            aria-label={describe(ids, x)}
            onClick={() => onTable(t.id)}
            style={
              {
                ...place(ids),
                "--ox": side ? (side === "left" ? -t.w / 2 : t.w / 2) : 0,
                "--w": t.w,
                "--h": t.h,
              } as CSSProperties
            }
          >
            <b>{t.id}</b>
            {x && side !== "right" ? <span>{WORD[x.stage]}</span> : null}
            {x && side !== "left" ? <span>{minutes > 0 ? `${minutes} min` : "Now"}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
