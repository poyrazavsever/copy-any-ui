"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Customer } from "./customers";
import { isCalm, stop, swap } from "./motion";
import { Quote } from "./quote";
import s from "./quotes-stage.module.css";
import { Shape } from "./shape";

/** How long one quote stays before the next one follows by itself. */
const stay = 9000;

const steps: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

export function Stage({ customers }: { customers: Customer[] }) {
  const count = customers.length;
  const [view, setView] = useState({ at: 0, forward: true });
  const [playing, setPlaying] = useState(true);
  const [reading, setReading] = useState(false);
  const [away, setAway] = useState(true);
  const [said, setSaid] = useState("");

  const stage = useRef<HTMLDivElement>(null);
  const quotes = useRef<(HTMLElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const clock = useRef<Animation | null>(null);
  const shown = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const active = customers[view.at];
  const held = reading || away;

  /** Somebody chose a quote: show it and leave the pace to them. */
  function choose(at: number, forward = at > view.at) {
    setPlaying(false);
    if (at !== view.at) setView({ at, forward });
  }

  function turn(by: number) {
    const at = (view.at + by + count) % count;
    choose(at, by > 0);
    setSaid(`${customers[at].name}, ${at + 1} of ${count}`);
    return at;
  }

  useLayoutEffect(() => {
    const from = quotes.current[shown.current];
    const to = quotes.current[view.at];
    if (from && to && from !== to) swap(from, to, view.forward);
    shown.current = view.at;
  }, [view]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (isCalm()) setPlaying(false);
    let onScreen = false;
    const look = () => setAway(!onScreen || document.hidden);
    const seen = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        look();
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    document.addEventListener("visibilitychange", look);

    let width = el.clientWidth;
    const size = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      for (const quote of quotes.current) if (quote) stop(quote);
    });
    size.observe(el);
    return () => {
      seen.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", look);
    };
  }, []);

  // The line over the speaker's name is the clock: when it is full, the next one speaks.
  useEffect(() => {
    const bar = tabs.current[view.at]?.querySelector("[data-bar]");
    if (!playing || !bar) return;
    const start = isCalm() ? "scaleX(1)" : "scaleX(0)";
    const run = bar.animate([{ transform: start }, { transform: "scaleX(1)" }], stay);
    run.pause();
    run.onfinish = () => setView({ at: (view.at + 1) % count, forward: true });
    clock.current = run;
    return () => {
      run.onfinish = null;
      run.cancel();
      clock.current = null;
    };
  }, [playing, view, count]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new clock has to learn whether it is held
  useEffect(() => {
    if (held) clock.current?.pause();
    else clock.current?.play();
  }, [held, playing, view]);

  function onTabKey(event: KeyboardEvent) {
    const by = steps[event.key];
    const end = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : -1;
    if (!by && end < 0) return;
    event.preventDefault();
    const at = by ? (view.at + by + count) % count : end;
    choose(at, by ? by > 0 : undefined);
    tabs.current[at]?.focus();
  }

  function onQuoteKey(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    turn(steps[event.key]);
  }

  function onUp(event: PointerEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const x = event.clientX - from.x;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(event.clientY - from.y) * 1.3) {
      turn(x < 0 ? 1 : -1);
    }
  }

  const hold = {
    onPointerEnter: (event: PointerEvent) => event.pointerType === "mouse" && setReading(true),
    onPointerLeave: () => setReading(false),
    onFocus: () => setReading(true),
    onBlur: () => setReading(false),
  };

  return (
    <div ref={stage} className={s.stage}>
      {/* biome-ignore lint/a11y/useSemanticElements: a group of one quote and its keys, not a form */}
      <div
        className={s.quotes}
        role="group"
        aria-label="Customer quote"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys turn the quotes from here
        tabIndex={0}
        {...hold}
        onKeyDown={onQuoteKey}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse") return;
          setPlaying(false);
          touch.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={onUp}
        onPointerCancel={() => {
          touch.current = null;
        }}
      >
        {customers.map((customer, at) => (
          <div
            key={customer.id}
            id={`quotes-stage-${customer.id}`}
            ref={(el) => {
              quotes.current[at] = el;
            }}
            className={s.quote}
            role="tabpanel"
            aria-labelledby={`quotes-stage-tab-${customer.id}`}
            data-on={at === view.at || undefined}
          >
            <blockquote>
              <Quote quote={customer.quote} />
            </blockquote>
          </div>
        ))}
      </div>

      {/* On phones the name stands here; the tabs below only show the shapes. */}
      <p className={s.speaker} aria-hidden="true">
        <b>{active.name}</b>
        <span>
          {active.job}, {active.town}
        </span>
      </p>

      <div
        className={s.voices}
        role="tablist"
        aria-label="Customers"
        {...hold}
        onKeyDown={onTabKey}
      >
        {customers.map((customer, at) => (
          <button
            key={customer.id}
            id={`quotes-stage-tab-${customer.id}`}
            ref={(el) => {
              tabs.current[at] = el;
            }}
            type="button"
            role="tab"
            className={s.voice}
            aria-selected={at === view.at}
            aria-controls={`quotes-stage-${customer.id}`}
            tabIndex={at === view.at ? 0 : -1}
            onClick={() => choose(at)}
          >
            <i className={s.bar} data-bar="" data-clock={playing || undefined} />
            <Shape name={customer.shape} initials={customer.initials} />
            <span className={s.who}>
              <b>{customer.name}</b>
              <span>
                {customer.job}, <span className={s.town}>{customer.town}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className={s.controls}>
        <button type="button" aria-label="Previous quote" onClick={() => turn(-1)}>
          <ArrowLeft aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next quote" onClick={() => turn(1)}>
          <ArrowRight aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={playing ? "Pause the quotes" : "Play the quotes"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
      </div>
      <p className={s.hidden} role="status">
        {said}
      </p>
    </div>
  );
}
