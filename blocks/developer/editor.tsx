"use client";

import { Check, Copy } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./developer.module.css";
import { diff, samples, type Token, tokenize } from "./samples";

const sources = samples.map((x) => tokenize(x.code, x.keywords));
const TYPE_SPEED = 175; // characters per second
const DROP_TIME = 0.32; // seconds to clear what the next language does not share

type Frame = { tokens: Token[]; caret: number };

function useTypist(index: number) {
  const [frame, setFrame] = useState<Frame>({ tokens: [], caret: -1 });
  const [done, setDone] = useState(false);
  const shown = useRef<Token[]>([]);

  useEffect(() => {
    const target = sources[index] ?? [];
    const show = (tokens: Token[], caret: number) => {
      shown.current = tokens;
      setFrame({ tokens, caret });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(target, -1);
      setDone(true);
      return;
    }

    // Diff against what is on screen right now, so switching mid-word simply carries on from there.
    const edits = diff(shown.current, target);
    const dropped = edits.some((e) => e.op === "drop");
    const total = edits.reduce((n, e) => n + (e.op === "add" ? e.text.length : 0), 0);
    const wait = shown.current.length ? 0.12 : 0.35;
    const dropFor = dropped ? DROP_TIME : 0;
    let start = 0;
    let raf = 0;
    setDone(false);

    const tick = (now: number) => {
      start ||= now;
      const t = (now - start) / 1000 - wait;
      const left = dropped ? 1 - Math.min(1, Math.max(0, t / dropFor)) : 0;
      let budget = Math.max(0, Math.floor((t - dropFor) * TYPE_SPEED));
      const finished = budget >= total && left === 0;
      const tokens: Token[] = [];
      let caret = -1;
      for (const { op, text, kind } of edits) {
        if (op === "keep") tokens.push({ text, kind });
        else if (op === "drop") {
          const n = Math.ceil(text.length * left);
          if (n) tokens.push({ text: text.slice(0, n), kind });
        } else if (budget > 0) {
          const n = Math.min(budget, text.length);
          budget -= n;
          tokens.push({ text: text.slice(0, n), kind });
          caret = tokens.length - 1;
        }
      }
      if (finished) {
        show(target, target.length - 1);
        setDone(true);
        return;
      }
      show(tokens, caret);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [index]);

  return { ...frame, done };
}

function CopyButton({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }, [code]);

  return (
    <button type="button" className={s.copyBtn} onClick={copy}>
      {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span aria-live="polite">
        {{ idle: "Copy", copied: "Copied", failed: "Can’t copy" }[state]}
      </span>
    </button>
  );
}

/** What the call returns: a shipping label that slides out from under the window. */
function Label({ out }: { out: boolean }) {
  return (
    <div className={s.label} data-out={out || undefined}>
      <p className={s.route}>
        Porto <br />
        to Bergen
      </p>
      <span className={s.bars} aria-hidden="true" />
      <p className={s.tracking}>KB 4471 902</p>
      <p className={s.meta}>
        <span>Arrives Friday</span>
        <span>€12.40</span>
      </p>
    </div>
  );
}

export function Editor() {
  const [index, setIndex] = useState(0);
  const { tokens, caret, done } = useTypist(index);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sample = samples[index] ?? samples[0];
  if (!sample) return null;
  const lines = tokens.reduce((n, t) => n + (t.text === "\n" ? 1 : 0), 1);

  const onKey = (e: KeyboardEvent) => {
    const n = samples.length;
    const next = {
      ArrowDown: (index + 1) % n,
      ArrowRight: (index + 1) % n,
      ArrowUp: (index + n - 1) % n,
      ArrowLeft: (index + n - 1) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={s.stage}>
      <div className={s.tilt}>
        <Label out={done} />
        <div className={s.window}>
          <div className={s.bar}>
            <span className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <CopyButton code={sample.code} />
          </div>
          <div className={s.side}>
            <p className={s.folder} aria-hidden="true">
              examples
            </p>
            <div role="tablist" aria-label="Language" className={s.files} onKeyDown={onKey}>
              <span
                className={s.marker}
                style={{ "--i": index } as React.CSSProperties}
                aria-hidden="true"
              />
              {samples.map((x, i) => (
                <button
                  key={x.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`lang-${x.id}`}
                  aria-label={x.name}
                  aria-selected={i === index}
                  aria-controls="dev-code"
                  tabIndex={i === index ? 0 : -1}
                  className={s.file}
                  onClick={() => setIndex(i)}
                >
                  {x.file}
                </button>
              ))}
            </div>
          </div>
          <div
            role="tabpanel"
            id="dev-code"
            aria-labelledby={`lang-${sample.id}`}
            className={s.code}
          >
            <pre className={s.srOnly}>{sample.code}</pre>
            <div className={s.gutter} aria-hidden="true">
              {Array.from({ length: lines }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: line numbers are their index
                <span key={i}>{i + 1}</span>
              ))}
            </div>
            <pre className={s.pre} aria-hidden="true">
              {tokens.map((t, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: tokens have no identity between frames
                <span key={i} data-k={t.kind}>
                  {t.text}
                  {i === caret && <i className={s.caret} data-idle={done || undefined} />}
                </span>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
