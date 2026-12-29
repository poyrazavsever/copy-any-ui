"use client";

import { RotateCcw, X } from "lucide-react";
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  clock,
  DAY,
  type Gap,
  HOURS,
  LUNCH,
  nextFor,
  type Person,
  SERVICES,
  STAFF,
  still,
  type Visit,
  WAITING,
} from "./data";
import s from "./saas-appointments.module.css";

type State = {
  visits: Visit[];
  gaps: Gap[];
  waiting: Person[];
  offer: { gap: string; who: string } | null;
  news: string;
};

type Action =
  { do: "cancel"; id: string } | { do: "offer"; gap: string } | { do: "accept" } | { do: "reset" };

const START: State = {
  visits: DAY,
  gaps: [],
  waiting: WAITING,
  offer: null,
  news: "Fully booked. Cancel any visit and see who takes it.",
};

const makeGap = (staff: number, at: number, len: number): Gap => ({
  id: `${staff}-${at}-${len}`,
  staff,
  at,
  len,
});

function reduce(state: State, action: Action): State {
  if (action.do === "reset") return START;

  if (action.do === "cancel") {
    const gone = state.visits.find((v) => v.id === action.id);
    if (!gone) return state;
    const { len, pay } = SERVICES[gone.service];
    let at = gone.at;
    let end = gone.at + len;
    // Free time on either side joins the new gap.
    const gaps = state.gaps.filter((g) => {
      if (g.staff !== gone.staff || (g.at !== end && g.at + g.len !== at)) return true;
      at = Math.min(at, g.at);
      end = Math.max(end, g.at + g.len);
      return false;
    });
    const offer = state.offer && gaps.some((g) => g.id === state.offer?.gap) ? state.offer : null;
    return {
      ...state,
      visits: state.visits.filter((v) => v !== gone),
      gaps: [...gaps, makeGap(gone.staff, at, end - at)],
      offer,
      news: `${gone.name} cancels ${clock(gone.at)}. £${pay} gone, for now.`,
    };
  }

  if (action.do === "offer") {
    const gap = state.gaps.find((g) => g.id === action.gap);
    if (!gap) return state;
    const who = nextFor(state.waiting, gap.len);
    if (!who)
      return {
        ...state,
        gaps: state.gaps.map((g) => (g === gap ? { ...g, nobody: true } : g)),
        news:
          gap.len < 45
            ? `${gap.len} min are left, too short for a visit. Have a coffee.`
            : `Nobody waiting fits ${gap.len} min. The time goes on your booking page.`,
      };
    return {
      ...state,
      offer: { gap: gap.id, who: who.id },
      news: `${who.name} needs ${SERVICES[who.service].len} min and fits. Text sent.`,
    };
  }

  const gap = state.gaps.find((g) => g.id === state.offer?.gap);
  const who = state.waiting.find((p) => p.id === state.offer?.who);
  if (!gap || !who) return { ...state, offer: null };
  const { len, pay } = SERVICES[who.service];
  const rest = gap.len - len;
  return {
    visits: [
      ...state.visits,
      {
        id: who.id,
        name: who.name,
        service: who.service,
        staff: gap.staff,
        at: gap.at,
        fromList: true,
      },
    ],
    gaps: [
      ...state.gaps.filter((g) => g !== gap),
      ...(rest > 0 ? [makeGap(gap.staff, gap.at + len, rest)] : []),
    ],
    waiting: state.waiting.filter((p) => p !== who),
    offer: null,
    news: `${who.name} takes ${clock(gap.at)} with ${STAFF[gap.staff]}. £${pay} back.`,
  };
}

const place = (at: number, len: number) => ({ "--at": at - 540, "--len": len }) as CSSProperties;

/** The number runs to its new value and can be redirected at any moment. */
function useRunning(target: number) {
  const [shown, setShown] = useState(target);
  const now = useRef(target);
  useEffect(() => {
    const from = now.current;
    if (from === target) return;
    const time = still() ? 1 : 520;
    let start = 0;
    let frame = requestAnimationFrame(function step(t) {
      start ||= t;
      const k = Math.min(1, (t - start) / time);
      now.current = Math.round(from + (target - from) * (1 - (1 - k) ** 3));
      setShown(now.current);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

/** Suggestions for the big button, one for each length. */
const SUGGEST = ["odile", "yusra", "paavo", "sunniva"];

export function Hero() {
  const [state, dispatch] = useReducer(reduce, START);
  const { visits, gaps, waiting, offer, news } = state;
  const stage = useRef<HTMLDivElement>(null);
  const before = useRef<{ who: string; rows: Map<string, DOMRect> } | null>(null);
  const cancelled = useRef(false);

  const income = visits.reduce((sum, v) => sum + SERVICES[v.service].pay, 0);
  const shown = useRunning(income);
  const suggestion = SUGGEST.map((id) => visits.find((v) => v.id === id)).find(Boolean);
  const open = gaps.find((g) => !g.nobody);

  // One gap at a time: look, ask, get a yes.
  useEffect(() => {
    if (offer) {
      const t = setTimeout(() => {
        const rows = new Map<string, DOMRect>();
        for (const el of stage.current?.querySelectorAll<HTMLElement>("[data-person]") ?? [])
          rows.set(el.dataset.person ?? "", el.getBoundingClientRect());
        before.current = { who: offer.who, rows };
        dispatch({ do: "accept" });
      }, 1100);
      return () => clearTimeout(t);
    }
    if (!open) return;
    const t = setTimeout(() => dispatch({ do: "offer", gap: open.id }), 750);
    return () => clearTimeout(t);
  }, [offer, open]);

  // The signature: the waiting visit slides over, then stretches until the gap is closed.
  useLayoutEffect(() => {
    const was = before.current;
    const root = stage.current;
    if (!was || !root || waiting.some((p) => p.id === was.who)) return;
    before.current = null;
    const block = root.querySelector<HTMLElement>(`[data-visit="${was.who}"]`);
    const from = was.rows.get(was.who);
    if (!block || !from) return;
    if (document.activeElement === document.body && cancelled.current)
      block.focus({ preventScroll: true });
    cancelled.current = false;
    if (still()) return;

    for (const row of root.querySelectorAll<HTMLElement>("[data-person]")) {
      const old = was.rows.get(row.dataset.person ?? "");
      const now = row.getBoundingClientRect();
      if (old && (old.top !== now.top || old.left !== now.left))
        row.animate(
          [
            { transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` },
            { transform: "none" },
          ],
          { duration: 420, delay: 240, easing: "cubic-bezier(.3,0,.1,1)", fill: "backwards" },
        );
    }

    const to = block.getBoundingClientRect();
    const day = block.closest<HTMLElement>("[data-day]");
    const flight = block.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`,
          width: `${from.width}px`,
          height: `${from.height}px`,
          easing: "cubic-bezier(.55,0,.12,1)",
        },
        {
          offset: 0.58,
          transform: "none",
          width: `${to.width}px`,
          height: `${Math.min(from.height, to.height)}px`,
          easing: "cubic-bezier(.34,1.45,.5,1)",
        },
        { transform: "none", width: `${to.width}px`, height: `${to.height}px` },
      ],
      { duration: 1050 },
    );
    block.dataset.flying = "true";
    day?.setAttribute("data-flying", "true");
    const land = () => {
      delete block.dataset.flying;
      day?.removeAttribute("data-flying");
    };
    flight.onfinish = land;
    flight.oncancel = land;

    // The visit below feels the push.
    const end = Number(block.dataset.end);
    root
      .querySelector<HTMLElement>(`[data-staff="${block.dataset.staff}"][data-start="${end}"]`)
      ?.animate(
        [
          { transform: "none" },
          { transform: "translateY(5px)", offset: 0.35, easing: "cubic-bezier(.3,0,.2,1)" },
          { transform: "none" },
        ],
        { duration: 420, delay: 740, easing: "ease-out" },
      );
  }, [waiting]);

  // After a cancellation the gap is on screen and holds the focus.
  useEffect(() => {
    if (!cancelled.current) return;
    const gap = stage.current?.querySelector<HTMLElement>("[data-gap]:last-of-type");
    const fresh = gaps.at(-1);
    const el = fresh ? stage.current?.querySelector<HTMLElement>(`[data-gap="${fresh.id}"]`) : gap;
    if (!el) return;
    if (document.activeElement === document.body) el.focus({ preventScroll: true });
    const { top, bottom } = el.getBoundingClientRect();
    if (top < 150 || bottom > window.innerHeight - 20)
      el.scrollIntoView({ block: "center", behavior: still() ? "auto" : "smooth" });
  }, [gaps]);

  const cancel = (id: string) => {
    cancelled.current = true;
    dispatch({ do: "cancel", id });
  };

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        The chair is <span>never empty</span>
      </h1>
      <div className={s.lead}>
        <p>
          Gapling is the appointment book for salons and clinics. When somebody cancels, it offers
          the time to the person on your waiting list whose visit fits.
        </p>
        <div className={s.actions}>
          {suggestion && (
            <button type="button" className={s.button} onClick={() => cancel(suggestion.id)}>
              Cancel {suggestion.name} at {clock(suggestion.at)}
            </button>
          )}
          <button
            type="button"
            className={s.reset}
            disabled={visits === DAY}
            onClick={() => dispatch({ do: "reset" })}
          >
            <RotateCcw size={18} aria-hidden="true" />
            Start over
          </button>
        </div>
      </div>

      <div className={s.stage} ref={stage}>
        <div className={s.day} data-day>
          <h2 className={s.date}>Friday 11 June</h2>
          <div className={s.axis} aria-hidden="true">
            {HOURS.map((h) => (
              <span key={h} style={place(h * 60, 0)}>
                {h}:00
              </span>
            ))}
          </div>
          {STAFF.map((name, staff) => (
            <div key={name} className={s.staff}>
              <h3>{name}</h3>
              <ul className={s.column} aria-label={`Visits with ${name}`}>
                {LUNCH.filter((l) => l.staff === staff).map((l) => (
                  <li key="lunch" className={s.lunch} style={place(l.at, l.len)}>
                    Lunch
                  </li>
                ))}
                {gaps
                  .filter((g) => g.staff === staff)
                  .map((g) => (
                    <li
                      key={g.id}
                      className={s.gap}
                      style={place(g.at, g.len)}
                      data-gap={g.id}
                      data-short={g.len <= 30 || undefined}
                      tabIndex={-1}
                    >
                      <b className={g.len < 30 ? s.hidden : undefined}>{g.len} min free</b>
                      {offer?.gap === g.id && (
                        <span>Asking {waiting.find((p) => p.id === offer.who)?.name}</span>
                      )}
                      {g.nobody && g.len >= 45 && <span>Now on your booking page</span>}
                    </li>
                  ))}
                {visits
                  .filter((v) => v.staff === staff)
                  .sort((a, b) => a.at - b.at)
                  .map((v) => {
                    const { name: what, len, pay } = SERVICES[v.service];
                    return (
                      <li key={v.id} className={s.slot} style={place(v.at, len)}>
                        <button
                          type="button"
                          className={s.visit}
                          data-visit={v.id}
                          data-staff={staff}
                          data-start={v.at}
                          data-end={v.at + len}
                          data-list={v.fromList}
                          onClick={() => cancel(v.id)}
                          aria-label={`Cancel ${v.name}, ${what}, ${clock(v.at)} to ${clock(v.at + len)}, £${pay}`}
                        >
                          <span className={s.who}>
                            <b>{v.name}</b>
                            <span>{what}</span>
                          </span>
                          <span className={s.pay}>£{pay}</span>
                          <X size={16} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>

        <div className={s.rail}>
          <dl className={s.totals}>
            <div>
              <dt>Visits</dt>
              <dd>{visits.length}</dd>
            </div>
            <div>
              <dt>Income of the day</dt>
              <dd>£{shown}</dd>
            </div>
          </dl>
          <p className={s.news} role="status">
            {news}
          </p>
          <div className={s.waiting}>
            <h3 id="waiting-title">Waiting for a Friday</h3>
            <ul aria-labelledby="waiting-title">
              {waiting.map((p) => (
                <li
                  key={p.id}
                  data-person={p.id}
                  data-asked={offer?.who === p.id || undefined}
                  data-long={(open && SERVICES[p.service].len > open.len) || undefined}
                >
                  <span className={s.who}>
                    <b>{p.name}</b>
                    <span>{SERVICES[p.service].name}</span>
                  </span>
                  <span className={s.need}>{SERVICES[p.service].len} min</span>
                </li>
              ))}
            </ul>
            {waiting.length === 0 && <p className={s.nobody}>Everybody has a chair.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
