"use client";

import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./game-skittles.module.css";
import { type Lane, makeLane, speedOf } from "./lane";
import { isOver, type Match, newMatch, score, THROWS, total, winner } from "./rules";
import { Still } from "./still";

const words = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const slots = Array.from({ length: THROWS }, (_, i) => i + 1);
const names = ["First", "Second"];

const dials = [
  { id: "aim", name: "Aim", from: "left", to: "right" },
  { id: "bend", name: "Bend", from: "left", to: "right" },
  { id: "speed", name: "Speed", from: "slow", to: "fast" },
] as const;
type Hand = Record<(typeof dials)[number]["id"], number>;
const throwOf = (h: Hand) => ({
  x: 0,
  aim: (h.aim / 100) * 0.62,
  spin: h.bend / 100,
  speed: speedOf((h.speed + 100) / 200),
});

/** What the status line says about the match. */
function tell(match: Match, last: Match | null) {
  const two = match.players.length > 1;
  if (isOver(match)) {
    const sums = match.players.map(total);
    if (!two)
      return {
        lead: `${sums[0]} points`,
        more: "Ten balls thrown. The next match starts from zero.",
      };
    const win = winner(match);
    return {
      lead: win === -1 ? "A draw" : `${names[win ?? 0]} player wins`,
      more: `${sums[0]} to ${sums[1]}.`,
    };
  }
  const who = two ? `${names[match.turn]} player, ` : "";
  const n = match.players[match.turn].throws.length + 1;
  const lead = two ? `${who}ball ${n}` : `Ball ${n} of ${THROWS}`;
  if (!last) return { lead, more: "Flick the ball up the lane. Curve your flick and it bends." };
  const t = last.players[last.turn].throws;
  const done = match.players[last.turn].throws[t.length];
  const more =
    done.bonus > 3
      ? "All nine with one ball. Nine extra."
      : done.bonus
        ? "Set cleared. Three extra."
        : done.pins
          ? "What still stands waits for your next ball."
          : "The pins send their regards.";
  return { lead, more: two && !done.bonus ? "Each player has their own nine pins." : more };
}

export function Game() {
  const [match, setMatch] = useState<Match>(() => newMatch(1));
  const [last, setLast] = useState<Match | null>(null);
  const [down, setDown] = useState(9);
  const [ready, setReady] = useState(true);
  const [loud, setLoud] = useState(false);
  const [hand, setHand] = useState<Hand>({ aim: 0, bend: 0, speed: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const still = useRef<SVGSVGElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const guide = useRef<SVGPathElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const lane = useRef<Lane | null>(null);
  const now = useRef(match);
  const wait = useRef(0);

  useEffect(() => {
    if (!stage.current || !still.current || !word.current || !guide.current || !grip.current)
      return;
    const made = makeLane(
      {
        stage: stage.current,
        still: still.current,
        word: word.current,
        guide: guide.current,
        grip: grip.current,
      },
      {
        ready: setReady,
        done(up) {
          const before = now.current;
          const after = score(before, up);
          const mine = after.players[before.turn];
          now.current = after;
          setLast(before);
          setMatch(after);
          setDown(mine.throws[mine.throws.length - 1].pins);
          if (isOver(after)) return;
          wait.current = window.setTimeout(() => {
            const next = after.players[after.turn].up;
            made.rack(
              next,
              after.players.length > 1 || mine.throws[mine.throws.length - 1].bonus > 0,
            );
          }, 1100);
        },
      },
    );
    lane.current = made;
    return () => {
      clearTimeout(wait.current);
      made.end();
    };
  }, []);

  const restart = (players: number) => {
    clearTimeout(wait.current);
    now.current = newMatch(players);
    setMatch(now.current);
    setLast(null);
    setDown(9);
    lane.current?.rack(now.current.players[0].up, true);
  };
  const turn = (id: keyof Hand, value: number) => {
    const next = { ...hand, [id]: value };
    setHand(next);
    lane.current?.aim(throwOf(next));
  };

  const over = isOver(match);
  const { lead, more } = tell(match, last);
  const two = match.players.length > 1;

  return (
    <>
      <div className={s.stage} ref={stage}>
        <div className={s.word} ref={word} aria-hidden="true">
          <p>
            <span className={s.count}>
              <span key={`${down}-${last ? last.turn + total(last.players[last.turn]) * 2 : 0}`}>
                {words[down]}
              </span>
            </span>{" "}
            down
          </p>
        </div>
        <Still ref={still} />
        <svg className={s.guide} viewBox="-700 0 1400 560" aria-hidden="true" focusable="false">
          <path ref={guide} />
        </svg>
        <div className={s.grip} ref={grip} data-ready={ready || undefined} />
      </div>

      <h1 className={s.hidden}>Nine down, a game of skittles</h1>

      <table className={s.board} data-two={two || undefined}>
        <caption className={s.hidden}>Points for every ball</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.hidden}>Player</span>
            </th>
            {slots.map((n) => (
              <th scope="col" key={n}>
                {n}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {match.players.map((p, i) => (
            <tr key={names[i]} data-turn={(!over && match.turn === i) || undefined}>
              <th scope="row">{two ? names[i] : "You"}</th>
              {slots.map((n) => {
                const t = p.throws[n - 1];
                return (
                  <td
                    key={n}
                    data-clear={t?.bonus || undefined}
                    data-next={n === p.throws.length + 1 || undefined}
                  >
                    {t ? <span>{t.pins + t.bonus}</span> : null}
                  </td>
                );
              })}
              <td className={s.total}>{total(p)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={s.words}>
        <div role="status">
          <p className={s.lead}>{lead}</p>
          <p>{more}</p>
        </div>
        <p className={s.rules}>
          A point for every pin. Clear all nine for 3 extra, or 9 extra if one ball did it.
        </p>
        <div className={s.tools}>
          <fieldset className={s.players}>
            <legend className={s.hidden}>Players</legend>
            {[1, 2].map((n) => (
              <label key={n}>
                <input
                  type="radio"
                  name="skittles-players"
                  checked={match.players.length === n}
                  onChange={() => restart(n)}
                />
                <span>{n === 1 ? "One player" : "Two"}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className={s.icon}
            aria-label="Start again"
            onClick={() => restart(match.players.length)}
          >
            <RotateCcw aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.icon}
            aria-label="Sound"
            aria-pressed={loud}
            onClick={() => {
              if (loud) lane.current?.sound.off();
              else lane.current?.sound.on();
              setLoud(!loud);
            }}
          >
            {loud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </button>
        </div>
      </div>

      <form
        className={s.hand}
        onSubmit={(e) => {
          e.preventDefault();
          /* On a phone the lane may have been scrolled away while aiming. */
          const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
          stage.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
          if (over) restart(match.players.length);
          else if (ready) lane.current?.throwBall(throwOf(hand));
        }}
      >
        {dials.map((d) => (
          <label key={d.id} style={{ "--at": (hand[d.id] + 100) / 200 } as CSSProperties}>
            <span>{d.name}</span>
            <input
              type="range"
              min={-100}
              max={100}
              step={5}
              value={hand[d.id]}
              aria-valuetext={
                hand[d.id] === 0
                  ? "middle"
                  : `${Math.abs(hand[d.id])} percent ${hand[d.id] < 0 ? d.from : d.to}`
              }
              onChange={(e) => turn(d.id, Number(e.target.value))}
              onFocus={() => lane.current?.aim(throwOf(hand))}
              onBlur={() => lane.current?.aim(null)}
            />
          </label>
        ))}
        <button type="submit" aria-disabled={(!ready && !over) || undefined}>
          {over ? "Play again" : "Throw"}
        </button>
      </form>
    </>
  );
}
