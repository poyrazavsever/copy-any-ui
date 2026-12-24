"use client";

import { Flame, Heart, Moon } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Chart } from "./chart";
import s from "./game-quests.module.css";
import { Pile } from "./pile";
import { first, LEVEL, type Need, type Quest, skies, spare, start } from "./quests";
import { Blank, Sheet } from "./sheet";

const icons = { Health: Heart, Warmth: Flame, Rest: Moon };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What is already done when you open the book. */
const begun: Record<string, number[]> = {
  roof: [3, 0, 0],
  ferry: [1, 0],
  tower: [0, 0, 0],
  well: [1, 0, 0],
  marsh: [0, 0, 0],
};

export function Log() {
  const [quests, setQuests] = useState(first);
  const [order, setOrder] = useState(first.map((q) => q.id));
  const [ticks, setTicks] = useState(begun);
  const [sealed, setSealed] = useState<string[]>([]);
  const [pressing, setPressing] = useState<string | null>(null);
  const [blank, setBlank] = useState<string | null>(null);
  const [xp, setXp] = useState(start.xp);
  const [needs, setNeeds] = useState(start.needs);
  const [news, setNews] = useState("");

  const step = order.length > 5 ? 42 : 48;
  const pile = useRef<Pile | null>(null);
  const heap = useRef<HTMLDivElement>(null);
  const timers = useRef(new Set<number>());

  const later = (ms: number, run: () => void) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      run();
    }, ms);
    timers.current.add(t);
  };

  useEffect(() => {
    const all = timers.current;
    pile.current ??= new Pile();
    return () => {
      pile.current?.stop();
      for (const t of all) clearTimeout(t);
    };
  }, []);

  /* The pile hears about every new order, and about sheets that are new. */
  const known = useRef(new Set<string>());
  // biome-ignore lint/correctness/useExhaustiveDependencies: a saved page is a new element with an old name
  useLayoutEffect(() => {
    pile.current ??= new Pile();
    const p = pile.current;
    const fresh: string[] = [];
    const els = heap.current?.querySelectorAll<HTMLElement>("[data-sheet]") ?? [];
    const here = new Set<string>();
    for (const el of els) {
      const id = el.dataset.sheet as string;
      here.add(id);
      if (!known.current.has(id) && known.current.size) fresh.push(id);
      p.add(id, el, { x: 0, y: 0, r: 0 });
    }
    for (const id of known.current) if (!here.has(id)) p.drop(id);
    known.current = here;
    p.arrange(order, step);
    for (const id of fresh) p.enter(id);
  }, [order, step, quests]);

  const front = order[0];
  const quest = quests.find((q) => q.id === front);

  /** Whoever was reading in the pile goes on at the top of the sheet that is now in front. */
  const follow = useCallback(() => {
    const at = document.activeElement;
    if (at !== document.body && !heap.current?.contains(at)) return;
    requestAnimationFrame(() =>
      heap.current?.querySelector<HTMLElement>("[data-front] h2")?.focus({ preventScroll: true }),
    );
  }, []);
  const pull = useCallback(
    (id: string) => {
      pile.current?.out(id, () => {
        setOrder((o) => [id, ...o.filter((x) => x !== id)]);
        follow();
      });
    },
    [follow],
  );
  const tuck = useCallback(
    (id: string) => {
      pile.current?.out(id, () => {
        setOrder((o) => [...o.filter((x) => x !== id), id]);
        follow();
      });
    },
    [follow],
  );

  const tick = (q: Quest, i: number) => {
    const of = q.steps[i].of;
    const now = ticks[q.id][i];
    const next = now >= of ? 0 : now + 1;
    const all = ticks[q.id].map((n, k) => (k === i ? next : n));
    setTicks((t) => ({ ...t, [q.id]: all }));
    if (q.steps.every((t, k) => all[k] >= t.of)) setNews("Every step is done. Press the seal.");
  };

  const seal = (q: Quest) => {
    setPressing(q.id);
    const wait = calm() ? 0 : 1;
    later(620 * wait, () => pile.current?.thud(q.id));
    later(760 * wait, () => {
      const [need, more] = q.gives;
      setXp((v) => v + q.xp);
      setNeeds((n) => ({ ...n, [need]: Math.min(100, n[need] + more) }));
      setNews(`${q.title} is sealed. ${q.xp} experience, ${need} up by ${more}.`);
      setSealed((v) => [...v, q.id]);
    });
    later(1500 * wait, () => setPressing(null));
    if (sealed.length + 1 < quests.length) later(2700 * wait + 300, () => tuck(q.id));
  };

  const write = () => {
    if (blank) {
      pull(blank);
      return;
    }
    const id = `own-${quests.length}`;
    setBlank(id);
    setOrder((o) => [id, ...o]);
    later(calm() ? 0 : 500, () => {
      heap.current?.querySelector<HTMLInputElement>("[data-first]")?.focus({ preventScroll: true });
    });
    heap.current?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  };

  const save = (id: string, title: string, steps: string[]) => {
    const own = quests.length - first.length;
    setQuests((all) => [
      ...all,
      {
        id,
        title,
        note: "Written down, so it counts.",
        steps: steps.map((text) => ({ text, of: 1 })),
        xp: 60,
        gives: ["Rest", 6],
        place: spare[own],
      },
    ]);
    setTicks((t) => ({ ...t, [id]: steps.map(() => 0) }));
    setBlank(null);
    setNews(`${title} is on the pile.`);
  };

  const cancel = (id: string) => {
    pile.current?.out(id, () => {
      setOrder((o) => o.filter((x) => x !== id));
      setBlank(null);
    });
  };

  const level = start.level + Math.floor(xp / LEVEL);
  const into = xp % LEVEL;
  const full = quests.length - first.length >= spare.length;

  return (
    <div className={s.log}>
      <header className={s.head}>
        <h1>Wren&rsquo;s log</h1>
        <p>Mapmaker, on foot. Nothing here is urgent except the snow.</p>
      </header>

      <section className={s.status} aria-label="How Wren is doing">
        <div className={s.tag}>
          <div className={s.paper} data-cut="tag" aria-hidden="true" />
          <p>
            Frost month
            <b key={sealed.length}>{start.day + sealed.length}</b>
            {skies[sealed.length % skies.length]}
          </p>
        </div>
        <dl className={s.needs}>
          {(Object.keys(needs) as Need[]).map((n) => {
            const Icon = icons[n];
            return (
              <div key={n} data-need={n} style={{ "--to": needs[n] / 100 } as CSSProperties}>
                <dt>
                  <Icon aria-hidden="true" />
                  {n}
                </dt>
                <dd>{needs[n]}</dd>
              </div>
            );
          })}
        </dl>
        <div className={s.level} style={{ "--to": into / LEVEL } as CSSProperties}>
          <p>
            Level <b key={level}>{level}</b>
          </p>
          <p>
            {into} of {LEVEL}
          </p>
        </div>
      </section>

      <div
        ref={heap}
        className={s.pile}
        style={{ "--under": `${(order.length - 1) * step}px` } as CSSProperties}
      >
        {[...quests.map((q) => q.id), ...(blank ? [blank] : [])].map((id) => {
          const q = quests.find((x) => x.id === id);
          const depth = order.indexOf(id);
          const place = {
            pile,
            depth,
            count: order.length,
            step,
            move: () => (depth ? pull(id) : tuck(id)),
          };
          return q ? (
            <Sheet
              key={id}
              {...place}
              quest={q}
              ticks={ticks[id]}
              sealed={sealed.includes(id)}
              pressing={pressing === id}
              tick={(i) => tick(q, i)}
              seal={() => seal(q)}
            />
          ) : (
            <Blank
              key="blank"
              {...place}
              id={id}
              save={(title, steps) => save(id, title, steps)}
              cancel={() => cancel(id)}
            />
          );
        })}
      </div>

      <section className={s.map} aria-label="Map">
        <div className={s.paper} data-cut="map" aria-hidden="true" />
        <Chart quests={quests} sealed={sealed} here={quest?.place} pick={pull} />
      </section>

      <button
        type="button"
        className={s.scrap}
        onClick={write}
        aria-disabled={full && !blank}
        disabled={full}
      >
        <span className={s.paper} data-cut="scrap" aria-hidden="true" />
        <span>{full ? "The pile is high enough" : "Write down something new"}</span>
      </button>

      <p className={s.srOnly} aria-live="polite">
        {news}
      </p>
    </div>
  );
}
