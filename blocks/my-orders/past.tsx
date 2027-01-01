import { ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  canReturn,
  dayMonth,
  goods,
  type Line,
  lastDay,
  monthName,
  type Order,
  pounds,
  refund,
  things,
  yearName,
} from "./data";
import { GiveBack, Label, type Return } from "./give-back";
import s from "./my-orders.module.css";

function Entry({
  order,
  isOpen,
  onOpen,
  onAgain,
}: {
  order: Order;
  isOpen: boolean;
  onOpen: () => void;
  onAgain: (lines: Line[]) => void;
}) {
  const [giving, setGiving] = useState(false);
  const [back, setBack] = useState<Return | null>(null);
  const id = `order-${order.number}`;

  return (
    <li className={s.entry} data-open={isOpen}>
      <div className={s.row}>
        <div className={s.pictures}>
          {order.lines.map((l) => (
            // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
            <img key={l.id} src={things[l.id].photo} alt="" data-paper={things[l.id].paper} />
          ))}
        </div>
        <div className={s.what}>
          <h3>
            {order.lines
              .map((l) => (l.count > 1 ? `${l.count} × ` : "") + things[l.id].name)
              .join(", ")}
          </h3>
          <p>
            {back
              ? `Return started, ${pounds(refund(back.back, back.reason, back.way).total)} comes back`
              : `Arrived on ${dayMonth(order.arrived)}`}
          </p>
        </div>
        <p className={s.sum}>{pounds(goods(order.lines) + order.delivery)}</p>
        <button
          className={s.opener}
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          aria-label={`Order ${order.number}`}
          onClick={onOpen}
        >
          <ChevronDown aria-hidden="true" />
        </button>
      </div>

      {isOpen && (
        <div className={s.inside} id={id}>
          {back ? (
            <Label order={order} back={back} onCancel={() => setBack(null)} />
          ) : giving ? (
            <GiveBack
              order={order}
              onClose={() => setGiving(false)}
              onSend={(r) => {
                setBack(r);
                setGiving(false);
              }}
            />
          ) : (
            <div className={s.detail}>
              <dl>
                {order.lines.map((l) => (
                  <div key={l.id}>
                    <dt>
                      {l.count} × {things[l.id].name}
                    </dt>
                    <dd>{pounds(things[l.id].price * l.count)}</dd>
                  </div>
                ))}
                <div>
                  <dt>Delivery</dt>
                  <dd>{pounds(order.delivery)}</dd>
                </div>
                <div>
                  <dt>Paid for order {order.number}</dt>
                  <dd>{pounds(goods(order.lines) + order.delivery)}</dd>
                </div>
              </dl>
              <div>
                <button className={s.main} type="button" onClick={() => onAgain(order.lines)}>
                  Order the same again
                </button>
                {canReturn(order) ? (
                  <>
                    <button className={s.second} type="button" onClick={() => setGiving(true)}>
                      Send something back
                    </button>
                    <p>You can until {dayMonth(lastDay(order))}.</p>
                  </>
                ) : (
                  <p>
                    The 30 days for returns ended on {dayMonth(lastDay(order))}. If something broke,
                    write to us.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export function Past({ list, onAgain }: { list: Order[]; onAgain: (lines: Line[]) => void }) {
  const [now, setNow] = useState<string | null>(null);
  const months = [...new Set(list.map((o) => monthName(o.arrived)))];
  return (
    <div className={s.months}>
      {months.map((month) => {
        const inMonth = list.filter((o) => monthName(o.arrived) === month);
        return (
          <section key={month} aria-label={`${month} ${yearName(inMonth[0].arrived)}`}>
            <h2>
              {month} <span>{yearName(inMonth[0].arrived)}</span>
            </h2>
            <ul>
              {inMonth.map((o) => (
                <Entry
                  key={o.number}
                  order={o}
                  isOpen={now === o.number}
                  onOpen={() => setNow(now === o.number ? null : o.number)}
                  onAgain={onAgain}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
