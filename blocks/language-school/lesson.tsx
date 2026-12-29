"use client";

import { ArrowRight, Volume2 } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Language } from "./data";
import s from "./language-school.module.css";
import { Mark } from "./marks";
import { LanguageTabs, useSchool } from "./school";

const PRAISE = [
  "That was lesson one.",
  "Two. You are getting about.",
  "Three. Past halfway.",
  "Four. One left.",
  "Five, and nothing to pay.",
];
const NUMBERS = ["None", "The first one is", "The first two are", "The first three are"];

/** Fixed shuffles, so the server and the browser hang the tiles the same way. */
const SHUFFLE: Record<number, number[]> = {
  4: [2, 0, 3, 1],
  5: [3, 1, 4, 0, 2],
  6: [4, 1, 5, 0, 3, 2],
};
const TILT = [-5, 3.5, -2.5, 5, -4, 2.5];
const DROP = [0.1, 0.5, 0, 0.42, 0.16, 0.36];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Spot = { x: number; w: number; start: number; body: HTMLElement };
type Row = { y: number; spots: Spot[] };

export function Hero() {
  const { lang } = useSchool();
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        Say it <span>on day one</span>
      </h1>
      <Lesson key={lang.id} lang={lang} />
    </section>
  );
}

function Lesson({ lang }: { lang: Language }) {
  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState<number[]>([0]);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState("");
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const rows = useRef<Row[]>([]);
  /** Room under a row of tiles; hops and waves stay inside it. */
  const space = useRef(40);
  const frame = useRef(0);
  const timer = useRef(0);

  const { words, order, means } = useMemo(() => {
    const sentence = lang.sentences[step];
    const list = sentence.words.split("|");
    return { words: list, order: SHUFFLE[list.length], means: sentence.means };
  }, [lang, step]);

  /** The line under the words. `head` is how far the voice has got; without it the line is at rest. */
  const draw = useCallback((head: number) => {
    const width = line.current?.clientWidth ?? 0;
    let d = "";
    for (const { y, spots } of rows.current) {
      d += `M0 ${y}`;
      for (let x = 4; x <= width; x += 4) {
        const at = spots.find((p) => x > p.x && x < p.x + p.w);
        let dy = 0;
        if (at) {
          const since = head - at.start - (x - at.x);
          if (since > 0) {
            const loud = space.current * (0.19 + 0.24 * Math.exp(-((since / 170) ** 2)));
            const shape = Math.sin((Math.PI * (x - at.x)) / at.w);
            dy = shape * Math.min(1, since / 60) * loud * Math.sin(x * 0.24 - head * 0.05);
          }
        }
        d += `L${x} ${(y + dy).toFixed(1)}`;
      }
    }
    path.current?.setAttribute("d", d);
    for (const { spots } of rows.current) {
      for (const p of spots) {
        const far = (head - p.start - p.w / 2) / 105;
        const near = Math.exp(-far * far);
        p.body.style.transform =
          near > 0.004
            ? `translateY(${(-0.48 * space.current * near).toFixed(2)}px) rotate(${(far * near * 5).toFixed(2)}deg)`
            : "";
      }
    }
  }, []);

  /** Puts every placed tile on the line; the rest hang where the page laid them out. */
  const settle = useCallback(() => {
    const strip = line.current;
    const sample = tiles.current[0];
    if (!strip || !sample) return;
    const width = strip.clientWidth;
    const style = getComputedStyle(strip);
    const gap = Number.parseFloat(style.columnGap);
    const rowGap = Number.parseFloat(style.rowGap);
    space.current = rowGap;
    const high = sample.offsetHeight;
    let x = 0;
    let row = 0;
    let start = 0;
    const plan = placed.map((k) => {
      const w = tiles.current[k]?.offsetWidth ?? 0;
      if (x > 0 && x + w > width + 1) {
        row += 1;
        x = 0;
      }
      const spot = { k, x, w, row, start };
      x += w + gap;
      start += w + 14;
      return spot;
    });
    strip.style.minHeight = row ? `${(row + 1) * (high + rowGap)}px` : "";
    const lines = Math.max(1, Math.round(strip.offsetHeight / (high + rowGap)));
    rows.current = Array.from({ length: lines }, (_, i) => ({
      y: i * (high + rowGap) + high + rowGap * 0.45,
      spots: [],
    }));
    for (const el of tiles.current)
      if (el && !placed.includes(Number(el.value))) el.style.transform = "";
    for (const p of plan) {
      const el = tiles.current[p.k];
      const body = el?.firstElementChild as HTMLElement | null;
      if (!el || !body) continue;
      const dx = p.x - el.offsetLeft;
      const dy = strip.offsetTop + p.row * (high + rowGap) - el.offsetTop;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      rows.current[p.row]?.spots.push({ x: p.x, w: p.w, start: p.start, body });
    }
  }, [placed]);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  /** The voice runs along the line once: words hop as it passes and the line keeps its shape. */
  const speak = useCallback(
    (wait: number) => {
      stop();
      const spots = rows.current.flatMap((r) => r.spots);
      const end = spots.reduce((m, p) => Math.max(m, p.start + p.w), 0);
      if (calm()) {
        draw(end + 2000);
        return;
      }
      draw(-1000);
      let from = 0;
      const tick = (now: number) => {
        from ||= now + wait;
        const head = -160 + Math.max(0, now - from) * ((end + 760) / 2300);
        draw(head);
        if (head < end + 600) frame.current = requestAnimationFrame(tick);
        else frame.current = 0;
      };
      frame.current = requestAnimationFrame(tick);
    },
    [draw, stop],
  );

  const swing = useCallback((k: number, wide: number, delay = 0) => {
    if (calm()) return;
    const body = tiles.current[k]?.firstElementChild;
    for (const old of body?.getAnimations() ?? []) old.cancel();
    body?.animate(
      [0, 1, -0.62, 0.36, -0.18, 0.07, 0].map((v) => ({
        rotate: `${v * wide}deg`,
        easing: "ease-in-out",
      })),
      { duration: 900, delay },
    );
  }, []);

  useIsoLayout(() => {
    settle();
    if (!solved) draw(-1000);
  }, [settle, draw, solved]);

  // Entering the solved state: all tiles swing, then the sentence is spoken as a wave.
  useEffect(() => {
    if (!solved) return;
    words.forEach((_, i) => {
      swing(i, i % 2 ? -11 : 11, i * 55);
    });
    speak(520);
  }, [solved, words, speak, swing]);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    let width = el.clientWidth;
    const again = () => {
      el.dataset.still = "";
      settle();
      draw(solved ? 1e5 : -1000);
      requestAnimationFrame(() => delete el.dataset.still);
    };
    const watch = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      stop();
      again();
    });
    watch.observe(el);
    let live = true;
    if (document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => live && !frame.current && again());
    }
    return () => {
      live = false;
      watch.disconnect();
    };
  }, [settle, draw, stop, solved]);

  // A spoken voice is a bonus: only offered when the device has one for this language.
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const find = () => {
      const own = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang.id));
      setVoice(own.find((v) => /pt[-_]pt|es[-_]es|fr[-_]fr/i.test(v.lang)) ?? own[0] ?? null);
    };
    find();
    synth.addEventListener?.("voiceschanged", find);
    return () => {
      synth.removeEventListener?.("voiceschanged", find);
      synth.cancel();
    };
  }, [lang]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    },
    [],
  );

  const tap = (k: number) => {
    if (solved) return;
    clearTimeout(timer.current);
    setNote("");
    if (placed.includes(k)) {
      setPlaced(placed.filter((p) => p !== k));
      swing(k, -7);
      return;
    }
    const next = [...placed, k];
    setPlaced(next);
    swing(k, 9);
    if (next.length < words.length) return;
    const good = next.findIndex((p, i) => p !== i);
    if (good === -1) {
      timer.current = window.setTimeout(() => setSolved(true), calm() ? 0 : 420);
      return;
    }
    timer.current = window.setTimeout(() => {
      setPlaced(next.slice(0, good));
      for (const p of next.slice(good)) swing(p, -9);
      setNote(
        good
          ? `Not yet. ${NUMBERS[good] ?? "The start is"} right, try the rest again.`
          : "Not yet. Look for the word with the capital letter.",
      );
    }, 650);
  };

  const show = () => {
    clearTimeout(timer.current);
    setNote("");
    setPlaced(words.map((_, i) => i));
    timer.current = window.setTimeout(() => setSolved(true), calm() ? 0 : 420);
  };

  const go = (to: number) => {
    stop();
    window.speechSynthesis?.cancel();
    for (const el of tiles.current) {
      const body = el?.firstElementChild as HTMLElement | null;
      if (body) body.style.transform = "";
    }
    tiles.current = [];
    setSolved(false);
    setPlaced([0]);
    setStep(to);
    // The button that was pressed goes away, so the next first word takes the focus.
    requestAnimationFrame(() => tiles.current[1]?.focus({ preventScroll: true }));
  };

  const hear = () => {
    speak(0);
    if (!voice) return;
    window.speechSynthesis.cancel();
    const say = new SpeechSynthesisUtterance(words.join(" "));
    say.voice = voice;
    say.lang = voice.lang;
    say.rate = 0.85;
    window.speechSynthesis.speak(say);
  };

  const last = step === lang.sentences.length - 1;

  return (
    <div className={s.lesson} data-solved={solved || undefined}>
      <div className={s.mark} key={`${lang.mark}-${solved}`}>
        <Mark kind={lang.mark} />
      </div>
      <LanguageTabs label="Pick a language to try" />
      <p className={s.task} id="task">
        <span>
          Sentence {step + 1} of {lang.sentences.length}. Tap the words in order:
        </span>
        <strong>{means}</strong>
      </p>

      <div className={s.board} ref={board}>
        <div className={s.line} ref={line} aria-hidden="true">
          {words.map((w) => (
            <span className={s.sizer} key={w}>
              {w}
            </span>
          ))}
          <svg className={s.wave} aria-hidden="true" focusable="false">
            <path ref={path} />
          </svg>
        </div>

        <ul className={s.pool} key={step} aria-labelledby="task">
          {order.map((k, i) => (
            <li
              key={words[k]}
              style={{ "--tilt": `${TILT[i]}deg`, "--drop": `${DROP[i]}em` } as CSSProperties}
            >
              <button
                type="button"
                lang={lang.id}
                value={k}
                aria-pressed={placed.includes(k)}
                aria-disabled={solved || undefined}
                className={s.tile}
                ref={(el) => {
                  tiles.current[k] = el;
                }}
                onClick={() => tap(k)}
              >
                <span>{words[k]}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className={s.done}>
          {solved && (
            <>
              <p className={s.praise}>{PRAISE[step]}</p>
              <div className={s.next}>
                {last ? (
                  <a className={s.button} href="#free">
                    Come to the free class
                    <ArrowRight aria-hidden="true" size={20} />
                  </a>
                ) : (
                  <button type="button" className={s.button} onClick={() => go(step + 1)}>
                    Next sentence
                    <ArrowRight aria-hidden="true" size={20} />
                  </button>
                )}
                <button type="button" className={s.plain} onClick={hear}>
                  {voice && <Volume2 aria-hidden="true" size={20} />}
                  {voice ? "Hear it" : "Play the wave again"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={s.help}>
        <p role="status">
          {solved ? (
            <span className={s.hidden}>
              Right: <span lang={lang.id}>{words.join(" ")}</span> {PRAISE[step]}
            </span>
          ) : (
            note || "Five sentences in each language, free, right here."
          )}
        </p>
        {!solved && (
          <button type="button" className={s.plain} onClick={show}>
            Show me
          </button>
        )}
      </div>
    </div>
  );
}
