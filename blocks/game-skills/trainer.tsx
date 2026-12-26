"use client";

import { ListChecks, RotateCcw, Undo2, Volume2, VolumeX, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./game-skills.module.css";
import { icons } from "./icons";
import { columnAt, wireAt } from "./shape";
import {
  type Build,
  branches,
  byId,
  canGrow,
  cutFrom,
  grow,
  left,
  POINTS,
  pathTo,
  prune,
  repair,
  type Skill,
  skills,
  spent,
  starters,
  stats,
  total,
} from "./skills";
import { makeSound } from "./sound";
import { makeVine, type Vine } from "./vine";

const KEY = "trained-tree";
const names = ["Build one", "Build two"];
const plural = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Trainer() {
  const [builds, setBuilds] = useState<[Build, Build]>(starters);
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState("harvest");
  const [over, setOver] = useState<string | null>(null);
  const [before, setBefore] = useState<Build | null>(null);
  const [sound, setSound] = useState(false);
  const [said, setSaid] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shade = useRef<HTMLCanvasElement>(null);
  const vine = useRef<Vine | null>(null);
  const noise = useRef<ReturnType<typeof makeSound> | null>(null);
  const list = useRef<HTMLDialogElement>(null);
  const touch = useRef(false);

  const build = builds[active];
  const shown = byId[over ?? chosen];
  const has = build.includes(shown.id);
  const path = pathTo(build, shown.id);
  const price = spent(path);
  const free = left(build);
  const cut = cutFrom(build, shown.id);
  const after = has ? build : [...build, ...path];

  /* The canvas takes over from the painted still before the first frame is shown. */
  useBefore(() => {
    if (!stage.current || !canvas.current || !shade.current) return;
    const n = makeSound();
    const v = makeVine(stage.current, canvas.current, shade.current, n);
    noise.current = n;
    vine.current = v;
    let first = starters[0];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      const a = repair(saved?.builds?.[0]);
      const b = repair(saved?.builds?.[1]);
      const at = saved?.active === 1 ? 1 : 0;
      if (a && b) {
        first = at ? b : a;
        setBuilds([a, b]);
        setActive(at);
      }
    } catch {}
    v.set(first, true);
    v.preview(pathTo(first, "harvest"), true);
    return () => {
      v.stop();
      n.stop();
    };
  }, []);

  const aim = has ? "" : path.join();
  useEffect(() => {
    vine.current?.preview(aim ? aim.split(",") : []);
  }, [aim]);

  const keep = (next: [Build, Build], at: number) => {
    setBuilds(next);
    setActive(at);
    vine.current?.set(next[at], false);
    try {
      localStorage.setItem(KEY, JSON.stringify({ builds: next, active: at }));
    } catch {}
  };
  const change = (b: Build) => keep(active ? [builds[0], b] : [b, builds[1]], active);

  const growOne = (id: string) => {
    if (!canGrow(build, id)) {
      const short = spent(pathTo(build, id)) - free;
      setSaid(`${byId[id].name} needs ${plural(short)} more.`);
      return;
    }
    const next = grow(build, id);
    setBefore(null);
    change(next);
    setSaid(`${byId[id].name} is growing. ${plural(left(next))} left.`);
  };
  const cutOne = (id: string) => {
    const next = prune(build, id);
    setBefore(null);
    change(next);
    setSaid(`${byId[id].name} is cut. ${plural(left(next))} left.`);
  };
  const reset = () => {
    if (before) {
      change(before);
      setBefore(null);
      setSaid("The tree is back.");
      return;
    }
    setBefore(build);
    change([]);
    setSaid(`Bare trunk. ${plural(POINTS)} left.`);
  };

  /** A mouse or a key grows straight away; a finger first shows what it touched. */
  const press = (e: MouseEvent, id: string) => {
    const again = chosen === id;
    const keys = e.detail === 0;
    setChosen(id);
    if (build.includes(id)) return;
    if (keys || again || !touch.current) growOne(id);
  };

  const onKey = (e: KeyboardEvent, from: Skill) => {
    if ((e.key === "Delete" || e.key === "Backspace") && build.includes(from.id)) {
      e.preventDefault();
      cutOne(from.id);
      return;
    }
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
      e.key
    ];
    if (!way) return;
    e.preventDefault();
    let best: Skill | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const k of skills) {
      const dx = k.x - from.x;
      const dy = k.y - from.y;
      const ahead = dx * way[0] + dy * way[1];
      const aside = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
      if (ahead > 0.1 && ahead + aside * 2.2 < least) {
        best = k;
        least = ahead + aside * 2.2;
      }
    }
    if (best) stage.current?.querySelector<HTMLElement>(`[data-node="${best.id}"]`)?.focus();
  };

  const state = (k: Skill) => {
    if (build.includes(k.id)) return "grown";
    const p = pathTo(build, k.id);
    if (spent(p) > free) return `needs ${plural(spent(p) - free)} more`;
    return p.length > 1 ? `${plural(spent(p))}, needs ${byId[p[0]].name} first` : plural(k.cost);
  };

  return (
    <>
      <div className={s.side}>
        <h1 id="skills-title">Train your gardener</h1>

        <div className={s.points}>
          <p>
            <b>{free}</b> {free === 1 ? "point" : "points"} to spend
          </p>
          <div aria-hidden="true">
            {Array.from({ length: POINTS }, (_, i) => {
              const all = branches.flatMap((b) =>
                Array.from(
                  { length: spent(build.filter((id) => byId[id].branch === b.id)) },
                  () => b.id,
                ),
              );
              const next = !all[i] && !has && i < all.length + price;
              // biome-ignore lint/suspicious/noArrayIndexKey: twelve fixed places
              return <i key={i} data-branch={all[i]} data-next={next} />;
            })}
          </div>
        </div>

        <div className={s.card} data-branch={shown.branch}>
          <p className={s.kind}>
            {branches.find((b) => b.id === shown.branch)?.name}
            <span>{plural(shown.cost)}</span>
          </p>
          <h2>{shown.name}</h2>
          <p className={s.effect}>{shown.effect}</p>
          <p className={s.need}>
            {has
              ? cut.length > 1
                ? `${cut
                    .slice(1)
                    .map((id) => byId[id].name)
                    .join(" and ")} would fall too.`
                : "Grown. You can take it back at any time."
              : path.length > 1
                ? `Grows with ${path
                    .slice(0, -1)
                    .map((id) => byId[id].name)
                    .join(" and ")}.`
                : shown.needs
                  ? `${byId[shown.needs].name} is ready for it.`
                  : "Grows straight from the trunk."}
          </p>
          {has ? (
            <button type="button" className={s.cut} onClick={() => cutOne(shown.id)}>
              Prune, {plural(spent(cut))} back
            </button>
          ) : (
            <button
              type="button"
              className={s.grow}
              aria-disabled={price > free}
              onClick={() => growOne(shown.id)}
            >
              {price > free ? `${plural(price - free)} short` : `Grow for ${plural(price)}`}
            </button>
          )}
        </div>

        <dl className={s.stats}>
          {stats.map((o) => {
            const now = total(build, o.id);
            const then = total(after, o.id);
            return (
              <div key={o.id}>
                <dt>{o.name}</dt>
                <dd>
                  {now}
                  {then > now && <span>+{then - now}</span>}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      <div className={s.wall}>
        <div className={s.bar}>
          <fieldset>
            <legend>Saved builds</legend>
            {names.map((n, i) => (
              <label key={n}>
                <input
                  type="radio"
                  name="build"
                  checked={active === i}
                  onChange={() => {
                    setBefore(null);
                    keep(builds, i);
                  }}
                />
                <span>{n}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            aria-label="All skills you have"
            onClick={() => list.current?.showModal()}
          >
            <ListChecks aria-hidden />
          </button>
          <button
            type="button"
            disabled={!build.length && !before}
            aria-label={before ? "Bring the tree back" : "Prune everything"}
            onClick={reset}
          >
            {before ? <Undo2 aria-hidden /> : <RotateCcw aria-hidden />}
          </button>
          <button
            type="button"
            aria-pressed={sound}
            aria-label="Sound"
            onClick={() => {
              noise.current?.toggle(!sound);
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          </button>
        </div>

        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out over the drawing */}
        <div
          ref={stage}
          className={s.stage}
          role="group"
          aria-label="Skill tree, move with the arrow keys"
        >
          <div className={s.paper} aria-hidden="true">
            <canvas ref={shade} className={s.shade} />
            <canvas ref={canvas} />
          </div>
          {skills.map((k) => {
            const Icon = icons[k.id];
            const grown = build.includes(k.id);
            const p = grown ? [] : pathTo(build, k.id);
            return (
              <button
                key={k.id}
                type="button"
                data-node={k.id}
                data-branch={k.branch}
                data-grown={grown}
                data-open={!grown && p.length === 1 && k.cost <= free}
                data-path={!has && path.includes(k.id)}
                data-chosen={chosen === k.id}
                data-place={k.label}
                className={s.node}
                style={{ left: pct(columnAt(k.x)), top: pct(wireAt(k.y)) } as CSSProperties}
                tabIndex={chosen === k.id ? 0 : -1}
                aria-pressed={grown}
                aria-label={`${k.name}, ${state(k)}`}
                onPointerDown={(e) => {
                  touch.current = e.pointerType === "touch";
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOver(k.id)}
                onPointerLeave={() => setOver(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setChosen(k.id)}
                onKeyDown={(e) => onKey(e, k)}
                onClick={(e) => press(e, k.id)}
              >
                <i data-disc>
                  <Icon aria-hidden />
                </i>
                <span data-label>{k.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className={s.hidden} role="status">
        {said}
      </p>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a click beside the list closes it, Escape does it on a keyboard */}
      <dialog
        ref={list}
        className={s.list}
        aria-labelledby="list-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <h2 id="list-title">{names[active]}</h2>
          <button type="button" aria-label="Close the list" onClick={() => list.current?.close()}>
            <X aria-hidden />
          </button>
          {branches.map((b) => {
            const own = skills.filter((k) => k.branch === b.id && build.includes(k.id));
            return (
              <section key={b.id} data-branch={b.id}>
                <h3>
                  {b.name}
                  <span>{plural(spent(own.map((k) => k.id)))}</span>
                </h3>
                {own.length ? (
                  <ul>
                    {own.map((k) => (
                      <li key={k.id}>
                        <b>{k.name}</b> {k.effect}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Nothing grown here yet.</p>
                )}
              </section>
            );
          })}
        </div>
      </dialog>
    </>
  );
}
