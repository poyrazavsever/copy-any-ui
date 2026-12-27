"use client";

import { ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { armsOf, clean, LETTERS } from "./alphabet";
import { farHill, nearHill, onFar, onNear } from "./hills";
import { Relay } from "./relay";
import s from "./semaphore-type.module.css";

/** When nothing is on its way the towers spell this, one letter each. */
const HOME = "WORDS";
const LIMIT = 24;
const ready = ["Kettle is on", "Bridge is out", "Bring the long ladder"];

/** Place and height of each tower, in percent of the picture: wide screens, then narrow ones. */
const spots = [
  { x: 82, h: 55, mx: 77, mh: 35, near: true },
  { x: 63.5, h: 25, mx: 47, mh: 15.5, near: false },
  { x: 53.6, h: 14, mx: 31, mh: 8.6, near: false },
  { x: 47.4, h: 8.4, mx: 21, mh: 5.2, near: false },
  { x: 43.4, h: 5.2, mx: 14.5, mh: 3.4, near: false },
];

function Arms({ letter }: { letter: string }) {
  const [upper, lower] = armsOf(letter);
  return (
    <>
      <g transform={`rotate(${upper} 130 62)`} data-arm>
        <path d="M120 62V-34Q120-42 130-42T140-34V62A10 10 0 0 1 120 62Z" className={s.arm} />
        <circle cx="130" cy="62" r="5" className={s.pivot} />
      </g>
      <g transform={`rotate(${lower} 130 172)`} data-arm>
        <path d="M120 172V96H140V172A10 10 0 0 1 120 172Z" className={s.arm} />
        <circle cx="130" cy="172" r="5" className={s.pivot} />
      </g>
    </>
  );
}

function TowerArt({ letter }: { letter: string }) {
  return (
    <svg viewBox="0 -50 260 470" aria-hidden="true">
      <path d="M126 44H134V270H126Z" className={s.mast} />
      <path d="M94 296H166L174 440H86Z" className={s.house} />
      <path
        d="M80 282H180V298H80ZM86 262H91V284H86ZM169 262H174V284H169ZM86 262H174V267H86Z"
        className={s.roof}
      />
      <text x="130" y="376" className={s.sign}>
        {letter}
      </text>
      <Arms letter={letter} />
    </svg>
  );
}

/** A letter of the key: the two arms on a short mast. */
function Glyph({ letter }: { letter: string }) {
  const [upper, lower] = armsOf(letter).map((a) => (a * Math.PI) / 180);
  const end = (y: number, a: number) =>
    `${(20 + Math.sin(a) * 13).toFixed(1)} ${(y - Math.cos(a) * 13).toFixed(1)}`;
  return (
    <svg viewBox="0 0 40 46" aria-hidden="true">
      <path d="M20 14V44" className={s.glyphMast} />
      <path d={`M20 15L${end(15, upper)}M20 32L${end(32, lower)}`} className={s.glyphArms} />
    </svg>
  );
}

export function Signal() {
  const stage = useRef<HTMLDivElement>(null);
  const relay = useRef<Relay>(null);
  relay.current ??= new Relay(HOME);
  const loop = useRef({ frame: 0, last: 0, seen: true });
  const [text, setText] = useState("");
  const [message, setMessage] = useState("ON OUR WAY");
  const [arrived, setArrived] = useState(10);
  const [current, setCurrent] = useState("");
  const [sending, setSending] = useState(false);

  const draw = useCallback(() => {
    const r = relay.current;
    if (!r || !stage.current) return;
    for (const [k, node] of [...stage.current.querySelectorAll("[data-tower]")].entries()) {
      const tower = r.towers[k];
      const arms = node.querySelectorAll("[data-arm]");
      arms[0]?.setAttribute("transform", `rotate(${tower.arms[0].angle.toFixed(2)} 130 62)`);
      arms[1]?.setAttribute("transform", `rotate(${tower.arms[1].angle.toFixed(2)} 130 172)`);
      const sign = node.querySelector("text");
      if (sign && sign.textContent !== tower.letter) sign.textContent = tower.letter;
    }
  }, []);

  const run = useCallback(() => {
    const state = loop.current;
    if (state.frame || !state.seen) return;
    state.last = performance.now();
    const tick = (now: number) => {
      const r = relay.current;
      if (!r) return;
      // After a pause or a slow frame the towers go on from where they were.
      const dt = Math.min(0.05, Math.max(0, (now - state.last) / 1000));
      state.last = now;
      let moving = true;
      for (let i = 0; i < 4; i++) moving = r.step(dt / 4);
      draw();
      // The last message stays on the hill until the first new letter gets there.
      if (r.arrived) {
        setMessage(r.message);
        setArrived(r.arrived);
      }
      setCurrent(r.running ? r.towers[0].letter : "");
      setSending(r.running);
      state.frame = moving ? requestAnimationFrame(tick) : 0;
    };
    state.frame = requestAnimationFrame(tick);
  }, [draw]);

  const send = useCallback(
    (raw: string) => {
      const next = clean(raw).trim();
      const r = relay.current;
      if (!next || !r) return;
      r.send(next);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        r.finish();
        draw();
        setMessage(next);
        setArrived(next.length);
        return;
      }
      setSending(true);
      run();
    },
    [draw, run],
  );

  useEffect(() => {
    const state = loop.current;
    const node = stage.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => {
      state.seen = entry.isIntersecting;
      if (state.seen) {
        if (relay.current?.running) run();
      } else {
        cancelAnimationFrame(state.frame);
        state.frame = 0;
      }
    });
    watch.observe(node);
    // One message by itself, so that everybody sees what the towers do.
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const first = window.setTimeout(() => {
      if (!calm && !relay.current?.message && state.seen) send(ready[0]);
    }, 1800);
    return () => {
      watch.disconnect();
      clearTimeout(first);
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, [run, send]);

  /** While you type, the near tower already shows your last letter. */
  const type = (raw: string) => {
    const next = clean(raw).slice(0, LIMIT);
    const r = relay.current;
    if (r && !r.running && next.length > text.length && next.at(-1) !== " ") {
      r.message ||= " ";
      r.pose(r.towers[0], next.at(-1) ?? "W");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        for (const arm of r.towers[0].arms) arm.angle = arm.goal;
        draw();
      } else run();
    }
    setText(next);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    send(text);
  };

  const words = message.split(" ");
  let count = 0;

  return (
    <div className={s.scene} ref={stage}>
      <div className={s.picture}>
        <span className={s.disc} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.far} aria-hidden="true">
          <path d={farHill} />
        </svg>
        {spots.map((spot, k) => {
          const y = spot.near ? onNear : onFar;
          return (
            <div
              key={spot.x}
              data-tower
              className={s.tower}
              data-near={spot.near}
              style={
                {
                  "--x": `${spot.x}%`,
                  "--y": `${y(spot.x)}%`,
                  "--h": `${spot.h}%`,
                  "--mx": `${spot.mx}%`,
                  "--my": `${y(spot.mx)}%`,
                  "--mh": `${spot.mh}%`,
                } as CSSProperties
              }
            >
              <TowerArt letter={HOME[k]} />
            </div>
          );
        })}
        <p
          className={s.arrival}
          style={{ "--y": `${onFar(14)}%`, "--n": Math.max(9, message.length) } as CSSProperties}
          aria-hidden="true"
        >
          {words.map((word, w) => {
            const start = count;
            count += word.length + 1;
            return (
              <span key={`${start}-${word}`}>
                {[...word].map((letter, i) => {
                  const at = start + i;
                  return at < arrived ? <b key={`${message}-${at}`}>{letter}</b> : null;
                })}
                {w < words.length - 1 && arrived > start + word.length ? " " : null}
              </span>
            );
          })}
        </p>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.near} aria-hidden="true">
          <path d={nearHill} />
        </svg>
      </div>

      <div className={s.desk}>
        <form onSubmit={submit}>
          <label htmlFor="overhill-message">Your message, letters only</label>
          <div className={s.line}>
            <input
              id="overhill-message"
              value={text}
              onChange={(event) => type(event.target.value)}
              maxLength={LIMIT}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="Type a word"
              enterKeyHint="send"
            />
            <button type="submit" disabled={!text.trim()}>
              Pass it on
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </form>
        <fieldset className={s.ready}>
          <legend>Or send one of ours</legend>
          {ready.map((item) => (
            <button key={item} type="button" onClick={() => send(item)}>
              {item}
            </button>
          ))}
        </fieldset>
        <p role="status" className={s.hidden}>
          {sending ? "" : arrived === message.length ? `Arrived: ${message.toLowerCase()}` : ""}
        </p>
      </div>
      <fieldset className={s.key}>
        <legend className={s.hidden}>
          The alphabet. The upper arm picks the row, the lower arm the place in it.
        </legend>
        {[...LETTERS].map((letter) => (
          <button
            key={letter}
            type="button"
            data-now={current === letter}
            aria-label={`Add ${letter}`}
            onClick={() => type(text + letter)}
          >
            <Glyph letter={letter} />
            <span>{letter}</span>
          </button>
        ))}
      </fieldset>
    </div>
  );
}
