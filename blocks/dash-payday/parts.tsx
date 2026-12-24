import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import s from "./dash-payday.module.css";
import { cost, money, nth, type Service } from "./data";

/** A figure whose digits roll to their new value. */
export function Roll({ value }: { value: number }) {
  const text = money(value);
  return (
    <span className={s.roll}>
      <span className={s.sr}>{text}</span>
      <span aria-hidden="true">
        {[...text].map((c, i) => {
          const place = text.length - i;
          return c === "," ? (
            <span key={place}>,</span>
          ) : (
            <span key={place} className={s.digit}>
              <i>0</i>
              <b style={{ transform: `translateY(${-10 * Number(c)}%)` }}>
                {"0123456789".split("").map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </b>
            </span>
          );
        })}
      </span>
    </span>
  );
}

export function Money({ value }: { value: number }) {
  return (
    <>
      <Roll value={value} />
      <sup>$</sup>
    </>
  );
}

const marks: Record<string, ReactNode> = {
  tanglo: <path d="M7 16c0-6 10-10 10-4s-10 2-10-4 10-3 10 3" fill="none" strokeWidth="2.6" />,
  drawerly: (
    <>
      <rect x="5" y="5" width="14" height="6" rx="2" stroke="none" />
      <rect x="5" y="13" width="14" height="6" rx="2" stroke="none" opacity=".45" />
    </>
  ),
  oatline: (
    <>
      <path d="M12 20V9" fill="none" strokeWidth="2" />
      <path
        d="M12 9c-2-2-2-4 0-6 2 2 2 4 0 6ZM11 14c-3 0-4.5-1.5-4.5-4.5C9.5 9.5 11 11 11 14ZM13 14c3 0 4.5-1.5 4.5-4.5C14.5 9.5 13 11 13 14Z"
        stroke="none"
      />
    </>
  ),
  murmel: <path d="M5 10v4M9.7 6.5v11M14.3 9v6M19 11v2" fill="none" strokeWidth="2.8" />,
  broomsby: (
    <>
      <path d="M17 4l-5 8" fill="none" strokeWidth="2.4" />
      <path d="M9 10.5l6.5 4L12 20.5 4.5 17Z" strokeWidth="1.5" />
    </>
  ),
  beanpost: (
    <>
      <ellipse cx="12" cy="12" rx="6" ry="8" transform="rotate(32 12 12)" stroke="none" />
      <path d="M8.5 18c1-4 6-7 7-12" fill="none" className={s.crease} strokeWidth="1.8" />
    </>
  ),
};

export function Mark({ id }: { id: string }) {
  return (
    <span className={s.mark}>
      <svg viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        {marks[id]}
      </svg>
    </span>
  );
}

export function Card({
  v,
  picked,
  pick,
  flip,
}: {
  v: Service;
  picked: boolean;
  pick: () => void;
  flip: () => void;
}) {
  return (
    <li className={s.card} data-on={v.on} data-picked={picked}>
      <span className={s.fill} aria-hidden="true">
        <i>
          <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 21V10C25 0 45 0 70 8s50 12 75 3 40-9 55 0v10Z" />
          </svg>
        </i>
      </span>
      <button type="button" className={s.pick} aria-pressed={picked} onClick={pick}>
        <Mark id={v.id} />
        <span>
          <strong>{v.name}</strong>
          <small>{v.kind}</small>
        </span>
      </button>
      <div className={s.due}>
        <small>{v.on ? `Monthly, on the ${v.day}${nth(v.day)}` : "Switched off"}</small>
        <p>
          <Money value={cost(v)} />
        </p>
      </div>
      <label className={s.switch}>
        <input type="checkbox" role="switch" aria-checked={v.on} checked={v.on} onChange={flip} />
        <span className={s.sr}>Pay {v.name} automatically</span>
        <X aria-hidden="true" />
        <Check aria-hidden="true" />
        <i aria-hidden="true">{v.on ? <Check /> : <X />}</i>
      </label>
    </li>
  );
}

/** Every service's share of the year; the open one is bright. */
export function Ring({ list, open }: { list: Service[]; open: string }) {
  const total = list.reduce((sum, v) => sum + (v.on ? cost(v) : 0), 0) || 1;
  const live = list.filter((v) => v.on).length;
  const gap = 5.6;
  let at = 0;
  const own = list.find((v) => v.id === open);
  const share = own?.on ? Math.round((cost(own) / total) * 100) : 0;
  return (
    <div className={s.ring}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {list.map((v) => {
          const room = 100 - gap * live;
          const long = v.on ? Math.max(0.1, (cost(v) / total) * room) : 0;
          const start = at + gap / 2;
          if (v.on) at += long + gap;
          return (
            <circle
              key={v.id}
              cx="60"
              cy="60"
              r="51"
              pathLength="100"
              data-open={v.id === open}
              style={{
                strokeDasharray: `${long} ${100 - long}`,
                strokeDashoffset: -start,
                opacity: v.on ? 1 : 0,
              }}
            />
          );
        })}
      </svg>
      <p>
        <span className={s.sr}>{own?.name} is </span>
        <Roll value={share} />
        <sup>%</sup>
        <span className={s.sr}> of the total</span>
      </p>
    </div>
  );
}
