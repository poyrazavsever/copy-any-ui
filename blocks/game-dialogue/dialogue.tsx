"use client";

import { ChevronsRight, Gauge, Lock, Play, ScrollText, Undo2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Cloth } from "./cloth";
import s from "./game-dialogue.module.css";
import { cast, endings, plain, type Tone } from "./story";
import { createTheatre, type Theatre } from "./theatre";
import { type Speed, useScene } from "./use-scene";

const speeds: Speed[] = ["Slow", "Normal", "Fast"];

/** One small cut for each tone. */
const cuts: Record<Tone, string> = {
  Kind: "M10 18C2 12 1 6 5 3.5 7.5 2 10 4 10 6 10 4 12.500 2 15 3.500 19 6 18 12 10 18Z",
  Wry: "M2 7C6 3 14 3 18 7 17 15 13 18 10 18S3 15 2 7ZM6 10C8 13 12 13 14 10 12 11 8 11 6 10Z",
  Blunt: "M3 4H17V9L10 18 3 9Z",
  Honest: "M10 1C16 6 16 14 10 19 4 14 4 6 10 1Z",
  Curious: "M10 1L12.500 7.500 19 10 12.500 12.500 10 19 7.500 12.500 1 10 7.500 7.500Z",
};

export function Dialogue() {
  const svg = useRef<SVGSVGElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const theatre = useRef<Theatre | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const over = useRef<HTMLButtonElement>(null);
  const touched = useRef(false);

  useEffect(() => {
    if (!svg.current || !canvas.current) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const made = createTheatre(svg.current, canvas.current, calm);
    theatre.current = made;
    return () => {
      made.destroy();
      theatre.current = null;
    };
  }, []);

  const v = useScene(theatre);
  const { scene, words, said, done, choosing, choices } = v;
  const who = scene.line.who;
  const waiting = done && !choosing && !scene.ending && scene.reply === null;

  /** The history opens at its end, where the talk is now. */
  const openLog = () => {
    log.current?.showModal();
    log.current?.querySelector("li:last-child")?.scrollIntoView({ block: "nearest" });
  };

  // The keyboard always stands on the next thing to do.
  useEffect(() => {
    if (!touched.current || log.current?.open) return;
    const to = scene.ending
      ? over.current
      : choosing
        ? list.current?.querySelector<HTMLElement>("button")
        : waiting
          ? go.current
          : null;
    to?.focus({ preventScroll: true });
  }, [choosing, waiting, scene.ending]);

  const key = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    key.current = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || log.current?.open) return;
      const box = root.current?.getBoundingClientRect();
      const at = document.activeElement;
      if (!box || box.top > innerHeight / 2 || box.bottom < innerHeight / 2) return;
      if (at !== document.body && !root.current?.contains(at)) return;
      const k = e.key.toLowerCase();
      if (choosing) {
        const buttons = [...(list.current?.querySelectorAll<HTMLElement>("button") ?? [])];
        const n = Number(k);
        if (n >= 1 && n <= buttons.length) {
          touched.current = true;
          buttons[n - 1].focus({ preventScroll: true });
          buttons[n - 1].click();
          return;
        }
        if (k === "arrowdown" || k === "arrowup") {
          e.preventDefault();
          touched.current = true;
          const now = buttons.indexOf(at as HTMLElement);
          const step = k === "arrowdown" ? 1 : -1;
          buttons[now < 0 ? 0 : (now + step + buttons.length) % buttons.length]?.focus({
            preventScroll: true,
          });
          return;
        }
      }
      if (k === " " && !(at instanceof HTMLButtonElement)) {
        e.preventDefault();
        touched.current = true;
        if (!done) v.finish();
        else if (waiting) v.next();
      } else if (k === "h") openLog();
      else if (k === "a") v.setAuto(!v.auto);
      else if (k === "s" && !choosing && !scene.ending) v.startSkip();
    };
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => key.current(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <div
      ref={root}
      className={s.screen}
      onPointerDownCapture={() => {
        touched.current = true;
        theatre.current?.wake();
      }}
    >
      <header className={s.top}>
        <h1>The last crossing</h1>
        <div className={s.tools}>
          <button type="button" onClick={openLog}>
            <ScrollText aria-hidden="true" />
            <span>History</span>
          </button>
          <button type="button" aria-pressed={v.auto} onClick={() => v.setAuto(!v.auto)}>
            <Play aria-hidden="true" />
            <span>Auto</span>
          </button>
          <button
            type="button"
            aria-pressed={v.skip}
            disabled={choosing || !!scene.ending}
            onClick={v.startSkip}
          >
            <ChevronsRight aria-hidden="true" />
            <span>Skip</span>
          </button>
          <button
            type="button"
            className={s.speed}
            aria-label={`Text speed: ${v.speed}`}
            onClick={() => v.setSpeed(speeds[(speeds.indexOf(v.speed) + 1) % 3])}
          >
            <Gauge aria-hidden="true" />
            <span>{v.speed}</span>
          </button>
        </div>
      </header>

      <div className={s.cloth} aria-hidden="true">
        <Cloth ref={svg} />
        <canvas ref={canvas} />
        <i className={s.hem} aria-hidden="true" />
      </div>

      {scene.ending ? (
        <div className={s.end}>
          <div>
            <h2>{endings[scene.ending].name}</h2>
            <p>{endings[scene.ending].text}</p>
          </div>
          <div className={s.endSide}>
            <p>
              {v.found.length} of {Object.keys(endings).length} endings found
            </p>
            <div className={s.endButtons}>
              <button ref={over} type="button" onClick={v.restart}>
                Play it again
              </button>
              {v.undo && (
                <button type="button" onClick={v.undo}>
                  Take back the last choice
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className={s.talk}>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the mouse, the space bar does the same */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: see above */}
          <div className={s.speech} onClick={() => !done && v.finish()}>
            <h2 data-who={who}>
              {cast[who].name}, <span>{cast[who].job}</span>
            </h2>
            <p className={s.whole} aria-live="polite">
              {plain(scene.line.text)}
            </p>
            <p className={s.words} aria-hidden="true" data-who={who}>
              {words.map((w, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: words of one line never change places
                <span key={`${scene.history.length}-${i}`} data-said={i < said ? "" : undefined}>
                  {w.text}{" "}
                </span>
              ))}
            </p>
          </div>
          <div className={s.answers}>
            {choosing && (
              <ul ref={list} aria-label="Your answer">
                {choices.map((c, i) => {
                  const shut = !!c.needs && !scene.facts.includes(c.needs);
                  return (
                    <li key={c.text}>
                      <button
                        type="button"
                        aria-disabled={shut}
                        aria-keyshortcuts={String(i + 1)}
                        data-tone={c.tone}
                        onClick={() => {
                          touched.current = true;
                          v.choose(c);
                        }}
                      >
                        {shut ? (
                          <Lock aria-label="Closed" />
                        ) : (
                          <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path d={cuts[c.tone]} fillRule="evenodd" />
                          </svg>
                        )}
                        <span>{shut ? c.hint : plain(c.text)}</span>
                        <small>{c.tone}</small>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {waiting && (
              <button ref={go} type="button" className={s.go} onClick={v.next}>
                Go on
              </button>
            )}
          </div>
        </div>
      )}

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the button close it too */}
      <dialog
        ref={log}
        className={s.log}
        aria-labelledby="gd-log"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <header>
            <h2 id="gd-log">What was said</h2>
            <button type="button" aria-label="Close" onClick={() => log.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </header>
          <ol>
            {scene.history.map((h, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the past does not change places
              <li key={i} data-who={h.who}>
                <strong>{cast[h.who].name}</strong>
                {h.text}
              </li>
            ))}
          </ol>
          {v.undo && (
            <button
              type="button"
              className={s.undo}
              onClick={() => {
                log.current?.close();
                v.undo?.();
              }}
            >
              <Undo2 aria-hidden="true" />
              Take back the last choice
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
