"use client";

import { Check, Plus } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import s from "./dash-salon-day.module.css";
import { CLOSE, clock, end, NOW, OPEN, STEP, span, stylists, type Visit } from "./data";
import { type Gap, gaps, rightNow, settle } from "./plan";

const HOURS = Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60);
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** A move that has not been dropped yet. `next` is null where the visit does not fit. */
type Draft = {
  id: string;
  by: "pointer" | "keys";
  stylist: number;
  start: number;
  next: Visit[] | null;
};

type Drag = {
  visit: Visit;
  el: HTMLElement;
  pointer: number;
  touch: boolean;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  grabX: number;
  grabY: number;
  lastX: number;
  tilt: number;
  live: boolean;
  frame: number;
  wait: number;
  draft: Draft | null;
  stop: () => void;
};

const place = (stylist: number, start: number, length: number, shown: number) =>
  ({
    "--col": stylist,
    "--phone-col": stylist === shown ? 0 : stylist - shown,
    "--at": start - OPEN,
    "--long": length,
  }) as CSSProperties;

export function Day({
  visits,
  picked,
  offer,
  shown,
  onShow,
  onPick,
  onGap,
  onMove,
}: {
  visits: Visit[];
  picked?: string;
  offer: Gap | null;
  /** The stylist whose column a phone shows. */
  shown: number;
  onShow: (stylist: number) => void;
  onPick: (id: string) => void;
  onGap: (gap: Gap) => void;
  onMove: (id: string, stylist: number, start: number) => void;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [spoken, setSpoken] = useState("");
  const layer = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLFieldSetElement>(null);
  const drag = useRef<Drag | null>(null);
  const skipClick = useRef(false);
  const shownNow = useRef(shown);
  shownNow.current = shown;

  // A finger that has lifted a visit must not scroll the page as well.
  useEffect(() => {
    const el = layer.current;
    const hold = (e: TouchEvent) => drag.current?.live && e.preventDefault();
    const quiet = (e: Event) => drag.current?.touch && e.preventDefault();
    el?.addEventListener("touchmove", hold, { passive: false });
    el?.addEventListener("contextmenu", quiet);
    return () => {
      el?.removeEventListener("touchmove", hold);
      el?.removeEventListener("contextmenu", quiet);
      drag.current?.stop();
    };
  }, []);

  /** Pixel position of a slot on the screen, and the size of one minute and one column. */
  const measure = () => {
    const box = (layer.current as HTMLDivElement).getBoundingClientRect();
    const phone = tabs.current?.offsetParent !== null;
    const gap = phone ? 0 : 12;
    const pitch = phone ? box.width : (box.width + gap) / stylists.length;
    const minute = box.height / (CLOSE - OPEN);
    return {
      phone,
      pitch,
      minute,
      box,
      width: pitch - gap,
      slot: (stylist: number, start: number) => ({
        x: box.left + (phone ? stylist - shownNow.current : stylist) * pitch,
        y: box.top + (start - OPEN) * minute,
      }),
    };
  };

  const follow = () => {
    const d = drag.current;
    if (!d?.live) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const edge = 70;
    if (d.y < edge) scrollBy(0, (d.y - edge) / 6);
    else if (d.y > innerHeight - edge) scrollBy(0, (d.y - innerHeight + edge) / 6);

    const m = measure();
    if (m.phone && tabs.current) {
      const bar = tabs.current.getBoundingClientRect();
      const over = Math.floor(((d.x - bar.left) / bar.width) * stylists.length);
      if (d.y < bar.bottom && d.y > bar.top && stylists[over] && over !== shownNow.current) {
        onShow(over);
      }
    }

    const left = d.x - d.grabX;
    const top = d.y - d.grabY;
    const home = m.slot(d.visit.stylist, d.visit.start);
    d.tilt += (Math.max(-3, Math.min(3, (d.x - d.lastX) * 0.35)) - d.tilt) * 0.18;
    d.lastX = d.x;
    d.el.style.setProperty("--dx", `${left - home.x}px`);
    d.el.style.setProperty("--dy", `${top - home.y}px`);
    d.el.style.setProperty("--tilt", calm ? "0deg" : `${d.tilt.toFixed(2)}deg`);

    const column = Math.floor((left + m.width / 2 - m.box.left) / m.pitch);
    const stylist = m.phone ? shownNow.current : Math.max(0, Math.min(stylists.length - 1, column));
    const start = OPEN + Math.round((top - m.box.top) / m.minute / STEP) * STEP;
    if (!d.draft || d.draft.stylist !== stylist || d.draft.start !== start) {
      const next = settle(visits, d.visit.id, stylist, start);
      d.draft = { id: d.visit.id, by: "pointer", stylist, start, next };
      setDraft(d.draft);
    }
    d.frame = requestAnimationFrame(follow);
  };

  const release = (keep: boolean) => {
    const d = drag.current;
    if (!d) return;
    d.stop();
    if (!d.live) return;
    skipClick.current = true;
    setTimeout(() => {
      skipClick.current = false;
    }, 60);

    const landed = keep ? d.draft?.next?.find((v) => v.id === d.visit.id) : undefined;
    const target = landed ?? d.visit;
    d.el.dataset.still = "";
    d.el.dataset.landing = "";
    flushSync(() => {
      setDraft(null);
      if (keep && d.draft) onMove(d.visit.id, d.draft.stylist, d.draft.start);
    });
    for (const name of ["--dx", "--dy", "--tilt"]) d.el.style.removeProperty(name);
    shownNow.current = landed ? landed.stylist : shownNow.current;
    const to = measure().slot(target.stylist, target.start);
    // Settle the new slot without its own transition, then glide in from where the hand let go.
    void d.el.offsetWidth;
    delete d.el.dataset.still;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glide = d.el.animate(
      [
        {
          transform: `translate(${d.x - d.grabX - to.x}px, ${d.y - d.grabY - to.y}px) rotate(${d.tilt}deg)`,
        },
        { transform: "none" },
      ],
      { duration: calm ? 0 : 340, easing: EASE },
    );
    const settled = () => delete d.el.dataset.landing;
    glide.finished.then(settled, settled);
  };

  const press = (e: PointerEvent<HTMLButtonElement>, visit: Visit) => {
    if (visit.status !== "booked" || e.button !== 0 || drag.current || draft) return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const touch = e.pointerType === "touch";

    const lift = () => {
      const d = drag.current;
      if (!d || d.live) return;
      for (const a of d.el.getAnimations()) if (!(a instanceof CSSTransition)) a.cancel();
      d.live = true;
      d.lastX = d.x;
      follow();
    };
    const go = (event: globalThis.PointerEvent) => {
      const d = drag.current;
      if (!d || event.pointerId !== d.pointer) return;
      d.x = event.clientX;
      d.y = event.clientY;
      if (d.live) return;
      const far = Math.hypot(d.x - d.fromX, d.y - d.fromY);
      if (touch) far > 10 && d.stop();
      else if (far > 4) lift();
    };
    const up = (event: globalThis.PointerEvent) =>
      event.pointerId === drag.current?.pointer && release(true);
    const lost = (event: globalThis.PointerEvent) =>
      event.pointerId === drag.current?.pointer && release(false);
    const key = (event: globalThis.KeyboardEvent) => event.key === "Escape" && release(false);

    drag.current = {
      visit,
      el,
      pointer: e.pointerId,
      touch,
      x: e.clientX,
      y: e.clientY,
      fromX: e.clientX,
      fromY: e.clientY,
      grabX: e.clientX - box.left,
      grabY: e.clientY - box.top,
      lastX: e.clientX,
      tilt: 0,
      live: false,
      frame: 0,
      wait: touch ? window.setTimeout(lift, 260) : 0,
      draft: null,
      stop: () => {
        const d = drag.current;
        if (d) {
          cancelAnimationFrame(d.frame);
          clearTimeout(d.wait);
        }
        drag.current = null;
        removeEventListener("pointermove", go);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", lost);
        removeEventListener("keydown", key);
      },
    };
    addEventListener("pointermove", go);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", lost);
    addEventListener("keydown", key);
  };

  const steer = (e: KeyboardEvent<HTMLButtonElement>, visit: Visit) => {
    if (visit.status !== "booked" || drag.current) return;
    const mine = draft?.id === visit.id ? draft : null;
    if (!mine) {
      if (e.key !== " ") return;
      e.preventDefault();
      setDraft({
        id: visit.id,
        by: "keys",
        stylist: visit.stylist,
        start: visit.start,
        next: visits,
      });
      setSpoken(`${visit.name} lifted at ${clock(visit.start)}. Arrow keys move, Enter drops.`);
      return;
    }
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setDraft(null);
      setSpoken("");
      onMove(visit.id, mine.stylist, mine.start);
      return;
    }
    if (e.key === "Escape") {
      setDraft(null);
      onShow(visit.stylist);
      setSpoken(`${visit.name} is back at ${clock(visit.start)}.`);
      return;
    }
    const down = { ArrowUp: -STEP, ArrowDown: STEP }[e.key] ?? 0;
    const across = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
    if (!down && !across) return;
    e.preventDefault();
    const stylist = mine.stylist + across;
    if (!stylists[stylist]) return;
    const next = settle(visits, visit.id, stylist, mine.start + down);
    const landed = next?.find((v) => v.id === visit.id);
    if (!next || !landed) {
      setSpoken(`${stylists[stylist].name} has no room for this visit.`);
      return;
    }
    setDraft({ id: visit.id, by: "keys", stylist, start: landed.start, next });
    onShow(stylist);
    setSpoken(`${stylists[stylist].name}, ${clock(landed.start)}`);
  };

  const list = draft?.next ?? visits;
  const target = draft?.by === "pointer" ? draft.next?.find((v) => v.id === draft.id) : undefined;
  const now = stylists.map((_, i) => rightNow(visits, i));

  return (
    <>
      <div className={s.heads}>
        {stylists.map((who, i) => (
          <div key={who.name}>
            <h2>{who.name}</h2>
            <p data-free={!now[i].busy}>
              {now[i].busy ? "Busy" : "Free now"} until {clock(now[i].until)}
            </p>
          </div>
        ))}
      </div>
      <fieldset ref={tabs} className={s.tabs} aria-label="Stylist">
        {stylists.map((who, i) => (
          <button key={who.name} type="button" aria-pressed={shown === i} onClick={() => onShow(i)}>
            {who.name}
            <small>
              {now[i].busy ? "to" : "free to"} {clock(now[i].until)}
            </small>
          </button>
        ))}
      </fieldset>

      <div className={s.board}>
        <div className={s.hours} aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h} style={{ "--at": h - OPEN } as CSSProperties}>
              {clock(h)}
            </span>
          ))}
        </div>
        <p className={s.clock} style={{ "--at": NOW - OPEN } as CSSProperties}>
          <span className={s.hidden}>The time is </span>
          {clock(NOW)}
        </p>

        <div ref={layer} className={s.layer} data-moving={draft !== null}>
          {stylists.map((who, i) => (
            <div key={who.name} className={s.column}>
              <div
                className={s.spent}
                style={place(i, who.from, NOW - who.from, shown)}
                data-away={i !== shown}
              />
              <div
                className={s.open}
                style={place(i, NOW, who.to - NOW, shown)}
                data-away={i !== shown}
              />
              {who.from > OPEN && (
                <p
                  className={s.off}
                  style={place(i, OPEN, who.from - OPEN, shown)}
                  data-away={i !== shown}
                >
                  In at {clock(who.from)}
                </p>
              )}
              {who.to < CLOSE && (
                <p
                  className={s.off}
                  style={place(i, who.to, CLOSE - who.to, shown)}
                  data-away={i !== shown}
                >
                  Home at {clock(who.to)}
                </p>
              )}
            </div>
          ))}
          <div className={s.lines} aria-hidden="true" />
          <div
            className={s.nowLine}
            aria-hidden="true"
            style={{ "--at": NOW - OPEN } as CSSProperties}
          />

          {gaps(visits).map((g) => (
            <button
              key={`${g.stylist}-${g.start}`}
              type="button"
              className={s.gap}
              data-away={g.stylist !== shown}
              style={place(g.stylist, g.start, g.length, shown)}
              aria-label={`${span(g.length)} free with ${stylists[g.stylist].name} at ${clock(g.start)}, add a walk-in`}
              onClick={() => onGap(g)}
            >
              <span>
                <Plus aria-hidden />
                {span(g.length)} free
              </span>
            </button>
          ))}

          {list.map((v) => {
            const held = draft?.id === v.id;
            const home = held && draft.by === "pointer" ? visits.find((x) => x.id === v.id) : v;
            const { stylist, start } = home ?? v;
            const style = place(stylist, start, v.length, shown);
            if (v.kind === "break") {
              return (
                <p
                  key={v.id}
                  className={s.lunch}
                  data-status={v.status}
                  data-away={v.stylist !== shown}
                  style={style}
                >
                  Lunch
                </p>
              );
            }
            const state =
              v.status === "done"
                ? "paid"
                : v.status === "chair"
                  ? "in the chair"
                  : v.here
                    ? "waiting here"
                    : "booked";
            return (
              <button
                key={v.id}
                type="button"
                className={s.visit}
                data-kind={v.kind}
                data-status={v.status}
                data-short={v.length < 45}
                data-tight={v.length <= 45}
                data-held={held ? draft.by : undefined}
                data-away={v.stylist !== shown && !held}
                aria-current={picked === v.id ? "true" : undefined}
                aria-label={`${v.name}, ${v.service}, ${clock(v.start)} to ${clock(end(v))} with ${stylists[v.stylist].name}, ${state}`}
                aria-describedby={v.status === "booked" ? "salon-day-keys" : undefined}
                style={
                  {
                    ...style,
                    "--spent": v.status === "chair" ? NOW - v.start : 0,
                  } as CSSProperties
                }
                onPointerDown={(e) => press(e, v)}
                onKeyDown={(e) => steer(e, v)}
                onKeyUp={(e) => e.key === " " && v.status === "booked" && e.preventDefault()}
                onBlur={() => draft?.by === "keys" && held && setDraft(null)}
                onClick={() => !skipClick.current && onPick(v.id)}
              >
                <span className={s.who}>
                  <b>{v.name}</b>
                  {v.status === "done" && <Check aria-hidden />}
                  <time>{clock(v.start)}</time>
                </span>
                {v.length >= 45 && (
                  <span className={s.what}>
                    <time>{clock(v.start)}</time>
                    {v.service}
                    {v.here && v.status === "booked" && ", waiting"}
                  </span>
                )}
              </button>
            );
          })}

          {target && (
            <div
              className={s.ghost}
              aria-hidden="true"
              style={place(target.stylist, target.start, target.length, shown)}
            >
              {clock(target.start)}
            </div>
          )}
          {draft?.by === "pointer" && !draft.next && (
            <p className={s.full} style={place(draft.stylist, NOW, 30, shown)}>
              No room here today
            </p>
          )}
          {offer && !draft && (
            <div
              className={`${s.ghost} ${s.offer}`}
              aria-hidden="true"
              data-away={offer.stylist !== shown}
              style={place(offer.stylist, offer.start, offer.length, shown)}
            >
              {clock(offer.start)} walk-in
            </div>
          )}
        </div>
      </div>
      <p id="salon-day-keys" className={s.hidden}>
        Press Space to lift the visit, arrow keys to move it, Enter to drop it, Escape to put it
        back.
      </p>
      <p className={s.hidden} role="status">
        {spoken}
      </p>
    </>
  );
}
