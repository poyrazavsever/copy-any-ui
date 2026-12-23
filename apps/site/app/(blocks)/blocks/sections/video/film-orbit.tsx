"use client";

import { Play } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { OrbitScene, PRIME, type Rect, type SceneFilm } from "./orbit-scene";
import { Player } from "./player";
import s from "./video.module.css";

export interface Film extends SceneFilm {
  line: string;
  secs: number;
}

const TURN = (400 / 180) * Math.PI;
const IDLE = 0.011; // turns per second when left alone
const src = (f: Film) => `/sections/video/${f.file}.jpg`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function FilmOrbit({ films, children }: { films: Film[]; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<OrbitScene | null>(null);
  const speed = useRef(IDLE);
  const goal = useRef<number | null>(null);
  const grab = useRef<{ x: number; y: number; t: number; moved: number } | null>(null);
  const frozen = useRef(false);
  const repaint = useRef(() => {});
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<{ film: Film; index: number } | null>(null);
  const [flat, setFlat] = useState(false);

  // Keyed by content, so a re-render that hands over an equal list does not restart the reel.
  const reel = films.map((f) => f.file).join();

  // biome-ignore lint/correctness/useExhaustiveDependencies: `reel` stands in for `films`
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let sc: OrbitScene;
    try {
      sc = new OrbitScene(el, films.length);
    } catch {
      setFlat(true); // no WebGL: the film list below becomes the section
      return;
    }
    scene.current = sc;
    sc.spin = PRIME;
    const css = getComputedStyle(el);
    const read = (name: string) => css.getPropertyValue(name).trim();
    sc.setLight(read("--sec-light"));
    sc.resize();

    let raf = 0;
    let last = 0;
    let time = 0;
    let gone = false;
    const calm = still();

    const step = (dt: number) => {
      if (!frozen.current && !grab.current) {
        if (goal.current !== null) {
          const gap = goal.current - sc.spin;
          sc.spin += gap * (calm ? 1 : 1 - Math.exp(-dt * 5));
          speed.current = 0;
        } else {
          const cruise = calm || sc.hovered >= 0 ? 0 : IDLE;
          speed.current += (cruise - speed.current) * (1 - Math.exp(-dt * (cruise ? 1.6 : 4)));
          sc.spin += speed.current * dt;
        }
      }
      sc.draw(dt, time, calm);
      setActive(sc.hovered >= 0 ? sc.hovered : sc.nearest());
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      step(dt);
      raf = requestAnimationFrame(tick);
    };
    // Reduced motion gets single frames, drawn only when something changed.
    repaint.current = () => calm && step(0);

    const font = css.getPropertyValue("--font-display");
    document.fonts.load(`800 78px ${font}`, "A").finally(() => {
      films.forEach((f, i) => {
        const img = new Image();
        img.onload = () => {
          if (gone) return;
          sc.setCard(i, img, f, [read(`--film-${f.file}`), read("--sec-accent-fg"), font]);
          repaint.current();
        };
        img.src = src(f);
      });
    });

    const size = new ResizeObserver(() => {
      sc.resize();
      sc.draw(0, time, calm);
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
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
    };
  }, [reel]);

  const local = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const play = useCallback(
    (i: number) => {
      const film = films[i];
      if (!film) return;
      frozen.current = true;
      grab.current = null;
      setPlaying({ film, index: i });
    },
    [films],
  );

  /** Where a film's card is on screen right now; the player flies from there and back to there. */
  const cardRect = (i: number): Rect => {
    const box = canvas.current?.getBoundingClientRect();
    const at = scene.current?.rect(i);
    if (!box || !at) return { x: innerWidth / 2, y: innerHeight / 2, w: 200, h: 140, roll: 0 };
    return { ...at, x: at.x + box.left, y: at.y + box.top };
  };

  const hideCard = (i: number) => {
    if (scene.current) scene.current.hidden = i;
    repaint.current();
  };

  const stop = useCallback(() => {
    frozen.current = false;
    if (scene.current) scene.current.hidden = -1;
    repaint.current();
    setPlaying(null);
  }, []);

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    goal.current = null;
    grab.current = { ...local(e), t: e.timeStamp, moved: 0 };
    speed.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const sc = scene.current;
    if (!sc) return;
    const p = local(e);
    const g = grab.current;
    if (!g) {
      if (e.pointerType === "mouse") {
        const hit = sc.pick(p.x, p.y);
        if (hit !== sc.hovered) {
          sc.hovered = hit;
          goal.current = null;
          repaint.current();
        }
        e.currentTarget.style.cursor = hit >= 0 ? "pointer" : "grab";
      }
      return;
    }
    const dx = p.x - g.x;
    const dy = p.y - g.y;
    g.moved += Math.hypot(dx, dy);
    if (g.moved > 6) {
      sc.hovered = -1;
      e.currentTarget.style.cursor = "grabbing";
    }
    // How far the drag went round the light, as an angle.
    const rx = p.x - sc.light.x;
    const ry = p.y - sc.light.y;
    const turn = (rx * dy - ry * dx) / Math.max(rx * rx + ry * ry, 130 * 130) / TURN;
    sc.spin += turn;
    const dt = Math.max(0.001, (e.timeStamp - g.t) / 1000);
    speed.current += (turn / dt - speed.current) * Math.min(1, dt * 22);
    grab.current = { ...p, t: e.timeStamp, moved: g.moved };
    repaint.current();
  };

  const onUp = (e: PointerEvent<HTMLCanvasElement>) => {
    const sc = scene.current;
    const g = grab.current;
    grab.current = null;
    if (!sc || !g) return;
    e.currentTarget.style.cursor = "";
    if (e.timeStamp - g.t > 90) speed.current = 0; // held still before letting go
    speed.current = Math.max(-0.9, Math.min(0.9, speed.current));
    if (g.moved > 6) return;
    const p = local(e);
    const hit = sc.pick(p.x, p.y);
    if (hit >= 0) play(hit);
  };

  const cancel = () => {
    grab.current = null;
  };

  const focusFilm = (i: number) => {
    const sc = scene.current;
    if (!sc) return;
    const target = PRIME + i / films.length;
    goal.current = target + Math.round(sc.spin - target);
    sc.hovered = i;
    repaint.current();
  };

  const blurFilm = () => {
    goal.current = null;
    if (scene.current) scene.current.hovered = -1;
    repaint.current();
  };

  const film = films[active];

  return (
    <div className={s.stage} data-flat={flat || undefined} data-playing={playing ? "" : undefined}>
      <canvas
        ref={canvas}
        className={s.canvas}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={cancel}
        onPointerLeave={() => {
          if (grab.current || !scene.current || scene.current.hovered < 0) return;
          scene.current.hovered = -1;
          repaint.current();
        }}
      />
      <div className={s.top}>{children}</div>

      <ul className={s.list} aria-label="Films">
        {films.map((f, i) => (
          <li key={f.file}>
            <button
              type="button"
              onFocus={() => focusFilm(i)}
              onBlur={blurFilm}
              onClick={() => play(i)}
            >
              Play {f.name}. {f.line}, {f.secs} seconds
            </button>
          </li>
        ))}
      </ul>

      {film && (
        <div className={s.now} style={{ "--film": `var(--film-${film.file})` } as CSSProperties}>
          <button
            type="button"
            className={s.play}
            aria-label={`Play ${film.name}`}
            onClick={() => play(active)}
          >
            <Play aria-hidden="true" />
          </button>
          <p className={s.name} aria-hidden="true">
            <span key={film.file}>{film.name}</span>
          </p>
          <p className={s.meta} aria-hidden="true">
            <span>{film.line}</span> {film.secs} sec
          </p>
        </div>
      )}

      {playing && (
        <Player
          film={playing.film}
          card={() => cardRect(playing.index)}
          onLift={() => hideCard(playing.index)}
          onLand={() => hideCard(-1)}
          onClose={stop}
        />
      )}
    </div>
  );
}
