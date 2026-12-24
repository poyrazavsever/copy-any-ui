import { type Kind, Portrait } from "./critters";
import s from "./game-avatar.module.css";
import type { Look, Wear } from "./gear";
import { find } from "./gear";

type Keeper = { name: string; kind: Kind; lit: number; coat: string; hat?: Wear };

const top: (Keeper & { place: 1 | 2 | 3 })[] = [
  {
    place: 2,
    name: "Odile",
    kind: "hare",
    lit: 391,
    coat: "#b5523f",
    hat: { id: "acorn", tone: 0 },
  },
  {
    place: 1,
    name: "Bram",
    kind: "badger",
    lit: 428,
    coat: "#e0a63c",
    hat: { id: "crooked", tone: 1 },
  },
  { place: 3, name: "Juno", kind: "owl", lit: 376, coat: "#3f7f86" },
];

const above: Keeper[] = [
  { name: "Tansy", kind: "mouse", lit: 352, coat: "#8a5a8c", hat: { id: "bobble", tone: 1 } },
];

const below: Keeper[] = [
  { name: "Huck", kind: "bear", lit: 317, coat: "#4f7a48", hat: { id: "bobble", tone: 0 } },
  { name: "Pim", kind: "hedgehog", lit: 298, coat: "#c8693f" },
  { name: "Marlow", kind: "otter", lit: 274, coat: "#3f6596", hat: { id: "toadstool", tone: 1 } },
];

/** The standings of the week. The keeper's own portrait wears the last look that was saved. */
export function League({ name, saved }: { name: string; saved: Look }) {
  const me: Keeper = {
    name,
    kind: "fox",
    lit: 334,
    coat: find("coat", saved.coat.id).tones[saved.coat.tone].main,
    hat: saved.hat,
  };
  const rows = [...above, me, ...below];
  return (
    <aside className={s.league} aria-labelledby="league-title">
      <header className={s.leagueHead}>
        <h2 id="league-title">Low Wood league</h2>
        <p>Lamps lit this week</p>
      </header>
      <ol className={s.podium}>
        {top.map((k) => (
          <li key={k.name} data-place={k.place} value={k.place}>
            <Portrait kind={k.kind} hat={k.hat} coat={k.coat} className={s.bust} />
            <span className={s.gem}>
              <span className={s.place}>{k.place}</span>
            </span>
            <span className={s.who}>
              <strong>{k.name}</strong>
              <span>{k.lit}</span>
            </span>
          </li>
        ))}
      </ol>
      <ol className={s.rows} start={4}>
        {rows.map((k, i) => (
          <li key={k.kind} data-me={k === me || undefined} value={i + 4}>
            <span className={s.rank}>{i + 4}</span>
            <span
              key={
                k === me
                  ? `${saved.hat.id}${saved.hat.tone}${saved.coat.id}${saved.coat.tone}`
                  : k.kind
              }
              className={s.face}
            >
              <Portrait kind={k.kind} hat={k.hat} coat={k.coat} />
            </span>
            <span className={s.rowName}>{k.name}</span>
            <strong>{k.lit}</strong>
          </li>
        ))}
      </ol>
    </aside>
  );
}
