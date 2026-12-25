"use client";

import {
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./code-entry.module.css";
import { type Body, drop, fling, lift, step } from "./metal";

const LENGTH = 6;
const places = Array.from({ length: LENGTH }, (_, i) => i);

type Piece = { id: number; digit: string };
type Status = "open" | "checking" | "wrong" | "right";

/** Where a block stands, in block widths. Locked blocks touch; open ones have air and a wider gap in the middle. */
const place = (i: number, locked: boolean) =>
  locked ? i + (i > 2 ? 0.24 : 0) : i * 1.07 + (i > 2 ? 0.24 : 0);

const onlyDigits = (text: string) => text.replace(/\D/g, "");

type Props = {
  /** The code that opens the door. Replace the check in `judge` with a call to your server. */
  code: string;
  /** Digits that are already set when the page opens. */
  start?: string;
  onDone?: (code: string) => void;
};

export function ComposingStick({ code, start = "", onDone }: Props) {
  const [pieces, setPieces] = useState<Piece[]>(() =>
    [...start].map((digit, i) => ({ id: i, digit })),
  );
  const [leaving, setLeaving] = useState<Piece[]>([]);
  const [status, setStatus] = useState<Status>("open");
  const [caret, setCaret] = useState(start.length);
  const [picked, setPicked] = useState(false);
  const [note, setNote] = useState("");

  const input = useRef<HTMLInputElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const bed = useRef<HTMLDivElement>(null);
  const slip = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const els = useRef(new Map<number, HTMLElement>());
  const bodies = useRef(new Map<number, Body>());
  const press = useRef({ y: 0, v: 0, x: 0, vx: 0 });
  const nextId = useRef(start.length);
  const frame = useRef(0);
  const calm = useRef(false);

  const value = pieces.map((p) => p.digit).join("");
  const locked = status === "right";

  /* ---------- the metal ---------- */

  const run = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const { awake, gone } = step(bodies.current, press.current, dt);
      for (const [id, b] of bodies.current) {
        const el = els.current.get(id);
        if (!el) continue;
        el.style.transform = `translate(calc(var(--w) * ${b.x.toFixed(4)}), calc(var(--w) * ${b.y.toFixed(4)})) rotate(${b.turn.toFixed(2)}deg)`;
        el.style.opacity = b.show.toFixed(2);
      }
      const st = press.current;
      if (stick.current)
        stick.current.style.transform = `translate(calc(var(--w) * ${st.x.toFixed(4)}), calc(var(--w) * ${st.y.toFixed(4)}))`;
      if (gone.length) {
        for (const id of gone) bodies.current.delete(id);
        setLeaving((l) => l.filter((p) => !gone.includes(p.id)));
      }
      frame.current = awake ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  // New blocks get a body above the stick, blocks that stay get a new place to slide to.
  useLayoutEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let late = 0;
    pieces.forEach((p, i) => {
      const x = place(i, locked);
      const b = bodies.current.get(p.id);
      if (b) b.to = x;
      else if (p.id < start.length || calm.current) bodies.current.set(p.id, drop(x, 0, true));
      else bodies.current.set(p.id, drop(x, late++ * 0.075, false));
      const now = bodies.current.get(p.id);
      if (calm.current && now) now.x = x;
    });
    run();
  }, [pieces, locked, run, start.length]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  /* ---------- the text ---------- */

  const select = useCallback((i: number, insert = false) => {
    const el = input.current;
    if (!el) return;
    const at = Math.max(0, Math.min(LENGTH, i));
    const end = insert || at >= el.value.length ? at : at + 1;
    el.setSelectionRange(at, end);
    setCaret(at);
    setPicked(end > at);
  }, []);

  const change = useCallback(
    (raw: string, at: number) => {
      let text = onlyDigits(raw);
      // An autofilled code replaces whatever was there.
      if (text.length > LENGTH) text = text.slice(-LENGTH);
      let head = 0;
      const old = pieces;
      while (head < old.length && head < text.length && old[head].digit === text[head]) head++;
      let tail = 0;
      while (
        tail < old.length - head &&
        tail < text.length - head &&
        old[old.length - 1 - tail].digit === text[text.length - 1 - tail]
      )
        tail++;
      const fresh = [...text.slice(head, text.length - tail)].map((digit) => ({
        id: nextId.current++,
        digit,
      }));
      const out = old.slice(head, old.length - tail);
      if (out.length && !calm.current) {
        for (const p of out) {
          const b = bodies.current.get(p.id);
          if (b) lift(b);
        }
        setLeaving((l) => [...l, ...out]);
      } else for (const p of out) bodies.current.delete(p.id);
      setPieces([...old.slice(0, head), ...fresh, ...old.slice(old.length - tail)]);
      setNote("");
      const spot = Math.min(text.length, at);
      requestAnimationFrame(() => select(spot, text.length < old.length));
      if (text.length === LENGTH) setStatus("checking");
      else setStatus("open");
    },
    [pieces, select],
  );

  // Six blocks are standing: give the last one time to land, then look at the code.
  useEffect(() => {
    if (status !== "checking") return;
    const judge = window.setTimeout(
      () => {
        if (value === code) {
          setStatus("right");
          setNote("Code accepted. You are signed in.");
          onDone?.(value);
          return;
        }
        if (!calm.current) {
          pieces.forEach((p, i) => {
            const b = bodies.current.get(p.id);
            if (b) fling(b, i);
          });
          press.current.vx = 5;
          press.current.v = 2;
          setLeaving((l) => [...l, ...pieces]);
        } else bodies.current.clear();
        setPieces([]);
        setStatus("wrong");
        setNote("That is not the code. Try again.");
        requestAnimationFrame(() => select(0));
        run();
      },
      calm.current ? 150 : 760,
    );
    return () => clearTimeout(judge);
  }, [status, value, code, pieces, onDone, run, select]);

  // The slip lies down on the type, gets pressed, and is folded over towards you.
  useEffect(() => {
    const el = slip.current;
    if (status !== "right" || !el) return;
    again.current?.focus({ preventScroll: true });
    if (calm.current) return;
    const a = el.animate(
      [
        {
          transform: "translateY(-70%) rotateX(0deg)",
          easing: "cubic-bezier(.3,0,.3,1)",
        },
        {
          transform: "translateY(0) rotateX(0deg)",
          offset: 0.3,
          easing: "cubic-bezier(.4,0,.6,1)",
        },
        { transform: "translateY(1.5%) rotateX(0deg) scale(.985)", offset: 0.38 },
        {
          transform: "translateY(1.5%) rotateX(0deg) scale(.985)",
          offset: 0.46,
          easing: "cubic-bezier(.45,0,.2,1)",
        },
        { transform: "translateY(0) rotateX(-180deg)", offset: 0.9, easing: "ease-out" },
        { transform: "translateY(4%) rotateX(-180deg) rotateZ(1.2deg)" },
      ],
      { duration: 1900, delay: 320, fill: "backwards" },
    );
    // Fading the slip itself would flatten it, so only its blank side fades in.
    const fade = el.firstElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 110,
      delay: 320,
      fill: "backwards",
    });
    const hit = window.setTimeout(() => {
      press.current.v = 3;
      run();
    }, 1010);
    return () => {
      a.cancel();
      fade?.cancel();
      clearTimeout(hit);
    };
  }, [status, run]);

  const reset = () => {
    bodies.current.clear();
    setPieces([]);
    setStatus("open");
    setNote("");
    setCaret(0);
    requestAnimationFrame(() => {
      input.current?.focus();
      select(0);
    });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    const to = { ArrowLeft: caret - 1, ArrowRight: caret + 1, Home: 0, End: value.length }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(Math.min(to, value.length));
  };

  const onPaste = (e: ClipboardEvent) => {
    const text = onlyDigits(e.clipboardData.getData("text"));
    if (text.length < LENGTH) return;
    e.preventDefault();
    change(text.slice(0, LENGTH), LENGTH);
  };

  // The input is one long field, so a press is matched to the block under it.
  const onClick = (e: MouseEvent) => {
    const box = bed.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((e.clientX - box.left) / box.width) * 6.59;
    let i = 0;
    while (i < LENGTH - 1 && x > place(i + 1, false) - 0.05) i++;
    const at = Math.min(i, value.length);
    requestAnimationFrame(() => select(at));
  };

  const busy = status === "checking" || locked;

  return (
    <div className={s.work} data-status={status}>
      <div className={s.scene}>
        <div className={s.stick} ref={stick}>
          <span className={s.head} aria-hidden="true" />
          <div className={s.bed} ref={bed} aria-hidden="true">
            {places.map((i) => (
              <span
                key={i}
                className={s.place}
                data-on={(!busy && i === caret) || undefined}
                data-picked={picked || undefined}
                style={{ left: `calc(var(--w) * ${place(i, false)})` }}
              />
            ))}
            <span className={s.brass} />
            {[...pieces, ...leaving].map((p) => (
              <span
                key={p.id}
                className={s.block}
                data-loose={leaving.includes(p) || undefined}
                data-picked={(!busy && picked && pieces[caret] === p) || undefined}
                style={
                  p.id < start.length
                    ? { transform: `translate(calc(var(--w) * ${place(p.id, false)}), 0)` }
                    : undefined
                }
                ref={(el) => {
                  if (el) els.current.set(p.id, el);
                  else els.current.delete(p.id);
                }}
              >
                <span className={s.face}>{p.digit}</span>
              </span>
            ))}
          </div>
          <span className={s.knee} aria-hidden="true">
            <i />
          </span>
          <span className={s.ledge} aria-hidden="true" />
          <input
            ref={input}
            className={s.input}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            enterKeyHint="done"
            aria-label="Six digit code"
            aria-describedby="code-help"
            aria-invalid={status === "wrong"}
            readOnly={busy}
            tabIndex={locked ? -1 : 0}
            value={value}
            onChange={(e) => change(e.target.value, e.target.selectionStart ?? LENGTH)}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onClick={onClick}
            onFocus={() => requestAnimationFrame(() => select(caret))}
          />
        </div>
        {locked && (
          <div className={s.slip} ref={slip} aria-hidden="true">
            <div className={s.blank} />
            <div className={s.print}>
              <p className={s.proof}>
                {[...value].map((d, i) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: the place is the identity here
                    key={i}
                    style={{ left: `calc(var(--w) * ${place(i, true)})` }}
                  >
                    {d}
                  </span>
                ))}
              </p>
              <p className={s.welcome}>You’re in. Welcome back.</p>
            </div>
          </div>
        )}
      </div>

      <div className={s.foot}>
        {locked ? (
          <button type="button" ref={again} className={s.plain} onClick={reset}>
            Set it again
          </button>
        ) : (
          <p id="code-help" className={s.help}>
            {status === "wrong" ? "That is not the code. Try again with" : "The demo code is"}{" "}
            <button
              type="button"
              className={s.demo}
              disabled={busy}
              aria-label={`Set the demo code ${[...code].join(" ")}`}
              onClick={() => {
                input.current?.focus();
                change(code, LENGTH);
              }}
            >
              {code.slice(0, 3)} {code.slice(3)}
            </button>
          </p>
        )}
      </div>
      <p className={s.quiet} role="status">
        {note}
      </p>
    </div>
  );
}
