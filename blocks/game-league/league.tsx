"use client";

import { AudioLines, Check, Ear, MapPin, Mic, Music4, RotateCcw } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { first, type Player, players, type Task, tasks, YOU } from "./data";
import { Crown, Face, Laurel, Note } from "./faces";
import s from "./game-league.module.css";

const START = players.find((p) => p.id === YOU)?.points ?? 0;
const icons = { warm: AudioLines, bars: Music4, help: Ear, come: MapPin, record: Mic };
const ordinals = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
const none = { warm: 0, bars: 0, help: 0, come: 0, record: 0 };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ranked = (you: number) =>
  players
    .map((p) => (p.id === YOU ? { ...p, points: you } : p))
    .sort((a, b) => b.points - a.points);
const outBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

/** How far a block sinks below the winner's: a fixed step for the place, the rest by points. */
const sink = (place: number, points: number, best: number) =>
  place === 0 ? 0 : 28 + place * 14 + Math.min(60, (1 - points / best) * 150);

/** Position on the line beside the board, from the last singer to a little past the first. */
const along = (points: number) => (points - 610) / 680;

/** The easiest thing still open that closes the gap, if one is enough. */
const enough = (gap: number, done: Record<Task["id"], number>) =>
  tasks
    .filter((t) => done[t.id] < t.times && t.points > gap)
    .sort((a, b) => a.points - b.points)[0];

export function League() {
  const [points, setPoints] = useState(START);
  const [done, setDone] = useState<Record<Task["id"], number>>(none);
  const [rival, setRival] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const crown = useRef<HTMLSpanElement>(null);

  const order = ranked(points);
  const key = order.map((p) => p.id).join(" ");
  const place = order.findIndex((p) => p.id === YOU);

  /* ---------- places: rows slide past each other, faces fly to and from the podium ---------- */

  const before = useRef(new Map<string, { row?: DOMRect; face: DOMRect }>());
  const flights = useRef(new Map<string, { el: HTMLElement; stop: () => void }>());

  const measure = useCallback(() => {
    before.current.clear();
    for (const face of root.current?.querySelectorAll<HTMLElement>("[data-face]") ?? []) {
      const id = face.dataset.face as string;
      before.current.set(id, {
        row: face.closest("[data-row]")?.getBoundingClientRect(),
        face: (flights.current.get(id)?.el ?? face).getBoundingClientRect(),
      });
    }
  }, []);

  const fly = useCallback((id: string, from: DOMRect, seat: HTMLElement) => {
    const layer = sky.current;
    if (!layer) return;
    flights.current.get(id)?.stop();
    const el = seat.cloneNode(true) as HTMLElement;
    el.removeAttribute("data-face");
    layer.append(el);
    seat.style.visibility = "hidden";
    const start = performance.now();
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      el.remove();
      seat.style.visibility = "";
      flights.current.delete(id);
    };
    // The seat may still be moving, so aim at where it is now, every frame.
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 640));
      const to = seat.getBoundingClientRect();
      const base = layer.getBoundingClientRect();
      const e = outBack(t);
      const x = from.left + (to.left - from.left) * e;
      const y = from.top + (to.top - from.top) * e - Math.sin(t * Math.PI) * 46;
      const w = from.width + (to.width - from.width) * Math.min(1, e);
      el.style.cssText = `position:absolute;left:0;top:0;width:${to.width}px;height:${to.width}px;transform-origin:0 0;transform:translate(${x - base.left}px,${y - base.top}px) scale(${w / to.width}) rotate(${Math.sin(t * Math.PI) * -7}deg)`;
      if (t < 1) frame = requestAnimationFrame(step);
      else stop();
    };
    flights.current.set(id, { el, stop });
    step(start);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes, and only then
  useLayoutEffect(() => {
    if (!before.current.size || calm()) return;
    for (const face of root.current?.querySelectorAll<HTMLElement>("[data-face]") ?? []) {
      const id = face.dataset.face as string;
      const was = before.current.get(id);
      const row = face.closest<HTMLElement>("[data-row]");
      if (!was) continue;
      if (row && was.row) {
        for (const a of row.getAnimations()) if (a.id === "slide") a.cancel();
        const by = was.row.top - row.getBoundingClientRect().top;
        if (Math.abs(by) < 1) continue;
        const me = id === YOU;
        // You lift off the page and pass; the others are nudged aside and settle a beat later.
        row.animate(
          me
            ? [
                { transform: `translateY(${by}px) scale(1)`, zIndex: 3 },
                { transform: `translateY(${by * 0.45}px) scale(1.035)`, zIndex: 3, offset: 0.4 },
                { transform: "none", zIndex: 3 },
              ]
            : [
                { transform: `translateY(${by}px)` },
                { transform: `translate(14px, ${by * 0.5}px) scale(0.985)`, offset: 0.45 },
                { transform: "none" },
              ],
          {
            id: "slide",
            duration: me ? 460 : 560,
            easing: me ? "cubic-bezier(0.3, 0.9, 0.3, 1.12)" : "cubic-bezier(0.3, 1.2, 0.5, 1)",
          },
        );
      } else {
        const now = face.getBoundingClientRect();
        if (Math.hypot(now.left - was.face.left, now.top - was.face.top) > 4)
          fly(id, was.face, face);
      }
    }
    before.current.clear();
  }, [key]);

  /* ---------- the crown changes heads ---------- */

  const leader = order[0].id;
  const worn = useRef(leader);
  useLayoutEffect(() => {
    if (worn.current === leader) return;
    worn.current = leader;
    if (calm()) return;
    const el = crown.current;
    for (const a of el?.getAnimations() ?? []) a.cancel();
    el?.animate(
      [
        { transform: "none", opacity: 1, easing: "ease-in" },
        { transform: "translateY(-70px) rotate(24deg)", opacity: 0, offset: 0.17 },
        { transform: "translateY(-230px) rotate(-20deg)", opacity: 0, offset: 0.4 },
        {
          transform: "translateY(-190px) rotate(-18deg)",
          opacity: 1,
          offset: 0.46,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        { transform: "translateY(5px) scale(1.14, 0.78)", offset: 0.66, easing: "ease-out" },
        { transform: "translateY(-20px) rotate(7deg)", offset: 0.77, easing: "ease-in" },
        { transform: "translateY(2px) scale(1.06, 0.92)", offset: 0.88, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: 1500 },
    );
  }, [leader]);

  /* ---------- points run up, and stop for a breath at every singer you pass ---------- */

  // Nobody blinks while the board is off screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      el.toggleAttribute("data-away", !e.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const run = useRef({ at: START, to: START, hold: 0, last: 0, frame: 0 });

  const tick = useCallback(
    (now: number) => {
      const r = run.current;
      const dt = Math.min(0.05, (now - r.last) / 1000);
      r.last = now;
      if (now > r.hold) {
        const next = Math.min(r.to, r.at + Math.max(70, (r.to - r.at) * 2.6) * dt);
        const passed = players
          .filter((p) => p.id !== YOU && p.points >= r.at && p.points < next)
          .sort((a, b) => a.points - b.points)[0];
        if (passed) {
          r.at = Math.min(r.to, passed.points + 1);
          r.hold = now + 430;
          measure();
          // Whoever you picked is behind you now: aim at the next one.
          setRival((id) => (id === passed.id ? null : id));
        } else r.at = next;
        setPoints(Math.round(r.at));
      }
      r.frame = r.at < r.to ? requestAnimationFrame(tick) : 0;
    },
    [measure],
  );

  useEffect(() => {
    const r = run.current;
    const all = flights.current;
    return () => {
      cancelAnimationFrame(r.frame);
      r.frame = 0;
      for (const f of [...all.values()]) f.stop();
    };
  }, []);

  const earn = (t: Task) => {
    if (done[t.id] >= t.times) return;
    setDone((d) => ({ ...d, [t.id]: d[t.id] + 1 }));
    const r = run.current;
    r.to += t.points;
    if (calm()) {
      r.at = r.to;
      setPoints(r.to);
    } else if (!r.frame) {
      r.last = performance.now();
      r.frame = requestAnimationFrame(tick);
    }
  };

  const again = () => {
    const r = run.current;
    cancelAnimationFrame(r.frame);
    Object.assign(r, { at: START, to: START, hold: 0, frame: 0 });
    measure();
    setDone(none);
    setRival(null);
    setPoints(START);
  };

  // On a phone the page follows you up the list.
  const moved = points !== START;
  useEffect(() => {
    if (!moved || !matchMedia("(max-width: 640px)").matches) return;
    root.current
      ?.querySelector(place < 3 ? "[data-stage]" : "[data-you]")
      ?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
  }, [place, moved]);

  /* ---------- who you are after ---------- */

  const target = order.find((p) => p.id === rival) ?? order[Math.max(0, place - 1)];
  const chasing = target.id !== YOU;
  const gap = target.points - points;
  const all = tasks.every((t) => done[t.id] >= t.times);
  const hint = enough(gap, done);

  const say =
    !chasing || (place === 0 && !rival)
      ? "You wear the crown."
      : gap >= 0
        ? `${gap + 1} points to pass ${first(target.name)}`
        : `${-gap} points ahead of ${first(target.name)}`;
  const tip = all
    ? "That was everything for this week. See you on Sunday."
    : place === 0
      ? "Maren still has until Sunday. Keep singing."
      : gap < 0
        ? "Pick somebody above you to see what it takes."
        : hint
          ? `One thing is enough: ${hint.name.charAt(0).toLowerCase()}${hint.name.slice(1)}.`
          : "It takes more than one thing from the list.";

  const seat = (p: Player, big?: boolean) => (
    <span className={s.avatar} data-face={p.id} data-big={big}>
      <Face id={p.id} />
    </span>
  );

  return (
    <div ref={root} className={s.game}>
      <section className={s.board} aria-labelledby="league">
        <header className={s.head}>
          <p className={s.brand}>Halfnote</p>
          <div>
            <h1 id="league">Choir league</h1>
            <p>Week 19, closes Sunday at 20:00</p>
          </div>
          <button
            type="button"
            className={s.again}
            onClick={again}
            aria-label="Start the week again"
          >
            <RotateCcw aria-hidden="true" />
          </button>
        </header>

        <div className={s.stage} data-stage>
          <div className={s.rays} aria-hidden="true" />
          <ol className={s.podium}>
            {order.slice(0, 3).map((p, i) => (
              <li
                key={ordinals[i]}
                data-place={i + 1}
                style={{ "--sink": `${sink(i, p.points, order[0].points)}px` } as CSSProperties}
              >
                <button
                  type="button"
                  className={s.winner}
                  aria-pressed={chasing && target.id === p.id}
                  disabled={p.id === YOU}
                  onClick={() => setRival(p.id)}
                >
                  {i === 0 && (
                    <span ref={crown} className={s.crown}>
                      <Crown />
                    </span>
                  )}
                  {seat(p, true)}
                  <span className={s.who} key={p.id}>
                    <b>{first(p.name)}</b>
                    <span className={s.score}>
                      <Note />
                      {p.points.toLocaleString("en-GB")}
                    </span>
                  </span>
                </button>
                <span className={s.lid} aria-hidden="true" />
                <span className={s.block} aria-hidden="true">
                  <span className={s.numeral}>{i + 1}</span>
                  <Laurel />
                </span>
              </li>
            ))}
          </ol>
        </div>

        <ol className={s.list} start={4}>
          {order.slice(3).map((p, i) => (
            <li key={p.id} data-row data-you={p.id === YOU || undefined}>
              <button
                type="button"
                className={s.row}
                aria-pressed={chasing && target.id === p.id}
                disabled={p.id === YOU}
                onClick={() => setRival(p.id)}
              >
                <span className={s.rank}>{i + 4}</span>
                {seat(p)}
                <span className={s.name}>
                  <b>{p.name}</b>
                  <span>{p.voice}</span>
                </span>
                <span className={s.score}>
                  <Note />
                  {p.points.toLocaleString("en-GB")}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <aside className={s.side} aria-labelledby="earn">
        <div className={s.chase}>
          <h2 id="earn">{say}</h2>
          <p>{tip}</p>
          <div className={s.track} aria-hidden="true">
            {players.map(
              (p) =>
                p.id !== YOU && (
                  <span
                    key={p.id}
                    className={s.dot}
                    style={{ "--at": along(p.points) } as CSSProperties}
                  />
                ),
            )}
            {chasing && (
              <span
                className={s.runner}
                key={target.id}
                style={{ "--at": along(target.points) } as CSSProperties}
              >
                <Face id={target.id} />
              </span>
            )}
            <span className={s.runner} data-me style={{ "--at": along(points) } as CSSProperties}>
              <Face id={YOU} />
            </span>
          </div>
        </div>
        <ul className={s.tasks}>
          {tasks.map((t) => {
            const Icon = icons[t.id];
            const n = done[t.id];
            const over = n >= t.times;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  className={s.task}
                  data-done={over || undefined}
                  aria-disabled={over}
                  onClick={() => earn(t)}
                >
                  <span className={s.icon}>
                    <Icon aria-hidden="true" />
                  </span>
                  <span className={s.what}>
                    <b>{t.name}</b>
                    <span>{t.times > 1 ? `${n} of ${t.times} this week` : t.note}</span>
                  </span>
                  <span className={s.plus} key={n}>
                    {over ? (
                      <>
                        <Check aria-hidden="true" />
                        <span className={s.srOnly}>Done</span>
                      </>
                    ) : (
                      `+${t.points}`
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <div ref={sky} className={s.sky} aria-hidden="true" />
      <p className={s.srOnly} aria-live="polite">
        You are {ordinals[place]} in the league
      </p>
    </div>
  );
}
