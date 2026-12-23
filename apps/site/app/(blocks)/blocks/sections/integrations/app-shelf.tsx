"use client";

import { Search, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type App, apps } from "./apps";
import s from "./integrations.module.css";

const COLS = 7;
const GAP = 172; // spacing on the front row at 1440, in px
const ICON = 104;
const FLOW = 26; // px per second at the front row
const BELT = COLS * GAP;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const depth = (z: number) => 1 / (1 + z * 0.3);
/** Centres a position on the belt around zero, so icons leave on one side and return on the other. */
const wrap = (x: number) => x - BELT * Math.round(x / BELT);

const matches = (a: App, q: string) =>
  q.split(/\s+/).every((word) => `${a.name} ${a.tags} ${a.does}`.toLowerCase().includes(word));

interface Live {
  x: number;
  z: number;
  o: number;
  lift: number;
}

function Tile({ app }: { app: App }) {
  return (
    <span
      className={s.tile}
      style={
        {
          "--tile": `var(--tile-${app.tone})`,
          "--glyph": app.tint ? `var(--tile-${app.tint})` : "var(--sec-shine)",
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {app.glyph}
      </svg>
    </span>
  );
}

export function AppShelf() {
  const stage = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const centre = useRef<number | null>(null);
  const kick = useRef(() => {});
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<number | null>(null);
  // The one icon Tab lands on; arrow keys move it.
  const [cursor, setCursor] = useState(3);

  const q = query.trim().toLowerCase();
  const found = useMemo(() => (q ? apps.flatMap((a, i) => (matches(a, q) ? [i] : [])) : null), [q]);
  const live = useRef({ found, active });
  live.current = { found, active };

  // biome-ignore lint/correctness/useExhaustiveDependencies: wakes the loop when the target layout changes
  useEffect(() => {
    kick.current();
  }, [found, active]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const calm = still();
    const state: Live[] = apps.map((_, i) => ({
      x: wrap(((i % COLS) - 3) * GAP),
      z: Math.floor(i / COLS) + (calm ? 0 : 3.4),
      o: 0,
      lift: 0,
    }));
    let raf = 0;
    let last = 0;
    let offset = 0;
    let speed = FLOW;
    let age = 0;
    let w = el.clientWidth;
    let hot = -1;

    const frame = (dt: number, instant: boolean) => {
      const { found: hits, active: chosen } = live.current;
      const ease = (k: number) => (instant ? 1 : 1 - Math.exp(-dt * k));
      const S = Math.min(1.15, Math.max(0.74, w / 1290));
      const ground = el.clientHeight * 0.735;
      const rise = 278 * S; // from horizon to the front row
      const horizon = ground - rise;
      age += dt;

      // Whichever icon rests under the pointer, front rows first. Resting places, not lifted ones,
      // so an icon never slides out from under the cursor by rising.
      const p = pointer.current;
      let next = -1;
      if (p) {
        let best = 0;
        state.forEach((it, i) => {
          if (it.o < 0.35 || (hits && !hits.includes(i))) return;
          const k = depth(it.z) * S;
          const dx = Math.abs(p.x - (w / 2 + it.x * k));
          const base = horizon + rise * depth(it.z);
          const tall = i === hot ? 1.45 : 1.08;
          const inside = dx < ICON * k * 0.6 && p.y < base + 6 && p.y > base - ICON * k * tall;
          if (inside && k > best) {
            best = k;
            next = i;
          }
        });
      }
      if (next !== hot) {
        hot = next;
        if (hot >= 0) setActive(hot);
        el.style.cursor = hot >= 0 ? "pointer" : "";
      }
      const up = hot >= 0 ? hot : (chosen ?? -1);

      // The belt slows down when somebody reaches for an icon, and stops for a search.
      if (centre.current !== null) {
        const gap = wrap(centre.current - offset);
        offset += gap * ease(7);
        speed = 0;
      } else {
        const want = hits || instant ? 0 : hot >= 0 ? 3 : FLOW;
        speed += (want - speed) * ease(4);
        offset += speed * dt;
      }

      const perRow = Math.max(2, Math.min(COLS, Math.floor((w / S - 24) / (GAP * 0.92))));
      const upLive = state[up];
      apps.forEach((_, i) => {
        const it = state[i];
        const li = items.current[i];
        if (!it || !li) return;
        const home = wrap(((i % COLS) - 3) * GAP + offset);
        const row = Math.floor(i / COLS);
        let x = home;
        let z = row;
        let o = 1 - smooth(BELT * 0.395, BELT * 0.485, Math.abs(home));
        const at = hits ? hits.indexOf(i) : -1;
        if (hits && at >= 0) {
          const line = Math.floor(at / perRow);
          const count = Math.min(perRow, hits.length - line * perRow);
          x = ((at % perRow) - (count - 1) / 2) * GAP;
          z = line;
          o = 1;
        } else if (hits) {
          z = row + 1.6;
          o *= 0.13;
        }
        // While flowing, x is the belt itself; it is only eased when a search pulls icons about.
        const jump = Math.abs(x - it.x) > BELT * 0.6;
        it.x = jump && !hits ? x : it.x + (x - it.x) * (hits ? ease(7) : ease(9));
        const born = age - row * 0.07;
        it.z += (z - it.z) * (born > 0 || instant ? ease(hits ? 7 : 4.2) : 0);
        it.o += (o - it.o) * (born > 0 || instant ? ease(jump ? 60 : 7) : 0);

        let lift = 0;
        if (upLive && Math.abs(upLive.z - it.z) < 0.4) {
          const d = (it.x - upLive.x) / GAP;
          const lean =
            hot >= 0 && p ? (p.x - (w / 2 + upLive.x * depth(upLive.z) * S)) / (GAP * S) : 0;
          lift = i === up ? 1 : Math.exp(-((d - lean) ** 2) * 1.5) * 0.9;
        }
        it.lift += (lift - it.lift) * ease(13);

        const k = depth(it.z) * S;
        const y = horizon + rise * depth(it.z);
        li.style.transform = `translate3d(${(w / 2 + it.x * k).toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
        li.style.opacity = it.o.toFixed(3);
        li.style.zIndex = String(100 - Math.round(it.z * 10));
        li.style.setProperty("--lift", it.lift.toFixed(3));
        li.style.setProperty("--shade", (1 - Math.min(0.72, Math.max(0, it.z) * 0.2)).toFixed(3));
        li.style.setProperty("--inv", (1 / k).toFixed(3));
        const named = i === up || (hits !== null && at >= 0 && hits.length <= perRow);
        li.toggleAttribute("data-named", named && it.o > 0.3);
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      frame(dt, false);
      raf = requestAnimationFrame(tick);
    };
    // Reduced motion: no loop, every change lands in one step. Twice, so lifts read settled places.
    const jump = () => {
      frame(0, true);
      frame(0, true);
    };
    kick.current = () => calm && jump();
    if (calm) jump();

    const size = new ResizeObserver(() => {
      w = el.clientWidth;
      if (calm) jump();
    });
    size.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e?.isIntersecting && !calm) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
    };
  }, []);

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    centre.current = null;
    kick.current();
  };
  const leave = () => {
    pointer.current = null;
    if (!stage.current?.contains(document.activeElement)) setActive(null);
    kick.current();
  };

  const focusApp = (i: number) => {
    setCursor(i);
    setActive(i);
    // Bring the focused icon to the middle of the belt; it may be on the far, faded side.
    if (!found) centre.current = -((i % COLS) - 3) * GAP;
    kick.current();
  };

  const onKey = (e: KeyboardEvent) => {
    const pool = found ?? apps.map((_, i) => i);
    const here = pool.indexOf(cursor);
    const row = found ? 1 : COLS;
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: row, ArrowDown: -row }[e.key];
    if (move === undefined || pool.length === 0) return;
    e.preventDefault();
    const to = pool[(here + move + pool.length) % pool.length];
    if (to !== undefined) buttons.current[to]?.focus();
  };

  const stop = found ? (found.includes(cursor) ? cursor : found[0]) : cursor;
  const shown = active !== null && (!found || found.includes(active)) ? apps[active] : null;
  const only = found?.length === 1 ? apps[found[0] ?? 0] : null;
  const detail = shown ?? only;

  return (
    <>
      <div
        ref={stage}
        className={s.stage}
        onPointerMove={(e) => e.pointerType === "mouse" && track(e)}
        onPointerDown={track}
        onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      >
        <div className={s.glow} aria-hidden="true" />
        <ul className={s.shelf} aria-label="Apps, use the arrow keys to browse" onKeyDown={onKey}>
          {apps.map((app, i) => (
            <li
              key={app.name}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={s.item}
              aria-hidden={found && !found.includes(i) ? true : undefined}
            >
              <span className={s.name} aria-hidden="true">
                {app.name}
              </span>
              <button
                type="button"
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                className={s.icon}
                tabIndex={i === stop ? 0 : -1}
                aria-label={`${app.name}. ${app.does}`}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && focusApp(i)}
                onBlur={() => {
                  centre.current = null;
                  setActive(null);
                }}
                onClick={() => setActive(i)}
              >
                <Tile app={app} />
              </button>
              <span className={s.mirror} aria-hidden="true">
                <Tile app={app} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <search className={s.finder}>
        <form className={s.field} onSubmit={(e) => e.preventDefault()}>
          <Search aria-hidden="true" />
          <input
            ref={field}
            type="text"
            value={query}
            placeholder="Try mail, money or calls"
            aria-label="Search apps"
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(null);
            }}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                field.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </button>
          )}
        </form>
        <p className={s.detail} aria-live="polite">
          {detail ? (
            <>
              <strong>{detail.name}</strong> {detail.does}
            </>
          ) : found ? (
            found.length ? (
              `${found.length} apps match`
            ) : (
              "Nothing by that name yet. Write to us and we will build it."
            )
          ) : (
            "Pick an app to see what it does."
          )}
        </p>
      </search>
    </>
  );
}
