"use client";

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Art } from "./art";
import { contact, pounds, type Service, weeksText } from "./services";
import s from "./services-rows.module.css";

/**
 * One row is always open. The colour is a single band behind all rows: its front edge runs ahead to
 * the new row, its back edge follows with the duration and curve of the rows themselves.
 */
export function ServiceRows({ services }: { services: Service[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  /** The outer box holds the lower edge of the band, the fill inside it the upper edge. */
  const band = useRef<HTMLLIElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const heads = useRef<(HTMLButtonElement | null)[]>([]);
  const bodies = useRef<(HTMLDivElement | null)[]>([]);
  const current = useRef(0);

  /** Where row i will be once everything has come to rest. */
  const rest = useCallback((i: number) => {
    const height = (el: HTMLElement | null | undefined) => el?.getBoundingClientRect().height ?? 0;
    const top = heads.current.slice(0, i).reduce((sum, el) => sum + height(el), 0);
    return { top, height: height(heads.current[i]) + height(bodies.current[i]) };
  }, []);

  const place = useCallback(
    (i: number, slide: boolean) => {
      const lower = band.current;
      const upper = fill.current;
      if (!lower || !upper) return;
      const to = rest(i);
      const edges = [lower, upper];
      lower.dataset.going = to.top >= Number.parseFloat(upper.style.top || "0") ? "down" : "up";
      if (!slide) for (const el of edges) el.style.transition = "none";
      lower.style.height = `${to.top + to.height}px`;
      upper.style.top = `${to.top}px`;
      if (!slide) {
        lower.getBoundingClientRect();
        for (const el of edges) el.style.transition = "";
      }
    },
    [rest],
  );

  // In the same frame as the rows, so both start together.
  useLayoutEffect(() => place(open, true), [open, place]);

  // Text wraps differently at another width: the band follows at once, without a slide.
  useEffect(() => {
    const sizes = new ResizeObserver(() => {
      place(current.current, false);
      list.current?.setAttribute("data-ready", "");
    });
    for (const el of [...heads.current, ...bodies.current]) if (el) sizes.observe(el);
    return () => sizes.disconnect();
  }, [place]);

  const show = (i: number) => {
    if (i === current.current) return;
    current.current = i;
    setOpen(i);

    // The row above closes, which can carry the new one out of sight on a phone.
    const box = list.current?.getBoundingClientRect();
    if (!box) return;
    const to = rest(i);
    const top = box.top + to.top;
    const air = 16;
    const over = top + to.height + air - window.innerHeight;
    const by = top < air ? top - air : over > 0 ? Math.min(over, top - air) : 0;
    if (Math.abs(by) < 1) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: by, behavior: calm ? "instant" : "smooth" });
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = services.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    heads.current[to]?.focus();
  };

  return (
    <ul className={s.list} ref={list}>
      <li className={s.band} ref={band} role="presentation" aria-hidden="true">
        <span className={s.fill} ref={fill} />
      </li>
      {services.map((v, i) => (
        <li key={v.id} className={s.row} data-open={i === open || undefined}>
          <h3 className={s.title}>
            <button
              type="button"
              className={s.head}
              ref={(el) => {
                heads.current[i] = el;
              }}
              id={`${id}-${v.id}-head`}
              aria-expanded={i === open}
              aria-disabled={i === open || undefined}
              aria-controls={`${id}-${v.id}`}
              onClick={() => show(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className={s.name}>{v.name}</span>
              <span className={s.hint} aria-hidden="true">
                {weeksText(v.weeks)}, from {pounds(v.from)}
              </span>
              <span className={s.plus} aria-hidden="true" />
            </button>
          </h3>
          <div id={`${id}-${v.id}`} className={s.panel}>
            <div className={s.clip}>
              <div
                className={s.body}
                ref={(el) => {
                  bodies.current[i] = el;
                }}
              >
                <p className={s.text}>{v.text}</p>
                <Art name={v.id} />
                <ul className={s.gets} aria-label="What you get">
                  {v.gets.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
                <dl className={s.facts}>
                  <div>
                    <dt>Time</dt>
                    <dd>{weeksText(v.weeks)}</dd>
                  </div>
                  <div>
                    <dt>Price</dt>
                    <dd>from {pounds(v.from)}</dd>
                  </div>
                </dl>
                <a
                  className={s.ask}
                  href={`mailto:${contact}?subject=${encodeURIComponent(v.name)}`}
                >
                  Ask about {v.name.toLowerCase()}
                </a>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
