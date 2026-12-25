"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import {
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./daily-paper.module.css";
import { foldAround } from "./fold";
import { BackPage, FrontPage, LeftPage, RightPage } from "./pages";
import { type Story, type StoryId, stories } from "./stories";
import { cut, edge, type Sheet } from "./turn";

const names = ["Front page", "Pages 2 and 3", "Back page"];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Turn = {
  low: number;
  t: number;
  v: number;
  to: number;
  held: boolean;
  want: number;
  sheet: Sheet;
};

export function Paper() {
  const book = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const sheetEl = useRef<HTMLElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const flaps = useRef<(HTMLDivElement | null)[]>([null, null]);
  // On narrow windows one page lies open at a time, so there are four views instead of three.
  const [single, setSingle] = useState(false);
  const [view, setView] = useState(0);
  const [story, setStory] = useState<Story | null>(null);
  const [date, setDate] = useState("Morning edition");

  const live = useRef({ view: 0, single: false, story: false, busy: false });
  const turn = useRef<Turn | null>(null);
  const sheets = useRef(new Map<number, Sheet>());
  const cutting = useRef(0);
  const pause = useRef(0);
  const frame = useRef(0);
  const last = useRef(0);
  /** How far the two lower corners are lifted, and how far they would like to be. */
  const lift = useRef([
    { now: 0, to: 0 },
    { now: 0, to: 0 },
  ]);
  const grab = useRef({
    id: -1,
    x: 0,
    y: 0,
    way: 0,
    from: 0,
    moved: false,
    time: 0,
    speed: 0,
    px: 0,
  });
  const origin = useRef<HTMLElement | null>(null);

  const pages = useCallback(
    () => [...(book.current?.querySelectorAll<HTMLElement>(":scope > [data-page]") ?? [])],
    [],
  );
  const count = useCallback(() => (live.current.single ? 4 : 3), []);
  const right = useCallback((v: number) => (live.current.single ? v : v * 2), []);
  const left = useCallback((v: number) => (live.current.single ? -1 : v * 2 - 1), []);

  /** Slides the book so that a single page lies in the middle and a spread is centred on its spine. */
  const centre = useCallback((v: number) => {
    const b = book.current;
    if (b) b.style.transform = live.current.single ? "" : `translate3d(${(v - 1) * 25}%,0,0)`;
  }, []);

  /** Decides which pages lie on top, which wait underneath and which are not there. */
  const dress = useCallback(() => {
    const v = live.current.view;
    const t = turn.current;
    const top = t ? [left(t.low), right(t.low + 1)] : [left(v), right(v)];
    const under = t ? [] : [right(v + 1), left(v - 1)];
    pages().forEach((p, i) => {
      p.dataset.lies = top.includes(i) ? "top" : under.includes(i) ? "under" : "away";
      p.inert = t !== null || !top.includes(i);
    });
    book.current?.toggleAttribute("data-turning", t !== null);
    if (!t) centre(v);
  }, [centre, left, pages, right]);

  const corners = useCallback(() => {
    const v = live.current.view;
    const all = pages();
    const spots = [
      { page: all[right(v)], can: v < count() - 1 },
      { page: all[live.current.single ? v : left(v)], can: v > 0 },
    ];
    for (const p of all) p.style.clipPath = "";
    const cuts = lift.current.map((l, i) => (spots[i].can && !turn.current ? l.now : 0));
    spots.forEach(({ page }, i) => {
      const flap = flaps.current[i];
      const c = cuts[i];
      if (flap) {
        flap.style.visibility = c > 1 && page ? "visible" : "hidden";
        flap.style.width = `${c}px`;
        flap.style.height = `${c}px`;
        flap.style.bottom = `${(book.current?.offsetHeight ?? 0) - (page?.offsetHeight ?? 0)}px`;
      }
      if (!page || c <= 1) return;
      const other = live.current.single ? cuts[1 - i] : 0;
      const [r, l] = i ? [other, c] : [c, other];
      page.style.clipPath = `polygon(0 0,100% 0,100% calc(100% - ${r}px),calc(100% - ${r}px) 100%,${l}px 100%,0 calc(100% - ${l}px))`;
    });
  }, [count, left, pages, right]);

  const tick = useCallback(
    (now: number) => {
      const dt = Math.min(0.032, (now - last.current) / 1000);
      last.current = now;
      let busy = false;
      const t = turn.current;
      if (t) {
        busy = true;
        if (t.held) {
          const n = t.t + (t.want - t.t) * (1 - Math.exp(-dt * 22));
          t.v = (n - t.t) / Math.max(dt, 0.001);
          t.t = n;
        } else {
          t.v += ((t.to - t.t) * 42 - t.v * 12.2) * dt;
          t.t += t.v * dt;
        }
        const x = Math.min(1, Math.max(0, t.t));
        t.sheet.pose(x);
        const eased = x * x * (3 - 2 * x);
        centre(t.low + eased);
        if (!t.held && Math.abs(t.to - t.t) < 0.004 && Math.abs(t.v) < 0.05) {
          turn.current = null;
          t.sheet.host.dataset.waiting = "";
          t.sheet.pose(0.5);
          live.current.view = t.low + t.to;
          setView(live.current.view);
          dress();
          corners();
        }
      } else {
        for (const l of lift.current) {
          l.now += (l.to - l.now) * (1 - Math.exp(-dt * 11));
          if (Math.abs(l.to - l.now) < 0.2) l.now = l.to;
          else busy = true;
        }
        corners();
      }
      frame.current = busy ? requestAnimationFrame(tick) : 0;
    },
    [centre, corners, dress],
  );

  const run = useCallback(() => {
    if (frame.current) return;
    last.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  }, [tick]);

  /** The sheet between two views. It is cut once, waits almost invisibly in its place and is used again. */
  const sheetFor = useCallback(
    (low: number) => {
      const known = sheets.current.get(low);
      if (known) return known;
      const all = pages();
      const front = all[right(low)];
      if (!front || !book.current) return null;
      const back = live.current.single ? null : all[left(low + 1)];
      const sheet = cut(front, back, {
        sheet: s.sheet,
        strip: s.strip,
        face: s.face,
        back: s.back,
        ramp: s.ramp,
        cast: s.cast,
      });
      sheet.host.dataset.waiting = "";
      sheet.pose(0.5);
      sheets.current.set(low, sheet);
      book.current.append(sheet.host);
      return sheet;
    },
    [left, pages, right],
  );

  /** Cuts the sheets before anybody needs them, one strip a frame, so that the first turn does not wait for paint. */
  const prepare = useCallback(() => {
    cancelAnimationFrame(cutting.current);
    clearTimeout(pause.current);
    for (const [, sheet] of sheets.current) sheet.host.remove();
    sheets.current.clear();
    if (still()) return;
    const todo: (() => void)[] = [];
    let low = 0;
    todo.push(() => {
      if (book.current) book.current.dataset.ready = book.current.dataset.rehearsing = "";
    });
    const next = () => {
      if (turn.current || live.current.story) {
        pause.current = window.setTimeout(next, 400);
        return;
      }
      const job = todo.shift();
      if (job) job();
      else if (low < count() - 1) {
        const fresh = !sheets.current.has(low);
        const sheet = sheetFor(low++);
        if (sheet && fresh) {
          for (const strip of sheet.strips) {
            strip.hidden = true;
            todo.push(() => {
              strip.hidden = false;
            });
          }
          // Then one unseen rehearsal of the whole turn, which has the browser build all it needs for it.
          // The book takes part with half a pixel.
          for (let i = 0; i <= 24; i++)
            todo.push(() => {
              sheet.pose(i / 24);
              centre(live.current.view + (i === 12 ? 0.0015 : 0));
            });
          todo.push(() => {
            sheet.pose(0.5);
          });
        }
      } else {
        delete book.current?.dataset.rehearsing;
        return;
      }
      cutting.current = requestAnimationFrame(next);
    };
    pause.current = window.setTimeout(next, 500);
  }, [centre, count, sheetFor]);

  /** Lifts the sheet between two views off the pile and hands it to the simulation. */
  const begin = useCallback(
    (low: number, t: number, held: boolean) => {
      const sheet = sheetFor(low);
      if (!sheet) return null;
      for (const strip of sheet.strips) strip.hidden = false;
      turn.current = { low, t, v: 0, to: t, held, want: t, sheet };
      for (const l of lift.current) l.now = 0;
      corners();
      sheet.pose(t);
      delete sheet.host.dataset.waiting;
      dress();
      return turn.current;
    },
    [corners, dress, sheetFor],
  );

  const go = useCallback(
    (way: 1 | -1) => {
      const l = live.current;
      if (l.story || l.busy) return;
      const t = turn.current;
      if (t) {
        // Changed your mind half-way: the same sheet simply falls back.
        t.held = false;
        t.to = way === 1 ? 1 : 0;
        setView(t.low + t.to);
        run();
        return;
      }
      const next = l.view + way;
      if (next < 0 || next >= count()) return;
      setView(next);
      if (still()) {
        l.view = next;
        dress();
        corners();
        return;
      }
      const b = begin(Math.min(l.view, next), way === 1 ? 0 : 1, false);
      if (b) b.to = way === 1 ? 1 : 0;
      run();
    },
    [begin, corners, count, dress, run],
  );

  useEffect(() => {
    setDate(
      new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    );
    const narrow = matchMedia("(max-width: 1199px)");
    const adapt = () => {
      const l = live.current;
      turn.current = null;
      if (narrow.matches !== l.single)
        l.view = narrow.matches ? [0, 1, 3][l.view] : [0, 1, 1, 2][l.view];
      l.single = narrow.matches;
      setSingle(l.single);
      setView(l.view);
      const rest = still() ? 0 : 30;
      lift.current[0].to = rest;
      dress();
      run();
    };
    adapt();
    narrow.addEventListener("change", adapt);
    // A page of another size, or a new date on it, needs newly cut sheets.
    const ro = new ResizeObserver(() => {
      if (turn.current) {
        live.current.view = turn.current.low + turn.current.to;
        turn.current = null;
        setView(live.current.view);
        dress();
      }
      corners();
      prepare();
    });
    if (book.current) ro.observe(book.current);
    return () => {
      narrow.removeEventListener("change", adapt);
      ro.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      cancelAnimationFrame(cutting.current);
      clearTimeout(pause.current);
      for (const [, sheet] of sheets.current) sheet.host.remove();
      sheets.current.clear();
      turn.current = null;
    };
  }, [corners, dress, prepare, run]);

  // The corner notices a hand coming near.
  useEffect(() => {
    const near = (e: globalThis.PointerEvent) => {
      if (
        e.pointerType !== "mouse" ||
        still() ||
        turn.current ||
        live.current.story ||
        !book.current
      )
        return;
      const b = book.current.getBoundingClientRect();
      const reach = (x: number) => {
        const d = Math.hypot(e.clientX - x, e.clientY - b.bottom);
        return Math.max(0, 1 - d / 280);
      };
      const l = lift.current;
      const to = [30 + 78 * reach(b.right), 92 * reach(b.left)];
      if (Math.abs(to[0] - l[0].to) + Math.abs(to[1] - l[1].to) < 0.5) return;
      l[0].to = to[0];
      l[1].to = to[1];
      run();
    };
    window.addEventListener("pointermove", near, { passive: true, capture: true });
    return () => window.removeEventListener("pointermove", near, { capture: true });
  }, [run]);

  /** The turn at which the free edge of the sheet has travelled to x (in page widths from the spine). */
  function solve(x: number) {
    let a = 0;
    let b = 1;
    for (let i = 0; i < 18; i++) {
      const m = (a + b) / 2;
      const slide = live.current.single ? 0 : m * m * (3 - 2 * m) * 0.5;
      if (edge(m) + slide > x) a = m;
      else b = m;
    }
    return a;
  }

  function down(e: PointerEvent<HTMLElement>, way: number) {
    if (e.button || live.current.story || turn.current) return;
    grab.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      way,
      from: 0,
      moved: false,
      time: e.timeStamp,
      speed: 0,
      px: e.clientX,
    };
  }

  function move(e: PointerEvent<HTMLElement>) {
    const g = grab.current;
    if (g.id !== e.pointerId || still()) return;
    const dx = e.clientX - g.x;
    if (!g.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      const way = g.way || (dx < 0 ? 1 : -1);
      const next = live.current.view + way;
      if (next < 0 || next >= count()) {
        g.id = -1;
        return;
      }
      g.way = way;
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      begin(Math.min(live.current.view, next), way === 1 ? 0 : 1, true);
      g.from = way === 1 ? 1 : live.current.single ? -1 : -0.5;
    }
    const t = turn.current;
    if (!t) return;
    const w = pages()[right(t.low)].offsetWidth;
    g.speed = g.speed * 0.6 + ((e.clientX - g.px) / Math.max(1, e.timeStamp - g.time)) * 0.4;
    g.px = e.clientX;
    g.time = e.timeStamp;
    // On a phone the finger has less room than the paper, so the paper runs ahead of it.
    t.want = solve(g.from + (dx / w) * (live.current.single ? 1.7 : 1));
    run();
  }

  function up(e: PointerEvent<HTMLElement>) {
    const g = grab.current;
    if (g.id !== e.pointerId) return;
    g.id = -1;
    const t = turn.current;
    if (!g.moved || !t) return;
    t.held = false;
    // A third of the way is meant; a flick decides sooner.
    const far = g.way === 1 ? t.t > 0.33 : t.t > 0.67;
    t.to = g.speed < -0.35 ? 1 : g.speed > 0.35 ? 0 : far ? 1 : 0;
    run();
  }

  const open = useCallback((id: StoryId, el: HTMLElement) => {
    const l = live.current;
    if (l.busy || l.story || turn.current) return;
    l.busy = true;
    l.story = true;
    origin.current = el;
    setStory(stories[id]);
  }, []);

  // The reading sheet is in the document now: fold the paper around the story and lay it on top.
  useEffect(() => {
    const el = origin.current;
    const paper = sheetEl.current;
    const room = reader.current;
    const b = book.current;
    if (!story || !el || !paper || !room || !b) return;
    b.inert = true;
    closer.current?.focus({ preventScroll: true });
    if (still()) {
      b.style.visibility = "hidden";
      live.current.busy = false;
      return;
    }
    const f = foldAround(
      pages().filter((p) => p.dataset.lies === "top"),
      el,
      paper.getBoundingClientRect(),
      { fold: s.fold, group: s.group, piece: s.piece, shade: s.shade },
    );
    room.before(f.host);
    b.style.visibility = "hidden";
    const rest = Math.max(0, paper.offsetHeight - f.height);
    const show = [
      paper.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 190,
        delay: 560,
        fill: "both",
        easing: "ease-out",
      }),
      paper.animate([{ clipPath: `inset(0 0 ${rest}px 0)` }, { clipPath: "inset(0 0 0 0)" }], {
        duration: 460,
        delay: 620,
        fill: "both",
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      }),
    ];
    let alive = true;
    Promise.all([...f.animations, ...show].map((a) => a.finished))
      .then(() => {
        if (!alive) return;
        f.host.remove();
        for (const a of show) a.cancel();
        live.current.busy = false;
      })
      .catch(() => {});
    return () => {
      alive = false;
      f.host.remove();
    };
  }, [story, pages]);

  const close = useCallback(() => {
    const l = live.current;
    const el = origin.current;
    const paper = sheetEl.current;
    const room = reader.current;
    const b = book.current;
    if (!l.story || l.busy || !el || !paper || !room || !b) return;
    const done = () => {
      b.style.visibility = "";
      b.inert = false;
      l.story = false;
      l.busy = false;
      setStory(null);
      el.querySelector("button")?.focus({ preventScroll: true });
    };
    if (still()) return done();
    l.busy = true;
    room.scrollTop = 0;
    const f = foldAround(
      pages().filter((p) => p.dataset.lies === "top"),
      el,
      paper.getBoundingClientRect(),
      { fold: s.fold, group: s.group, piece: s.piece, shade: s.shade },
    );
    for (const a of f.animations) {
      a.pause();
      a.currentTime = 780;
    }
    room.before(f.host);
    const rest = Math.max(0, paper.offsetHeight - f.height);
    paper.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: `inset(0 0 ${rest}px 0)` }], {
      duration: 240,
      fill: "forwards",
      easing: "ease-in-out",
    });
    paper
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 160, fill: "forwards" })
      .finished.then(() => {
        for (const a of f.animations) {
          a.playbackRate = -1;
          a.play();
          a.currentTime = 780;
        }
        return Promise.all(f.animations.map((a) => a.finished));
      })
      .then(() => {
        done();
        f.host.remove();
      })
      .catch(done);
  }, [pages]);

  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close, go]);

  /** Anywhere on a story opens it, unless the reader was selecting text. */
  function pick(e: MouseEvent<HTMLElement>) {
    if (grab.current.moved) {
      grab.current.moved = false;
      return;
    }
    const el = (e.target as Element).closest<HTMLElement>("[data-story]");
    if (!el || getSelection()?.toString()) return;
    open(el.dataset.story as StoryId, el);
  }

  const total = single ? 4 : 3;
  const label = single ? `Page ${view + 1} of 4` : names[view];

  return (
    <>
      <div className={s.desk} data-reading={story ? "" : undefined}>
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: every story has a real button in its headline */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: the click only widens those buttons */}
        <div
          ref={book}
          className={s.book}
          onClick={pick}
          onPointerDown={(e) => e.pointerType !== "mouse" && down(e, 0)}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <FrontPage date={date} />
          <LeftPage />
          <RightPage />
          <BackPage />
          {[1, -1].map((way, i) => {
            const can = way === 1 ? view < total - 1 : view > 0;
            return (
              <div key={way} className={s.corner} data-way={way} data-can={can || undefined}>
                <div
                  ref={(el) => {
                    flaps.current[i] = el;
                  }}
                  className={s.flap}
                  aria-hidden="true"
                >
                  <div className={s.curl} />
                </div>
                {can && (
                  <button
                    type="button"
                    className={s.pull}
                    aria-label={
                      way === 1 ? "Turn the page by its corner" : "Turn back by the corner"
                    }
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      down(e, way);
                    }}
                    onPointerMove={(e) => {
                      e.stopPropagation();
                      move(e);
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      up(e);
                    }}
                    onPointerCancel={up}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (grab.current.moved) grab.current.moved = false;
                      else go(way as 1 | -1);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <nav className={s.nav} aria-label="Pages">
          <button
            type="button"
            aria-label="Previous page"
            disabled={view === 0}
            onClick={() => go(-1)}
          >
            <ArrowLeft size={20} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <p role="status">{label}</p>
          <button
            type="button"
            aria-label="Next page"
            disabled={view === total - 1}
            onClick={() => go(1)}
          >
            <ArrowRight size={20} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </nav>
      </div>

      {story && (
        <div
          ref={reader}
          className={s.reader}
          role="dialog"
          aria-modal="true"
          aria-labelledby="paper-story"
        >
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the button close it too */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: a click on the desk puts the paper down */}
          <div className={s.around} onClick={(e) => e.target === e.currentTarget && close()}>
            <article ref={sheetEl} className={s.read}>
              <button
                ref={closer}
                type="button"
                className={s.close}
                onClick={close}
                aria-label="Unfold the paper again"
              >
                <X size={22} strokeWidth={1.6} aria-hidden="true" />
              </button>
              <h2 id="paper-story">{story.head}</h2>
              <p className={s.by}>{story.by}</p>
              {story.picture && (
                <img
                  src={story.picture.src}
                  alt={story.picture.alt}
                  width={1200}
                  height={800}
                  className={s.plate}
                />
              )}
              <div className={s.columns}>
                {story.text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </article>
          </div>
        </div>
      )}
    </>
  );
}
