"use client";

import { BookOpen, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Builder } from "./builder";
import s from "./game-cards.module.css";
import {
  BACK,
  BUDGET,
  type Count,
  cards,
  clear,
  costOf,
  count,
  DECK,
  deal,
  fresh,
  label,
  lay,
  opening,
  outcome,
  ROUNDS,
  type Side,
  type Game as State,
  starter,
  suits,
  think,
  won,
} from "./rules";
import { makeSound } from "./sound";
import { SuitMark } from "./suits";
import { type Item, makeTable, place, type Table } from "./table";

const KEY = "hand-of-four";
const PICTURE = "/blocks/game-cards/deck.webp";
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const names = { you: "You", rival: "Computer" };
const sides = ["rival", "you"] as const;

type Gone = { card: number; side: Side; to: Side };

/** Every card in play with its place. The table does the rest. */
function items(g: State, gone: Gone[]): Item[] {
  return sides.flatMap((side) => {
    const put = (list: number[], zone: Item["zone"]) =>
      list.map((card, i) => ({ key: `${side}-${card}`, card, side, zone, i, n: list.length }));
    const laid = g.table[side];
    return [
      ...put([...g.pile[side]].reverse(), "pile"),
      ...put(g.hand[side], "hand"),
      ...put(laid === null ? [] : [laid], "table"),
      ...gone
        .filter((o) => o.side === side)
        .map((o) => ({
          key: `${side}-${o.card}`,
          card: o.card,
          side,
          zone: "gone" as const,
          i: 0,
          n: 1,
          to: o.to,
        })),
    ];
  });
}

const parts = (c: Count) => [c.base, c.power, c.warm, c.suit].filter((n, i) => !i || n).join(" + ");

/** What just happened, in one line. */
function say(g: State): [string, string] {
  const { you, rival } = g.table;
  if (g.phase === "deal") return ["Cards are coming", "Four for you, four for the computer."];
  if (g.phase === "over") return ["That was it", `${g.taken.length} rounds played.`];
  if (g.phase === "show" && you !== null && rival !== null) {
    const by = outcome(g, you, rival);
    const a = count(g, "you", you, rival);
    const b = count(g, "rival", rival, you);
    const suit = a.suit ? [you, rival] : b.suit ? [rival, you] : null;
    const why = suit
      ? `${cards[suit[0]].suit} beats ${cards[suit[1]].suit}, 3 more.`
      : "No suit bonus this time.";
    const how =
      by && a.sum === b.sum ? "Equal, but the Heron takes it." : `${a.sum} against ${b.sum}.`;
    const head = by === "you" ? "You take it" : by ? "The computer takes it" : "Nobody takes it";
    return [head, `${how} ${why[0].toUpperCase()}${why.slice(1)}`];
  }
  if (g.phase === "rival")
    return ["Computer’s turn", you === null ? "It lays first." : "It is thinking of an answer."];
  if (rival === null) return ["You lay first", "Pick a card, or drag one onto the cloth."];
  return ["Your turn", `Can you beat the ${cards[rival].name}?`];
}

export function Game() {
  const [tab, setTab] = useState<"play" | "deck">("play");
  const [g, setG] = useState<State>(opening);
  const [gone, setGone] = useState<Gone[]>([]);
  const [deck, setDeck] = useState(starter);
  const [point, setPoint] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const [sound, setSound] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const table = useRef<Table | null>(null);
  const noise = useRef<ReturnType<typeof makeSound> | null>(null);
  const rules = useRef<HTMLDialogElement>(null);
  const down = useRef<{
    x: number;
    y: number;
    card: number;
    moved: boolean;
    touch: boolean;
  } | null>(null);
  const dragged = useRef(false);
  /** Which place in the hand the keyboard was at, so it is not lost with the card. */
  const keys = useRef<number | null>(null);

  const list = items(g, gone);

  useBefore(() => {
    if (!host.current || !canvas.current) return;
    const n = makeSound();
    const t = makeTable(host.current, canvas.current, PICTURE, { sound: n.play, over: setOver });
    noise.current = n;
    table.current = t;
    t.sync(items(opening, []));
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      const fits =
        Array.isArray(saved) &&
        new Set(saved).size === saved.length &&
        saved.length <= DECK &&
        saved.every((id) => cards[id]) &&
        costOf(saved) <= BUDGET;
      if (fits) setDeck(saved);
    } catch {}
    return () => {
      t.stop();
      n.stop();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the list is made of these two
  useBefore(() => {
    table.current?.sync(list);
  }, [g, gone]);

  useEffect(() => {
    if (keys.current === null || (g.phase !== "over" && document.activeElement !== document.body))
      return;
    const all = host.current?.querySelectorAll<HTMLElement>(
      g.phase === "over" ? "[data-again]" : "[data-hit]",
    );
    if (all?.length) all[Math.min(keys.current, all.length - 1)].focus();
  }, [g]);

  const lift = point === null ? -1 : g.hand.you.indexOf(point);
  useEffect(() => {
    if (lift < 0) table.current?.point(null);
  }, [lift]);

  const advance = useCallback(() => {
    if (g.phase !== "show" || g.table.you === null || g.table.rival === null) return;
    const to = outcome(g, g.table.you, g.table.rival) ?? "you";
    setGone((l) => [...l, ...sides.map((side) => ({ card: g.table[side] as number, side, to }))]);
    setG(clear(g));
  }, [g]);

  /* The computer takes a breath, a result stays long enough to be read. */
  useEffect(() => {
    if (tab !== "play") return;
    const wait = {
      deal: 380,
      rival: g.table.you === null ? 1050 : 720,
      show: 2600,
      you: 0,
      over: 0,
    }[g.phase];
    if (!wait) return;
    const t = setTimeout(() => {
      if (g.phase === "deal") setG(deal(g));
      if (g.phase === "rival") setG(lay(g, "rival", think(g)));
      if (g.phase === "show") advance();
    }, wait);
    return () => clearTimeout(t);
  }, [g, tab, advance]);

  const start = () => {
    setGone([]);
    setPoint(null);
    setG(fresh(costOf(deck) <= BUDGET && deck.length === DECK ? deck : starter, Math.random));
  };
  const play = (card: number) => {
    if (g.phase === "show") advance();
    if (g.phase !== "you" || !g.hand.you.includes(card)) return;
    setPoint(null);
    setG(lay(g, "you", card));
  };

  const spread = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Number.parseFloat(getComputedStyle(e.currentTarget).getPropertyValue("--fan")) || 0.7;
    const inside = (e.clientX - r.left) / (e.currentTarget.offsetWidth * f) - 0.5;
    table.current?.point(i + Math.max(-0.5, Math.min(0.5, inside)) * 0.35);
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>, card: number) => {
    dragged.current = false;
    if (e.button) return;
    down.current = {
      x: e.clientX,
      y: e.clientY,
      card,
      moved: false,
      touch: e.pointerType === "touch",
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>, card: number, i: number) => {
    const d = down.current;
    if (!d) {
      if (e.pointerType === "mouse") {
        setPoint(card);
        spread(e, i);
      }
      return;
    }
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) {
      d.moved = true;
      dragged.current = true;
      setPoint(card);
      table.current?.grab(`you-${card}`, { clientX: d.x, clientY: d.y, pointerId: e.pointerId });
    }
    if (d.moved) table.current?.drag(e);
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = down.current;
    down.current = null;
    if (!d?.moved) return;
    const on = table.current?.drop() && e.type === "pointerup";
    table.current?.point(null);
    setPoint(null);
    if (on) play(d.card);
  };
  /** A mouse or a key plays at once; a finger looks first and plays with the second touch. */
  const onClick = (e: MouseEvent, card: number, i: number, touch: boolean) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (touch && e.detail !== 0 && point !== card && g.phase === "you") {
      noise.current?.play("tap");
      setPoint(card);
      table.current?.point(i);
      return;
    }
    keys.current = e.detail === 0 ? i : null;
    play(card);
  };

  const [head, text] = say(g);
  const looked = point === null || g.phase === "show" || g.phase === "over" ? null : cards[point];
  const result = { you: won(g, "you"), rival: won(g, "rival") };
  const ends =
    result.you === result.rival
      ? "A draw"
      : result.you > result.rival
        ? "You win"
        : "The computer wins";
  const { you, rival } = g.table;
  const shown = g.phase === "show" && you !== null && rival !== null;

  return (
    <>
      <header className={s.top}>
        <h1 id="cards-title">Hand of four</h1>
        <fieldset>
          <legend>View</legend>
          {(["play", "deck"] as const).map((t) => (
            <label key={t}>
              <input type="radio" name="view" checked={tab === t} onChange={() => setTab(t)} />
              <span>{t === "play" ? "Play" : "Your deck"}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" aria-label="Rules" onClick={() => rules.current?.showModal()}>
          <BookOpen aria-hidden />
        </button>
        <button type="button" aria-label="New game" onClick={() => [setTab("play"), start()]}>
          <RotateCcw aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Sound"
          aria-pressed={sound}
          onClick={() => {
            noise.current?.toggle(!sound);
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        </button>
      </header>

      {tab === "deck" && (
        <Builder
          deck={deck}
          change={(d) => {
            setDeck(d);
            try {
              localStorage.setItem(KEY, JSON.stringify(d));
            } catch {}
          }}
          play={() => {
            setTab("play");
            start();
          }}
        />
      )}

      <div className={s.side} hidden={tab !== "play"}>
        <div className={s.score}>
          {(["you", "rival"] as const).map((k) => (
            <p key={k} data-side={k}>
              {names[k]} <b>{result[k]}</b>
            </p>
          ))}
          <div role="img" aria-label={`Round ${Math.min(ROUNDS, g.taken.length + 1)} of ${ROUNDS}`}>
            {Array.from({ length: ROUNDS }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: nine fixed places
              <i key={i} data-by={i < g.taken.length ? (g.taken[i] ?? "draw") : undefined} />
            ))}
          </div>
        </div>

        <div className={s.say}>
          {looked ? (
            <>
              <h2>{looked.name}</h2>
              <p>{looked.power ?? "Plain and honest. Counts what it says."}</p>
            </>
          ) : (
            <>
              <h2>{head}</h2>
              <p>{text}</p>
            </>
          )}
        </div>
        <p className={s.hidden} role="status">
          {`${head}. ${text}`}
        </p>

        <div className={s.ring}>
          <p>Each beats the next: 3 more.</p>
          <ul aria-label="Kite beats bell, bell beats leaf, leaf beats key, key beats kite">
            {suits.map((suit) => (
              <li key={suit} data-suit={suit}>
                <SuitMark suit={suit} />
              </li>
            ))}
            <li data-suit="kite" data-again>
              <SuitMark suit="kite" />
            </li>
          </ul>
        </div>
      </div>

      <div ref={host} className={s.table} data-live="false" hidden={tab !== "play"}>
        <div className={s.cloth} data-over={over}>
          {sides.map((side) => {
            const id = g.table[side];
            const c =
              shown && id !== null
                ? count(g, side, id, g.table[side === "you" ? "rival" : "you"])
                : null;
            return (
              <p key={side} data-side={side} data-shown={shown} aria-hidden="true">
                <b>{c?.sum}</b>
                <span>{c && c.sum !== c.base ? parts(c) : ""}</span>
              </p>
            );
          })}
        </div>
        {sides.flatMap((side) =>
          (["table", "hand", "pile"] as const).map((zone) => (
            <i
              key={side + zone}
              className={s.spot}
              data-spot={`${side}-${zone}`}
              data-side={side}
              data-zone={zone}
            />
          )),
        )}
        <div className={s.cards} aria-hidden="true">
          {[...list]
            .sort((a, b) => a.key.localeCompare(b.key))
            .map((c) => (
              <i
                key={c.key}
                className={s.card}
                data-card={c.key}
                data-side={c.side}
                data-zone={c.zone}
                style={
                  {
                    "--k": c.i - (c.n - 1) / 2,
                    "--i": c.i,
                    backgroundPosition: place(
                      c.zone === "table" || (c.zone === "hand" && c.side === "you") ? c.card : BACK,
                    ),
                  } as CSSProperties
                }
              />
            ))}
        </div>
        <canvas ref={canvas} className={s.canvas} />

        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as a fan */}
        <div role="group" aria-label="Your hand" className={s.hand}>
          {g.hand.you.map((id, i, all) => (
            <button
              key={id}
              type="button"
              className={s.hit}
              data-hit
              data-on={point === id}
              style={{ "--k": i - (all.length - 1) / 2 } as CSSProperties}
              aria-label={`Lay ${label(id)}. ${cards[id].power ?? ""}`}
              aria-disabled={g.phase !== "you"}
              onPointerDown={(e) => onDown(e, id)}
              onPointerMove={(e) => onMove(e, id, i)}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={(e) => {
                if (down.current || e.pointerType === "touch") return;
                setPoint(null);
              }}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                setPoint(id);
                table.current?.point(i);
              }}
              onBlur={() => setPoint((p) => (p === id ? null : p))}
              onKeyDown={(e) => {
                const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                const n = Number(e.key);
                const row = e.currentTarget.parentElement?.children;
                if (step) {
                  e.preventDefault();
                  (row?.[(i + step + all.length) % all.length] as HTMLElement)?.focus();
                } else if (n >= 1 && n <= all.length) {
                  keys.current = i;
                  play(all[n - 1]);
                }
              }}
              onClick={(e) =>
                onClick(
                  e,
                  id,
                  i,
                  "pointerType" in e.nativeEvent && e.nativeEvent.pointerType === "touch",
                )
              }
            />
          ))}
        </div>
        <p className={s.left} aria-hidden="true">
          {g.pile.you.length ? `${g.pile.you.length} left` : ""}
        </p>

        {g.phase === "over" && (
          <div className={s.end}>
            <h2>{ends}</h2>
            <p>
              {Math.max(result.you, result.rival)} to {Math.min(result.you, result.rival)}
            </p>
            <button type="button" data-again onClick={start}>
              Play again
            </button>
          </div>
        )}
      </div>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a click beside the card closes it, Escape does it on a keyboard */}
      <dialog
        ref={rules}
        className={s.rules}
        aria-labelledby="rules-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <h2 id="rules-title">Four rules</h2>
          <button type="button" aria-label="Close the rules" onClick={() => rules.current?.close()}>
            <X aria-hidden />
          </button>
          <ol>
            <li>Both lay one card. The higher number takes the round.</li>
            <li>
              A suit that beats the other one counts 3 more: kite, bell, leaf, key and round to
              kite.
            </li>
            <li>Whoever takes a round lays first in the next. Equal numbers: nobody takes it.</li>
            <li>
              Nine rounds, twelve cards, four in the hand. Five rounds win, or the most after nine.
            </li>
          </ol>
          <p>Cards with a picture bend these rules. Point at one to read how.</p>
        </div>
      </dialog>
    </>
  );
}
