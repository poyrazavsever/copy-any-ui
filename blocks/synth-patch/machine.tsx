"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { Cord, type Point } from "./cord";
import { createEngine } from "./engine";
import { Knob } from "./knob";
import {
  isOut,
  type KnobId,
  type Link,
  live,
  MODULES,
  nameOf,
  PATCHES,
  type SocketId,
} from "./rack";
import s from "./synth-patch.module.css";
import { Valve } from "./valve";

/** A cable lies between an output and an input. While it is in the hand one of them is missing. */
type Cable = { id: number; from: SocketId | null; to: SocketId | null; falling?: boolean };
type Hold = { id: number; anchor: SocketId; hand: Point | null; start: Point; moved: boolean };

const KEYS = [
  ["C", "a"],
  ["C sharp", "w"],
  ["D", "s"],
  ["D sharp", "e"],
  ["E", "d"],
  ["F", "f"],
  ["F sharp", "t"],
  ["G", "g"],
  ["G sharp", "y"],
  ["A", "h"],
  ["A sharp", "u"],
  ["B", "j"],
  ["High C", "k"],
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const whole = (c: Cable) => !c.falling && c.from && c.to;
const linksOf = (list: Cable[]) =>
  list.filter(whole).map((c) => ({ from: c.from, to: c.to }) as Link);

export function Machine() {
  const [pick, setPick] = useState<number | null>(0);
  const [values, setValues] = useState(PATCHES[0].values);
  const [cables, setCables] = useState<Cable[]>(PATCHES[0].links.map((l, id) => ({ id, ...l })));
  const [links, setLinks] = useState(PATCHES[0].links);
  const [hold, setHold] = useState<{ anchor: SocketId } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [woken, setWoken] = useState(false);
  const [lit, setLit] = useState<number[]>([]);
  const [word, setWord] = useState("Pull a cable to another socket and listen to what changes.");
  const [engine] = useState(createEngine);
  const face = useRef<HTMLDivElement>(null);
  const spots = useRef(new Map<SocketId, HTMLButtonElement>());
  const drawn = useRef(new Map<number, SVGGElement>());
  const down = useRef<number[]>([]);
  const now = useRef({ cables, values, pick });
  now.current.values = values;
  now.current.pick = pick;
  const act = useRef({
    grab: (_: SocketId, __: ReactPointerEvent) => {},
    move: (_: ReactPointerEvent) => {},
    drop: (_: ReactPointerEvent) => {},
    press: (_: SocketId) => {},
    cancel: () => {},
    patch: (_: number) => {},
  });

  // ---------- cables ----------
  useEffect(() => {
    const box = face.current;
    if (!box) return;
    const cords = new Map<number, Cord>();
    const at = new Map<SocketId, Point>();
    let list = now.current.cables;
    let held: Hold | null = null;
    let next = 100;
    let k = 1;
    let frame = 0;
    let then = 0;
    let left = 0;
    let quiet = 0;

    const spot = (id: SocketId) => at.get(id) ?? { x: 0, y: 0 };
    const aim = () => {
      for (const c of list) {
        const cord = cords.get(c.id);
        if (!cord) continue;
        for (const [i, id] of [c.from, c.to].entries()) {
          const end = cord.ends[i];
          end.stiff = 190;
          if (c.falling) end.goal = null;
          else if (id) end.goal = spot(id);
          else if (held) {
            const a = spot(held.anchor);
            end.goal = held.hand ?? { x: a.x + 46 * k, y: a.y + 96 * k };
            if (held.hand) end.stiff = 1500;
          }
        }
      }
    };
    const show = () => {
      for (const [id, cord] of cords) {
        const g = drawn.current.get(id);
        if (!g) continue;
        const d = cord.path();
        for (const p of g.querySelectorAll("path")) p.setAttribute("d", d);
        const last = cord.now[cord.now.length - 1];
        for (const [i, plug] of [...g.querySelectorAll("circle")].entries()) {
          const p = i % 2 ? last : cord.now[0];
          plug.setAttribute("cx", p.x.toFixed(1));
          plug.setAttribute("cy", p.y.toFixed(1));
        }
      }
    };
    const run = (t: number) => {
      left = Math.min(0.05, left + (then ? (t - then) / 1000 : 0));
      then = t;
      let most = 0;
      while (left >= 1 / 120) {
        for (const cord of cords.values()) most = Math.max(most, cord.tick(k));
        left -= 1 / 120;
      }
      show();
      const low = box.clientHeight + 40;
      const gone = list.filter((c) => c.falling && cords.get(c.id)?.now.every((p) => p.y > low));
      if (gone.length) {
        for (const c of gone) cords.delete(c.id);
        keep(list.filter((c) => !gone.includes(c)));
      }
      quiet = most > 0.03 || list.some((c) => c.falling) ? 0 : quiet + 1;
      frame = quiet > 20 ? 0 : requestAnimationFrame(run);
    };
    const wake = () => {
      quiet = 0;
      aim();
      if (calm()) {
        for (const c of list) if (c.falling) cords.delete(c.id);
        if (list.some((c) => c.falling)) keep(list.filter((c) => !c.falling));
        for (const cord of cords.values()) cord.settle(k);
        requestAnimationFrame(show);
        return;
      }
      if (frame) return;
      then = 0;
      left = 0;
      frame = requestAnimationFrame(run);
    };
    const keep = (to: Cable[]) => {
      list = to;
      now.current.cables = to;
      setCables(to);
    };
    const wire = (to: Cable[]) => {
      keep(to);
      const l = linksOf(to);
      setLinks(l);
      engine.patch(l);
    };
    const cord = (id: number, from: Point) => {
      const c = new Cord(from, { x: from.x + 1, y: from.y + 1 });
      cords.set(id, c);
    };

    const place = () => {
      const r = box.getBoundingClientRect();
      for (const [id, el] of spots.current) {
        const q = el.getBoundingClientRect();
        at.set(id, { x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2 });
      }
      k = Math.min(1.15, Math.max(0.62, r.width / 1350));
      box.style.setProperty("--k", k.toFixed(3));
      for (const c of list) if (!cords.has(c.id) && c.from) cord(c.id, spot(c.from));
      aim();
      for (const c of cords.values()) c.settle(k);
      show();
      box.dataset.ready = "";
    };

    /** Takes a cable in the hand: the one in this socket, or a new one. */
    const lift = (id: SocketId, hand: Point | null, start: Point) => {
      const had = list.find((c) => !c.falling && (c.from === id || c.to === id));
      if (had) {
        const anchor = (had.from === id ? had.to : had.from) as SocketId;
        held = { id: had.id, anchor, hand, start, moved: false };
        wire(
          list.map((c) => (c !== had ? c : isOut(id) ? { ...c, from: null } : { ...c, to: null })),
        );
      } else {
        const fresh = next++;
        cord(fresh, spot(id));
        held = { id: fresh, anchor: id, hand, start, moved: false };
        keep([...list, { id: fresh, from: isOut(id) ? id : null, to: isOut(id) ? null : id }]);
      }
      setHold({ anchor: held.anchor });
      wake();
    };
    const fits = (id: SocketId) => held && isOut(id) !== isOut(held.anchor);
    const letGo = (id: SocketId | null) => {
      if (!held) return;
      const h = held;
      held = null;
      setHold(null);
      setPick((p) => p);
      if (id) {
        const link: Link = isOut(id) ? { from: id, to: h.anchor } : { from: h.anchor, to: id };
        wire(
          list.map((c) =>
            c.id === h.id
              ? { ...c, ...link }
              : !c.falling && (c.from === id || c.to === id)
                ? { ...c, falling: true }
                : c,
          ),
        );
        const heard = live(linksOf(list)).size;
        setWord(
          heard
            ? `${nameOf(link.from)} now feeds ${nameOf(link.to)}.`
            : "No voice reaches the speaker. Give it a cable.",
        );
      } else {
        wire(list.map((c) => (c.id === h.id ? { ...c, falling: true } : c)));
        setWord(
          live(linksOf(list)).size
            ? `The cable at ${nameOf(h.anchor)} is out.`
            : "No voice reaches the speaker. Give it a cable.",
        );
      }
      const p = PATCHES[now.current.pick ?? 0].links;
      const same = linksOf(list);
      if (
        same.length !== p.length ||
        same.some((l) => !p.find((q) => q.from === l.from && q.to === l.to))
      )
        setPick(null);
      wake();
    };
    const point = (e: ReactPointerEvent): Point => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const near = (p: Point) => {
      let best: SocketId | null = null;
      let far = 54;
      for (const [id, q] of at) {
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < far && fits(id)) {
          far = d;
          best = id;
        }
      }
      return best;
    };
    let fresh = false;
    act.current = {
      grab: (id, e) => {
        if (e.button) return;
        const p = point(e);
        if (held) {
          // Second tap: this socket, or put it down.
          if (fits(id)) letGo(id);
          else letGo(null);
          return;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        fresh = true;
        lift(id, p, p);
      },
      move: (e) => {
        if (!held || !fresh) return;
        const p = point(e);
        if (Math.hypot(p.x - held.start.x, p.y - held.start.y) > 7) held.moved = true;
        const to = held.moved ? near(p) : null;
        const q = to ? spot(to) : null;
        // The plug leans towards a socket that fits.
        held.hand = q ? { x: p.x + (q.x - p.x) * 0.55, y: p.y + (q.y - p.y) * 0.55 } : p;
        box.dataset.near = to ?? "";
        for (const [i, el] of spots.current) el.toggleAttribute("data-near", i === to);
        wake();
      },
      drop: (e) => {
        if (!held || !fresh) return;
        fresh = false;
        for (const el of spots.current.values()) el.removeAttribute("data-near");
        if (held.moved) letGo(near(point(e)));
        else {
          held.hand = null;
          setWord(`Cable in hand from ${nameOf(held.anchor)}. Now pick a lit socket.`);
          wake();
        }
      },
      press: (id) => {
        if (!held) {
          lift(id, null, spot(id));
          if (held)
            setWord(`Cable in hand from ${nameOf((held as Hold).anchor)}. Now pick a lit socket.`);
        } else letGo(fits(id) ? id : null);
      },
      cancel: () => {
        fresh = false;
        letGo(null);
      },
      patch: (n) => {
        held = null;
        setHold(null);
        const want = PATCHES[n].links;
        const old = list.filter((c) => !c.falling);
        const to: Cable[] = want.map((l, i) => {
          if (old[i]) return { id: old[i].id, ...l };
          const id = next++;
          cord(id, spot(l.from));
          return { id, ...l };
        });
        for (const c of [...old.slice(want.length), ...list.filter((x) => x.falling)])
          to.push({ ...c, falling: true });
        wire(to);
        wake();
      },
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(box);
    document.fonts?.ready.then(place);
    const away = (e: KeyboardEvent) => {
      if (e.key === "Escape" && held) act.current.cancel();
    };
    addEventListener("keydown", away);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("keydown", away);
    };
  }, [engine]);

  // ---------- sound ----------
  const wakeUp = () => {
    setWoken(true);
    return engine.start(now.current.values, linksOf(now.current.cables));
  };
  // Left alone, the audio clock goes to sleep once the echo has died away.
  const active = playing || lit.length > 0;
  useEffect(() => {
    if (!woken || active) return;
    const id = setTimeout(() => engine.sleep(true), 9000);
    return () => clearTimeout(id);
  }, [woken, active, engine]);

  const strike = useRef((_: number) => {});
  const release = useRef((_: number) => {});
  strike.current = (n) => {
    if (down.current.includes(n)) return;
    down.current = [...down.current, n];
    setLit(down.current);
    setPlaying(false);
    wakeUp().then(() => {
      if (down.current.at(-1) === n) engine.note(n);
    });
  };
  release.current = (n) => {
    if (!down.current.includes(n)) return;
    down.current = down.current.filter((x) => x !== n);
    setLit(down.current);
    const last = down.current.at(-1);
    if (last === undefined) engine.hush();
    else engine.note(last);
  };

  useEffect(() => {
    const letter = (e: KeyboardEvent) => KEYS.findIndex(([, l]) => l === e.key.toLowerCase());
    const press = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = letter(e);
      if (n >= 0) strike.current(n);
    };
    const lift = (e: KeyboardEvent) => {
      const n = letter(e);
      if (n >= 0) release.current(n);
    };
    const all = () => {
      for (const n of down.current) release.current(n);
    };
    const hide = () => {
      if (document.hidden) all();
      if (document.hidden) {
        setPlaying(false);
        engine.sleep(true);
      }
    };
    addEventListener("keydown", press);
    addEventListener("keyup", lift);
    addEventListener("blur", all);
    document.addEventListener("visibilitychange", hide);
    return () => {
      removeEventListener("keydown", press);
      removeEventListener("keyup", lift);
      removeEventListener("blur", all);
      document.removeEventListener("visibilitychange", hide);
      engine.stop();
    };
  }, [engine]);

  // The loop: steps are written a little ahead of time on the audio clock.
  useEffect(() => {
    if (!playing) return;
    let step = 0;
    let at = engine.now() + 0.06;
    const later = new Set<ReturnType<typeof setTimeout>>();
    const wait = (sec: number, f: () => void) => {
      const id = setTimeout(() => {
        later.delete(id);
        f();
      }, sec * 1000);
      later.add(id);
    };
    const beat = setInterval(() => {
      const { loop, bpm } = PATCHES[now.current.pick ?? played.current];
      const long = 30 / bpm;
      while (at < engine.now() + 0.12) {
        const n = loop[step % loop.length];
        if (n !== null) {
          engine.note(n, at, at + long * 0.8);
          wait(at - engine.now(), () => setLit([n]));
          wait(at - engine.now() + long * 0.8, () => setLit([]));
        }
        at += long;
        step++;
      }
    }, 30);
    return () => {
      clearInterval(beat);
      for (const id of later) clearTimeout(id);
      engine.hush();
      setLit(down.current);
    };
  }, [playing, engine]);
  const played = useRef(0);

  const turn = (id: KnobId, v: number) => {
    setValues((old) => ({ ...old, [id]: v }));
    engine.turn(id, v);
  };
  const choose = (n: number) => {
    played.current = n;
    setPick(n);
    const { values: v } = PATCHES[n];
    setValues(v);
    for (const id of Object.keys(v) as KnobId[]) engine.turn(id, v[id]);
    act.current.patch(n);
    setWord(
      [
        "Two voices through one filter. The wobble opens and closes it.",
        "One soft voice, shaken a little, with an echo behind it.",
        "Two bare saws, one drifting against the other. No filter at all.",
      ][n],
    );
  };

  const heard = live(links);
  const socket = ([id, label]: [SocketId, string]) => {
    const used = cables.find((c) => !c.falling && (c.from === id || c.to === id));
    const other = used && (used.from === id ? used.to : used.from);
    return (
      <div key={id} className={s.socket}>
        <span aria-hidden="true">{label}</span>
        <button
          type="button"
          ref={(el) => {
            if (el) spots.current.set(id, el);
            return () => {
              spots.current.delete(id);
            };
          }}
          aria-label={`${nameOf(id)}, ${other ? `cable to ${nameOf(other)}` : used ? "cable in hand" : "empty"}`}
          data-live={heard.has(id) || undefined}
          data-fit={(hold && isOut(hold.anchor) !== isOut(id)) || undefined}
          onPointerDown={(e) => act.current.grab(id, e)}
          onPointerMove={(e) => act.current.move(e)}
          onPointerUp={(e) => act.current.drop(e)}
          onPointerCancel={() => act.current.cancel()}
          onClick={(e) => {
            if (e.detail === 0) act.current.press(id);
          }}
        >
          <i />
        </button>
      </div>
    );
  };

  return (
    <div className={s.case}>
      <div ref={face} className={s.face}>
        <header className={s.top}>
          <div className={s.badge}>
            <h1>Wrenfield Six</h1>
            <p aria-live="polite">{word}</p>
          </div>
          <fieldset className={s.patches}>
            <legend>Patches</legend>
            {PATCHES.map((p, n) => (
              <button
                key={p.name}
                type="button"
                aria-pressed={pick === n}
                onClick={() => choose(n)}
              >
                <i aria-hidden="true" />
                {p.name}
              </button>
            ))}
          </fieldset>
          <Valve engine={engine} links={links} values={values} on={playing || lit.length > 0} />
        </header>

        <div className={s.rack}>
          {MODULES.map((m) => (
            <section
              key={m.id}
              className={s.module}
              data-module={m.id}
              aria-labelledby={`m-${m.id}`}
            >
              <h2 id={`m-${m.id}`}>{m.name}</h2>
              <div className={s.knobs}>
                {m.knobs.map((k) => (
                  <Knob
                    key={k.id}
                    label={k.label}
                    owner={m.name}
                    min={k.min ?? 0}
                    max={k.max}
                    value={values[k.id]}
                    text={k.text(values[k.id])}
                    big={k.id === "volume"}
                    onTurn={(v) => turn(k.id, v)}
                  />
                ))}
              </div>
              <div className={s.ins}>{m.ins.map(socket)}</div>
              <div className={s.outs}>{m.outs.map(socket)}</div>
            </section>
          ))}
        </div>

        <div className={s.bottom}>
          <fieldset className={s.keys}>
            <legend>Keys</legend>
            {KEYS.map(([name, letter], n) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-keyshortcuts={letter}
                data-black={name.includes("sharp") || undefined}
                data-lit={lit.includes(n) || undefined}
                onPointerDown={(e) => {
                  if (e.button) return;
                  e.currentTarget.releasePointerCapture(e.pointerId);
                  strike.current(n);
                }}
                onPointerEnter={(e) => {
                  if (e.buttons === 1 && down.current.length) strike.current(n);
                }}
                onPointerUp={() => release.current(n)}
                onPointerLeave={() => release.current(n)}
                onPointerCancel={() => release.current(n)}
                onKeyDown={(e) => {
                  if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
                  e.preventDefault();
                  strike.current(n);
                }}
                onKeyUp={(e) => {
                  if (e.key === "Enter" || e.key === " ") release.current(n);
                }}
                onBlur={() => release.current(n)}
              >
                <span aria-hidden="true">{letter.toUpperCase()}</span>
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className={s.play}
            data-on={playing || undefined}
            onClick={() => {
              if (playing) setPlaying(false);
              else wakeUp().then(() => setPlaying(true));
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {playing ? <path d="M6 6H18V18H6Z" /> : <path d="M8 4.5L19.5 12L8 19.5Z" />}
            </svg>
            {playing ? "Stop" : "Play a loop"}
          </button>
        </div>

        <svg className={s.cables} aria-hidden="true">
          {cables.map((c) => (
            <g
              key={c.id}
              ref={(el) => {
                if (el) drawn.current.set(c.id, el);
                return () => {
                  drawn.current.delete(c.id);
                };
              }}
            >
              <path className={s.shade} />
              <path className={s.shadeIn} />
              <path className={s.rubber} />
              <path className={s.body} />
              <path className={s.sheen} />
              <circle className={s.plug} />
              <circle className={s.plug} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
