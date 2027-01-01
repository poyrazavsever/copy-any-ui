import type { CSSProperties } from "react";
import s from "./checkout-page.module.css";
import { address, arrival, items, type Order, writeDate } from "./data";

/** Bars made from the text on the label: a picture of a code, not a real one. */
function Bars({ text }: { text: string }) {
  const widths = Array.from(
    { length: 34 },
    (_, i) => 1 + ((text.charCodeAt(i % text.length) + i * 7) % 3),
  );
  let x = 0;
  const path = widths
    .map((w, i) => {
      const bar = i % 2 ? "" : `M${x} 0h${w}v10h-${w}z`;
      x += w;
      return bar;
    })
    .join("");
  return (
    <svg className={s.bars} viewBox={`0 0 ${x} 10`} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export function Parcel({ order, closed }: { order: Order; closed: boolean }) {
  const lines = address(order);
  const day = writeDate(arrival(order.delivery));
  return (
    <div className={s.parcel} data-closed={closed}>
      <div className={s.turn}>
        <div className={s.box}>
          <i className={s.floor} />
          <i className={s.back} />
          <i className={s.left} />
          <i className={s.right} />
          <div className={s.things} aria-hidden="true">
            {items.map((i) => (
              // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
              <img
                key={i.id}
                src={i.photo}
                alt=""
                data-item={i.id}
                data-in={order.counts[i.id] > 0}
              />
            ))}
          </div>
          {[0, 1, 2, 3].map((side) => (
            <i
              key={side}
              className={s.flap}
              style={{ "--side-turn": `${side * 90}deg` } as CSSProperties}
              data-side={side}
            >
              <i />
            </i>
          ))}
          <i className={s.tape} />
          <div className={s.front}>
            <section className={s.label} aria-label="Parcel label">
              <p className={s.labelTop}>
                <span>Claywick, Calverton Bay</span>
              </p>
              <p className={s.labelName} data-empty={!order.name.trim()}>
                {order.name.trim()}
              </p>
              {lines.map((line, i) => (
                <p key={["first", "second", "third"][i]} className={s.labelLine} data-empty={!line}>
                  {line}
                </p>
              ))}
              <div className={s.labelFoot}>
                <p>
                  {order.delivery === "point" ? "Ready on" : "Arrives"}
                  <b>{day}</b>
                </p>
                <Bars text={`${order.name}${lines.join("")}claywick`} />
              </div>
              <p className={s.stamp} aria-hidden={!closed}>
                Packed
                <span>8 Jan 2027</span>
              </p>
            </section>
          </div>
        </div>
      </div>
      <i className={s.shade} />
    </div>
  );
}
