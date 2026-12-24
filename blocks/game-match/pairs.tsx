"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./game-match.module.css";
import { Back, Paints, type SceneId, scenes } from "./scenes";
import { picture, type Sheet, Turner } from "./turn";

type Level = "gentle" | "regular" | "sneaky";
type Phase = "look" | "play" | "won" | "deal";
type Best = Partial<Record<Level, number>>;

const levels: { id: Level; name: string; note: string }[] = [
  { id: "gentle", name: "Gentle", note: "Six pairs, all the time in the world." },
  { id: "regular", name: "Regular", note: "Eight pairs that stay where they are." },
  { id: "sneaky", name: "Sneaky", note: "Miss, and two cards trade places." },
];

const FIRST: SceneId[] = [
  ...(["toast", "jump", "clock", "date"] as const),
  ...(["moth", "bath", "snail", "egg"] as const),
  ...(["date", "clock", "toast", "jump"] as const),
  ...(["egg", "snail", "moth", "bath"] as const),
];
const ids = Object.keys(scenes) as SceneId[];
const BLEED = 90;
const KEEP = "sunday-pairs-best";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
const mix = <T,>(list: T[]) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const deal = (level: Level) => {
  const some = level === "gentle" ? mix(ids).slice(0, 6) : ids;
  return mix([...some, ...some]);
};

export function Pairs() {
  const [level, setLevel] = useState<Level>("regular");
  const [deck, setDeck] = useState(FIRST);
  const [phase, setPhase] = useState<Phase>("look");
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<SceneId[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [best, setBest] = useState<Best>({});
  const [record, setRecord] = useState(false);
  const [at, setAt] = useState(0);
  const [news, setNews] = useState("");

  const table = useRef<HTMLUListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paints = useRef<SVGSVGElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const turner = useRef<Turner | null>(null);
  const sheets = useRef(new Map<string, HTMLCanvasElement>());
  const timers = useRef(new Set<number>());

  const later = useCallback((ms: number, run: () => void) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      run();
    }, ms);
    timers.current.add(id);
  }, []);
  const hush = useCallback(() => {
    for (const id of timers.current) clearTimeout(id);
    timers.current.clear();
  }, []);

  const isUp = (i: number) =>
    phase === "look" || phase === "won" || open.includes(i) || found.includes(deck[i]);
  const ups = deck.map((_, i) => (isUp(i) ? "1" : "0")).join("");

  /* ---------- pictures of the cards, for the moment they bend ---------- */

  const shoot = useCallback(async () => {
    const svg = paints.current;
    const root = table.current;
    if (!svg || !root) return;
    await document.fonts.ready;
    const first = cards.current[0];
    const radius = first ? Number.parseFloat(getComputedStyle(first).borderTopLeftRadius) : 0;
    const shot = new Map<string, HTMLCanvasElement>();
    for (const side of root.querySelectorAll<HTMLElement>("[data-side]")) {
      const id = side.dataset.side as string;
      if (!shot.has(id)) shot.set(id, await picture(side, svg, radius));
    }
    for (const [id, c] of shot) sheets.current.set(id, c);
    if (turner.current) turner.current.radius = radius;
  }, []);

  useEffect(() => {
    if (!canvas.current || !table.current) return;
    const t = new Turner(canvas.current, BLEED);
    turner.current = t;
    t.shade = getComputedStyle(table.current).getPropertyValue("--pm-shadow").trim();
    let wait = 0;
    const ro = new ResizeObserver(() => {
      t.stop();
      t.fit();
      clearTimeout(wait);
      wait = window.setTimeout(() => shoot().catch(() => undefined), 80);
    });
    ro.observe(table.current);
    try {
      setBest(JSON.parse(localStorage.getItem(KEEP) ?? "{}"));
    } catch {}
    return () => {
      ro.disconnect();
      clearTimeout(wait);
      t.stop();
      hush();
    };
  }, [shoot, hush]);

  const was = useRef(ups);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = ups;
    const changed = [...ups].flatMap((c, i) =>
      before.length === ups.length && c !== before[i] ? [i] : [],
    );
    if (!changed.length || calm()) return;
    for (const i of changed) {
      const el = cards.current[i];
      const up = sheets.current.get(deck[i]);
      const down = sheets.current.get("back");
      if (!el || !up || !down) continue;
      const wave = changed.length > 2 ? ((i % 4) + Math.floor(i / 4)) * 55 : 0;
      turner.current?.turn(i, el, { up, down } as Sheet, ups[i] === "1" ? 1 : 0, wave);
    }
  }, [ups, deck]);

  /* ---------- the little plays ---------- */

  const play = useCallback((i: number) => {
    const el = cards.current[i];
    if (!el || calm() || el.dataset.play !== undefined) return;
    el.dataset.play = "";
    window.setTimeout(() => delete el.dataset.play, 2650);
  }, []);

  /* ---------- the clock ---------- */

  useEffect(() => {
    if (phase !== "play") return;
    const id = setInterval(() => {
      if (!document.hidden) setTime((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  /* ---------- rules ---------- */

  const start = () => {
    setPhase("play");
    setNews("The cards are face down. Find the pairs.");
    cards.current[at]?.focus({ preventScroll: true });
  };

  /** Cards slide from somewhere else on the table to where they are now. */
  const slide = (from: Map<number, number>, time: number) => {
    if (calm()) return;
    for (const [i, j] of from) {
      const el = cards.current[i];
      const other = cards.current[j];
      if (!el || !other || i === j) continue;
      const x = other.offsetLeft - el.offsetLeft;
      const y = other.offsetTop - el.offsetTop;
      const len = Math.hypot(x, y) || 1;
      const bow = (i > j ? 1 : -1) * Math.min(46, len * 0.22);
      el.animate(
        [
          { transform: `translate(${x}px, ${y}px)`, zIndex: 3 },
          {
            transform: `translate(${x / 2 - (y / len) * bow}px, ${y / 2 + (x / len) * bow}px) rotate(${bow / 7}deg) scale(1.04)`,
            zIndex: 3,
          },
          { transform: "none", zIndex: 3 },
        ],
        { duration: time, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
      );
    }
  };

  const again = (next: Level = level) => {
    hush();
    const same = (next === "gentle") === (level === "gentle");
    setLevel(next);
    setPhase("deal");
    setOpen([]);
    setFound([]);
    setMoves(0);
    setTime(0);
    setRecord(false);
    setAt(0);
    setNews("Dealing.");
    const wait = calm() ? 0 : ups.includes("1") ? 1000 : 80;
    later(wait, () => {
      const cardsNow = deal(next);
      setDeck(cardsNow);
      if (same) {
        const places = mix(cardsNow.map((_, i) => i));
        slide(new Map(places.map((j, i) => [i, j])), 620);
      }
      later(calm() ? 0 : same ? 680 : 120, () => {
        setPhase("look");
        setNews("All cards are face up. Press Start when you have looked long enough.");
      });
    });
  };

  const trade = (now: number[], known: SceneId[]) => {
    const shut = deck.flatMap((id, i) => (known.includes(id) ? [] : [i]));
    // One of the two you just saw moves. That is the sneaky part.
    const a = now[Math.floor(Math.random() * 2)];
    const others = shut.filter((i) => i !== a && deck[i] !== deck[a]);
    const b = others[Math.floor(Math.random() * others.length)];
    if (b === undefined) return;
    setDeck((d) => d.map((id, i) => (i === a ? d[b] : i === b ? d[a] : id)));
    slide(
      new Map([
        [a, b],
        [b, a],
      ]),
      760,
    );
    setNews(`${place(a)} and ${place(b)} traded places.`);
  };

  const place = (i: number) => `Row ${Math.floor(i / 4) + 1}, card ${(i % 4) + 1}`;

  const pick = (i: number) => {
    setAt(i);
    const id = deck[i];
    if (phase === "look" || phase === "won" || found.includes(id)) {
      play(i);
      return;
    }
    if (phase !== "play" || open.includes(i)) return;
    if (open.length === 2) {
      // Impatient is fine: the last two close and this one opens.
      if (level === "sneaky") return;
      hush();
      setOpen([i]);
      setNews(scenes[id].title);
      return;
    }
    const now = [...open, i];
    setOpen(now);
    if (now.length === 1) {
      setNews(scenes[id].title);
      return;
    }
    const count = moves + 1;
    setMoves(count);
    if (deck[now[0]] === id) {
      const all = [...found, id];
      setFound(all);
      setOpen([]);
      setNews(`${scenes[id].title}. A pair.`);
      const wait = calm() ? 0 : 560;
      const [a, b] = now;
      window.setTimeout(() => play(a), wait);
      window.setTimeout(() => play(b), wait + 160);
      if (all.length === deck.length / 2) win(count);
      return;
    }
    setNews(`${scenes[id].title}. Not a pair.`);
    later(1250, () => {
      setOpen([]);
      if (level === "sneaky") later(calm() ? 0 : 660, () => trade(now, found));
    });
  };

  const win = (count: number) => {
    setPhase("won");
    const old = best[level];
    if (old === undefined || time < old) {
      const next = { ...best, [level]: time };
      setBest(next);
      setRecord(old !== undefined);
      try {
        localStorage.setItem(KEEP, JSON.stringify(next));
      } catch {}
    }
    setNews(`That was the last pair. ${count} moves in ${clock(time)}.`);
    deck.forEach((_, i) => {
      later(3000 + ((i % 4) + Math.floor(i / 4)) * 130, () => play(i));
    });
  };

  const walk = (e: KeyboardEvent) => {
    const col = at % 4;
    const to = {
      ArrowRight: col < 3 ? at + 1 : at,
      ArrowLeft: col > 0 ? at - 1 : at,
      ArrowDown: at + 4,
      ArrowUp: at - 4,
      Home: at - col,
      End: at - col + 3,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to < 0 || to >= deck.length) return;
    setAt(to);
    cards.current[to]?.focus();
  };

  const pairs = deck.length / 2;
  const say =
    phase === "look"
      ? "Have a good look first. Touch a card if you are curious."
      : phase === "won"
        ? record
          ? "All of them, and faster than ever before."
          : "All of them. Nothing left to do today."
        : phase === "deal"
          ? "Shuffling, slowly."
          : found.length
            ? `${found.length} of ${pairs} pairs found.`
            : (levels.find((l) => l.id === level)?.note ?? "");

  return (
    <div className={s.game}>
      <svg ref={paints} className={s.paints} aria-hidden="true">
        <Paints />
      </svg>

      <header className={s.head}>
        <h1>Sunday pairs</h1>
        <p>{say}</p>
      </header>

      <dl className={s.stats}>
        <div>
          <dt>Moves</dt>
          <dd>{moves}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{clock(time)}</dd>
        </div>
        <div>
          <dt>Best</dt>
          <dd>{best[level] === undefined ? "none" : clock(best[level])}</dd>
        </div>
      </dl>

      <div className={s.controls}>
        <fieldset className={s.levels}>
          <legend className={s.srOnly}>Difficulty</legend>
          {levels.map((l) => (
            <label key={l.id}>
              <input
                type="radio"
                name="level"
                checked={level === l.id}
                onChange={() => again(l.id)}
                className={s.srOnly}
              />
              <span>{l.name}</span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className={s.go}
          onClick={() => (phase === "look" ? start() : again())}
          aria-disabled={phase === "deal"}
        >
          {phase === "look" || phase === "deal" ? "Start" : "New game"}
        </button>
      </div>

      <div className={s.table} style={{ "--bleed": `${BLEED}px` } as CSSProperties}>
        <ul ref={table} className={s.cards} aria-label="Cards" onKeyDown={walk}>
          {deck.map((id, i) => {
            const up = ups[i] === "1";
            const { title, ground, art } = scenes[id];
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: a place on the table, the card on it changes
              <li key={i}>
                <button
                  ref={(el) => {
                    cards.current[i] = el;
                  }}
                  type="button"
                  className={s.card}
                  tabIndex={i === at ? 0 : -1}
                  data-up={up || undefined}
                  aria-label={`${place(i)}, ${up ? title : "face down"}${found.includes(id) ? ", found" : ""}`}
                  onClick={() => pick(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse" && phase !== "play" && up) play(i);
                  }}
                >
                  <span className={s.front} data-side={id} data-ground={ground} aria-hidden="true">
                    <svg viewBox="0 0 168 200" aria-hidden="true">
                      {art}
                    </svg>
                    <span className={s.title} data-title>
                      {title}
                    </span>
                  </span>
                  <span className={s.back} data-side="back" aria-hidden="true">
                    <svg viewBox="0 0 168 200" aria-hidden="true">
                      <Back />
                    </svg>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className={s.air} aria-hidden="true">
          <canvas ref={canvas} />
        </div>
      </div>

      <p className={s.srOnly} aria-live="polite">
        {news}
      </p>
    </div>
  );
}
