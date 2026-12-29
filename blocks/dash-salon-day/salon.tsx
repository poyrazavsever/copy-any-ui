"use client";

import { Undo2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-salon-day.module.css";
import {
  clock,
  due,
  end,
  firstDay,
  NOW,
  pounds,
  type ServiceId,
  services,
  span,
  stylists,
  type Visit,
} from "./data";
import { Day } from "./day";
import { type Gap, settle, totals } from "./plan";
import { VisitPanel } from "./visit-panel";
import { WalkIn } from "./walk-in";

type Message = { text: string; before?: Visit[] };
type Side = { show: "visit"; id: string } | { show: "walk-in"; gap?: Gap };

const first = (name: string) => name.split(" ")[0];
const list = new Intl.ListFormat("en-GB");

/** Who has to be told that their time changed, besides the visit that was moved. */
function toTell(before: Visit[], after: Visit[], id: string) {
  const others = after.filter(
    (v) =>
      v.id !== id && v.kind !== "break" && before.find((b) => b.id === v.id)?.start !== v.start,
  );
  if (!others.length) return "";
  return ` Also tell ${list.format(others.map((v) => `${first(v.name)}, now ${clock(v.start)}`))}.`;
}

export function Salon() {
  const [visits, setVisits] = useState(firstDay);
  const [side, setSide] = useState<Side>({ show: "visit", id: "a4" });
  const [offer, setOffer] = useState<Gap | null>(null);
  const [shown, setShown] = useState(0);
  const [message, setMessage] = useState<Message | null>(null);
  const [held, setHeld] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const day = useRef<HTMLElement>(null);
  const added = useRef(0);

  const sum = totals(visits);
  const picked =
    side.show === "visit"
      ? (visits.find((v) => v.id === side.id) ?? visits.find((v) => v.status === "chair"))
      : undefined;

  useEffect(() => {
    if (!message || held) return;
    const timer = setTimeout(() => setMessage(null), 10000);
    return () => clearTimeout(timer);
  }, [message, held]);

  const glide = (el: HTMLElement | null) => {
    if (!matchMedia("(max-width: 1100px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      el?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }),
    );
  };

  const openVisit = (id: string) => {
    setSide({ show: "visit", id });
    setOffer(null);
    glide(panel.current);
  };

  const openWalkIn = (gap?: Gap) => {
    setSide({ show: "walk-in", gap });
    glide(panel.current);
  };

  const change = (next: Visit[], text: string) => {
    setMessage({ text, before: visits });
    setVisits(next);
  };

  /** Notes, extras and the way of paying change in place, without a message. */
  const edit = (id: string, part: Partial<Visit>) => {
    setMessage(null);
    setVisits((all) => all.map((v) => (v.id === id ? { ...v, ...part } : v)));
  };

  const move = (id: string, stylist: number, start: number) => {
    const old = visits.find((v) => v.id === id);
    const next = settle(visits, id, stylist, start);
    const now = next?.find((v) => v.id === id);
    if (!old || !next || !now) {
      setMessage({ text: `${stylists[stylist].name} has no room for that visit today.` });
      return;
    }
    if (now.start === old.start && now.stylist === old.stylist) return;
    setSide({ show: "visit", id });
    setOffer(null);
    setShown(stylist);
    change(
      next,
      `${old.name} is now with ${stylists[stylist].name} at ${clock(now.start)}.${toTell(visits, next, id)}`,
    );
  };

  /** Paying ends the visit, so the rest of the slot is free again. */
  const checkOut = (v: Visit) =>
    change(
      visits.map((x) =>
        x.id === v.id ? { ...x, status: "done", length: Math.min(x.length, NOW - x.start) } : x,
      ),
      `${pounds(due(v))} from ${first(v.name)} by ${v.method}.${
        end(v) - NOW >= 15
          ? ` ${stylists[v.stylist].name} is free ${span(end(v) - NOW)} early.`
          : ""
      }`,
    );

  const cancel = (v: Visit) => {
    change(
      visits.filter((x) => x.id !== v.id),
      `${v.name} is off the list. ${span(v.length)} at ${clock(v.start)} is free again.`,
    );
    openWalkIn();
  };

  const book = (service: ServiceId, gap: Gap, name: string) => {
    const { name: title, kind, length, price } = services[service];
    added.current += 1;
    const id = `w${added.current}`;
    change(
      [
        ...visits,
        {
          id,
          stylist: gap.stylist,
          start: gap.start,
          length,
          name: name.trim() || "Walk-in",
          service: title,
          kind,
          price,
          status: "booked",
          note: "Walked in at 13:20.",
          extras: [],
          method: "card",
          here: true,
        },
      ],
      `${name.trim() || "Walk-in"} is with ${stylists[gap.stylist].name} at ${clock(gap.start)}.`,
    );
    setShown(gap.stylist);
    openVisit(id);
  };

  return (
    <>
      <header className={s.top}>
        <div className={s.title}>
          <h1>Who is in the chair</h1>
          <p>Nettle Row Hair, Friday 5 February</p>
        </div>
        <dl className={s.totals}>
          <div>
            <dt>
              In the till, {sum.paid} of {sum.visits} paid
            </dt>
            <dd>{pounds(sum.till)}</dd>
          </div>
          <div>
            <dt>Still to come</dt>
            <dd>{pounds(sum.open)}</dd>
          </div>
          <div>
            <dt>Free to sell</dt>
            <dd>{span(sum.free)}</dd>
          </div>
        </dl>
        <button type="button" className={s.walk} onClick={() => openWalkIn()}>
          Walk-in
        </button>
      </header>

      <section ref={day} className={s.day} aria-label="Today by stylist">
        <Day
          visits={visits}
          picked={picked?.id}
          offer={side.show === "walk-in" ? offer : null}
          shown={shown}
          onShow={setShown}
          onPick={openVisit}
          onGap={openWalkIn}
          onMove={move}
        />
        {/* biome-ignore lint/a11y/noStaticElementInteractions: resting on the message only keeps it open */}
        <div
          className={s.message}
          data-open={message !== null}
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <p role="status">{message?.text}</p>
          {message?.before && (
            <button
              type="button"
              onClick={() => {
                if (message.before) setVisits(message.before);
                setMessage(null);
                setHeld(false);
              }}
            >
              <Undo2 aria-hidden /> Undo
            </button>
          )}
          {message && (
            <button
              type="button"
              aria-label="Close message"
              onClick={() => {
                setMessage(null);
                setHeld(false);
              }}
            >
              <X aria-hidden />
            </button>
          )}
        </div>
      </section>

      <aside ref={panel} className={s.side} aria-label={picked ? "Visit" : "Walk-in"}>
        {picked ? (
          <VisitPanel
            key={picked.id}
            visit={picked}
            onEdit={(part) => edit(picked.id, part)}
            onMove={(stylist, start) => move(picked.id, stylist, start)}
            onCheckOut={() => checkOut(picked)}
            onCancel={() => cancel(picked)}
          />
        ) : (
          <WalkIn
            key={
              side.show === "walk-in" && side.gap ? `${side.gap.stylist}-${side.gap.start}` : "any"
            }
            visits={visits}
            wish={side.show === "walk-in" ? side.gap : undefined}
            onOffer={setOffer}
            onBook={book}
          />
        )}
        <button type="button" className={s.back} onClick={() => glide(day.current)}>
          Back to the day
        </button>
      </aside>
    </>
  );
}
