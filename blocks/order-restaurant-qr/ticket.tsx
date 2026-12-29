"use client";

import { ArrowDown, X } from "lucide-react";
import { type Ref, useLayoutEffect, useRef } from "react";
import { dishes, GUESTS, type Line, ME, plates, pounds, sum } from "./order";
import s from "./order-restaurant-qr.module.css";
import { Pay } from "./pay";

type Props = {
  ref: Ref<HTMLElement>;
  lines: Line[];
  onRemove: (id: number) => void;
  onStart: (ids: number[]) => void;
  onCook: (ids: number[]) => void;
};

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Ticket({ ref, lines, onRemove, onStart, onCook }: Props) {
  const zone = useRef<HTMLUListElement>(null);
  const pass = useRef<HTMLButtonElement>(null);
  const below = useRef<HTMLDivElement>(null);
  const passAt = useRef<number | null>(null);

  const waiting = lines.filter((l) => l.stage === "draft" || l.stage === "sending");
  const drafts = waiting.filter((l) => l.stage === "draft");
  const cooking = lines.filter((l) => l.stage === "sending" || l.stage === "kitchen");
  const out = lines.filter((l) => l.stage === "way" || l.stage === "table");

  // The dishes have left the upper list: let the pass glide up into their place.
  useLayoutEffect(() => {
    const before = passAt.current;
    if (before === null || !below.current || lines.some((l) => l.stage === "sending")) return;
    passAt.current = null;
    const by = before - below.current.offsetTop;
    if (by && !calm()) {
      below.current.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], {
        duration: 520,
        easing: "cubic-bezier(.3,.9,.25,1)",
      });
    }
  }, [lines]);

  const send = async () => {
    if (!drafts.length || !zone.current) return;
    const ids = drafts.map((l) => l.id);
    const slips = ids.flatMap((id) => {
      const el = zone.current?.querySelector<HTMLElement>(`[data-line="${id}"]`);
      return el ? [el] : [];
    });
    onStart(ids);
    if (!calm()) {
      const edge = zone.current.getBoundingClientRect().bottom;
      // The slip nearest to the pass goes first, the others follow at the same pace.
      const runs = slips.reverse().map((el, i) => {
        const way = edge - el.getBoundingClientRect().top + 8;
        return el.animate([{ transform: "none" }, { transform: `translateY(${way}px)` }], {
          duration: 380 + way * 0.9,
          delay: i * 90,
          easing: "cubic-bezier(.55,0,.3,1)",
          fill: "forwards",
        }).finished;
      });
      await Promise.allSettled(runs);
      passAt.current = below.current?.offsetTop ?? null;
    }
    onCook(ids);
  };

  return (
    <aside className={s.order} id="order" ref={ref} aria-labelledby="order-title">
      <div className={s.scroll}>
        <div className={s.orderHead}>
          <h2 id="order-title">Your order</h2>
          <ul aria-label="Ordering together">
            {GUESTS.map((g, i) => (
              <li key={g}>
                <i aria-hidden="true">{g[0]}</i>
                {i === ME ? "You" : g}
              </li>
            ))}
          </ul>
        </div>

        <ul className={s.waiting} ref={zone} aria-label="Not sent yet">
          {waiting.map((l) => (
            <Slip key={l.id} line={l} onRemove={onRemove} />
          ))}
          {!waiting.length && <li className={s.none}>Nothing waiting. Still hungry?</li>}
        </ul>

        <div className={s.below} ref={below}>
          <button
            type="button"
            ref={pass}
            className={s.pass}
            aria-disabled={!drafts.length}
            onClick={send}
          >
            {drafts.length ? (
              <>
                <span>
                  <strong>Send {dishes(plates(drafts))}</strong>
                  {cooking.length
                    ? `${dishes(plates(cooking))} already in the kitchen`
                    : "Under the pass, to the kitchen"}
                </span>
                <b>{pounds(sum(drafts))}</b>
                <ArrowDown aria-hidden="true" />
              </>
            ) : (
              <span>
                <strong>
                  {cooking.length
                    ? `${dishes(plates(cooking))} in the kitchen`
                    : "The pass is clear"}
                </strong>
                {cooking.length ? "They come out right below" : "Add a dish and send it from here"}
              </span>
            )}
          </button>
          <ul className={s.out} aria-label="Sent">
            {out.map((l) => (
              <Slip key={l.id} line={l} />
            ))}
          </ul>
        </div>
      </div>
      <Pay lines={lines} />
    </aside>
  );
}

function Slip({ line, onRemove }: { line: Line; onRemove?: (id: number) => void }) {
  const who = line.owner === "table" ? "Shared" : GUESTS[line.owner];
  const status =
    line.stage === "way" ? "On its way" : line.stage === "table" ? "On the table" : line.detail;
  return (
    <li className={s.slot} data-stage={line.stage}>
      <div className={s.hold}>
        <div className={s.slip} data-line={line.id}>
          <i role="img" aria-label={line.owner === ME ? "Yours" : who}>
            {line.owner === "table" ? "All" : who[0]}
          </i>
          <p>
            <strong>
              {line.count > 1 && `${line.count} × `}
              {line.name}
            </strong>
            {status && <span>{status}</span>}
          </p>
          <b>{pounds(line.pence)}</b>
          {onRemove && (
            <button
              type="button"
              aria-label={`Remove ${line.name}`}
              disabled={line.stage !== "draft"}
              onClick={() => onRemove(line.id)}
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
