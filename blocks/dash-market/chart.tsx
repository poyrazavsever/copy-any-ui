"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-market.module.css";
import { type Candle, clockTime, type Lot, perStem } from "./data";
import { Bloom } from "./flowers";

type Props = {
  lot: Lot;
  candles: Candle[];
  days: boolean;
  /** The clock is falling (or on hold), so the newest candle is still open. */
  open: boolean;
  running: boolean;
  limit: number | null;
  live: RefObject<HTMLDivElement | null>;
  line: RefObject<HTMLDivElement | null>;
};

const when = (c: Candle, days: boolean) => (days ? `${c.at} April` : clockTime(c.at));

export function Chart({ lot, candles, days, open, running, limit, live, line }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState<number | null>(null);
  const count = candles.length;
  const shift = open && !days ? 1 : 0;
  const y = (v: number) => `${((lot.hi - v) / (lot.hi - lot.lo)) * 100}%`;
  const tall = (v: number) => `${(v / (lot.hi - lot.lo)) * 100}%`;

  // A new round pushes everything one place to the left.
  const before = useRef({ id: lot.id, shift, days });
  useEffect(() => {
    const was = before.current;
    before.current = { id: lot.id, shift, days };
    if (was.id !== lot.id || was.days !== days || !shift || was.shift) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    strip.current?.animate(
      { transform: ["translateX(var(--step))", "translateX(0)"] },
      { duration: 620, easing: "cubic-bezier(.3,.9,.3,1)" },
    );
  }, [lot.id, shift, days]);

  // Another lot or another scale: the candles grow out of their middle, right to left.
  const view = `${lot.id} ${days}`;
  const seen = useRef(view);
  useEffect(() => {
    if (seen.current === view) return;
    seen.current = view;
    setLook(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    strip.current?.querySelectorAll<HTMLElement>("[data-stick]").forEach((el, i, all) => {
      el.animate(
        { transform: ["scaleY(0)", "scaleY(1)"] },
        {
          duration: 480,
          delay: (all.length - i) * 9,
          fill: "backwards",
          easing: "cubic-bezier(.2,.9,.25,1)",
        },
      );
    });
  }, [view]);

  const fits = () => {
    const box = plot.current;
    const one = strip.current?.firstElementChild as HTMLElement | null;
    return box && one ? Math.min(count, Math.floor(box.clientWidth / one.offsetWidth) - shift) : 1;
  };
  const point = (e: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    const step = (strip.current?.firstElementChild as HTMLElement | null)?.offsetWidth;
    if (!box || !step) return;
    const back = Math.floor((box.right - e.clientX) / step) - shift;
    setLook(count - 1 - Math.max(0, Math.min(fits() - 1, back)));
  };
  const keys = (e: KeyboardEvent) => {
    const now = look ?? count - 1;
    const first = count - fits();
    const to: Record<string, number | null> = {
      ArrowLeft: Math.max(first, now - 1),
      ArrowRight: Math.min(count - 1, now + 1),
      Home: first,
      End: count - 1,
      Escape: null,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    setLook(to[e.key]);
  };

  const at = look === null ? null : (candles[Math.min(look, count - 1)] ?? null);
  const slot = look === null ? 0 : count - 1 - look + shift;
  const said = at ?? candles[count - 1];
  const marks: number[] = [];
  for (let v = lot.lo; v <= lot.hi; v += lot.hi - lot.lo > 45 ? 10 : 5) marks.push(v);

  return (
    <div
      className={s.chart}
      data-days={days || undefined}
      data-running={running || undefined}
      data-look={at ? "" : undefined}
    >
      <div className={s.marks} aria-hidden="true">
        {marks.map((v) => (
          <span key={v} data-mark={v} style={{ top: y(v) }}>
            {(v / 100).toFixed(2)}
          </span>
        ))}
      </div>
      <div
        ref={plot}
        className={s.plot}
        role="slider"
        tabIndex={0}
        aria-label={days ? "Prices by day" : "Prices by round"}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={look ?? count - 1}
        aria-valuetext={`${when(said, days)}, sold at ${perStem(said.close)}, highest ${perStem(said.high)}, lowest ${perStem(said.low)}${said.mine ? `, you bought ${said.mine} stems` : ""}`}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(e) => e.pointerType === "mouse" && setLook(null)}
        onKeyDown={keys}
        onBlur={() => setLook(null)}
      >
        <div className={s.window}>
          <div ref={strip} className={s.strip}>
            {candles.map((c, i) => {
              const back = count - 1 - i + shift;
              return (
                <div
                  key={c.at}
                  className={s.candle}
                  data-up={c.close >= c.open || undefined}
                  data-breath={back < 13 || undefined}
                  data-newest={back === 0 || undefined}
                  style={{ "--back": back } as CSSProperties}
                >
                  <div data-stick className={s.stick}>
                    <i style={{ top: y(c.high), height: tall(c.high - c.low) }} />
                    <b
                      style={{
                        top: y(Math.max(c.open, c.close)),
                        height: tall(Math.abs(c.close - c.open)),
                      }}
                    />
                  </div>
                  {c.mine && !days && (
                    <span className={s.stamp} style={{ top: y(c.high) }}>
                      <Bloom id={lot.id} />
                    </span>
                  )}
                  {(days ? i % 2 === 0 : c.at % 30 === 0) && (
                    <span className={s.time}>{days ? c.at : clockTime(c.at)}</span>
                  )}
                </div>
              );
            })}
            <div
              ref={live}
              className={`${s.candle} ${s.live}`}
              style={{ "--back": 0 } as CSSProperties}
              hidden={!shift}
            >
              <div className={s.stick}>
                <i />
                <b />
              </div>
            </div>
          </div>
        </div>

        {limit !== null && (
          <div className={s.limit} style={{ top: y(limit) }}>
            <span>Buy here</span>
          </div>
        )}
        <div ref={line} className={s.price}>
          <span />
        </div>

        {at && (
          <div
            className={s.cross}
            style={{ "--back": slot, "--y": y(at.close) } as CSSProperties}
            data-side={slot > 8 ? "right" : "left"}
            aria-hidden="true"
          >
            <span className={s.crossPrice}>{perStem(at.close).slice(1)}</span>
            <i />
            <b />
            <p>
              <span>{when(at, days)}</span>
              <strong>{perStem(at.close)}</strong>
              <span>
                {perStem(at.low).slice(1)} to {perStem(at.high).slice(1)}
              </span>
              {at.mine && !days && <em>{at.mine} stems, yours</em>}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
