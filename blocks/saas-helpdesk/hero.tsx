"use client";

import { AlarmClock, ArrowRight, Check, Pause, Play, RotateCcw, Send } from "lucide-react";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  type Act,
  BEATS,
  type Conversation,
  fill,
  inbox,
  MATE,
  type Mate,
  resting,
  SHORTCUTS,
  SNOOZE,
  START,
  type Who,
} from "./data";
import { foldAway } from "./fold";
import s from "./saas-helpdesk.module.css";

type Spot = { x: number; y: number } | null;

const TAGS = {
  typing: `${MATE} is typing`,
  sent: `${MATE} sent it`,
  bump: "Yours. Moving on",
  idle: MATE,
};

/** The colleague's pointer. It lives in the row it points at and glides over from the last one. */
function Pointer({
  mate,
  spot,
  tray,
}: {
  mate: Mate;
  spot: RefObject<Spot>;
  tray: RefObject<HTMLDivElement | null>;
}) {
  const el = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const from = spot.current;
    const node = el.current;
    if (!from || !node || !tray.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const base = tray.current.getBoundingClientRect();
    const now = node.getBoundingClientRect();
    const dx = from.x - (now.left - base.left);
    const dy = from.y - (now.top - base.top);
    const glide = node.animate(
      [
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: `translate(${dx * 0.35 - 40}px, ${dy * 0.45}px)`, offset: 0.5 },
        { transform: "none" },
      ],
      { duration: 820, easing: "cubic-bezier(.45,.05,.2,1)" },
    );
    return () => glide.cancel();
  }, [spot, tray]);

  return (
    <span className={s.pointer} ref={el} data-mate="" aria-hidden="true">
      <svg viewBox="0 0 20 22" width="20" height="22" aria-hidden="true">
        <path d="M2 1.5 18 11l-7.2 1.6L7 19.5z" />
      </svg>
      <span>
        {TAGS[mate.mode]}
        {mate.mode === "typing" && (
          <i>
            <b />
            <b />
            <b />
          </i>
        )}
      </span>
    </span>
  );
}

function statusOf(c: Conversation) {
  if (c.state === "snoozed") return `Asleep until ${SNOOZE}`;
  if (c.reply) return c.reply.by === "you" ? "You answered" : `${MATE} answered`;
  if (c.owner === "you") return "Yours";
  if (c.owner === "mate") return `With ${MATE}`;
  return "Free";
}

function SnoozeButton({ c, act }: { c: Conversation; act: (a: Act) => void }) {
  const asleep = c.state === "snoozed";
  return (
    <button
      type="button"
      className={s.line}
      onClick={() => act({ type: asleep ? "wake" : "snooze", id: c.id })}
    >
      <AlarmClock size={18} aria-hidden="true" /> {asleep ? "Wake now" : `Until ${SNOOZE}`}
    </button>
  );
}

function Answer({ c, mate, act }: { c: Conversation; mate: Mate | null; act: (a: Act) => void }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const typing = mate?.mode === "typing" ? mate : null;

  if (c.reply)
    return (
      <div className={s.answer}>
        <p className={s.sent}>
          <b>{c.reply.by === "you" ? "You" : MATE}</b> {c.reply.text}
        </p>
        <div className={s.actions}>
          <button
            type="button"
            className={s.solid}
            onClick={() => act({ type: "solve", id: c.id })}
          >
            <Check size={18} aria-hidden="true" /> Solved
          </button>
          <SnoozeButton c={c} act={act} />
        </div>
      </div>
    );

  if (c.owner === "mate")
    return (
      <div className={s.answer}>
        <p className={s.sent}>
          <b>{MATE}</b>{" "}
          {typing
            ? c.mateSays.slice(0, Math.ceil((c.mateSays.length * typing.beat) / BEATS))
            : "has this one next."}
          {typing && <i className={s.caret} />}
        </p>
        <div className={s.actions}>
          <button
            type="button"
            className={s.line}
            onClick={() => act({ type: "assign", id: c.id, to: "you" })}
          >
            Take over
          </button>
          <span className={s.hint}>Read along, so nobody writes it twice.</span>
        </div>
      </div>
    );

  return (
    <form
      className={s.answer}
      onSubmit={(e) => {
        e.preventDefault();
        if (c.draft.trim()) act({ type: "send", id: c.id });
        else field.current?.focus();
      }}
    >
      <fieldset className={s.saved}>
        <legend className={s.hidden}>Saved answers</legend>
        {SHORTCUTS.map((x) => (
          <button
            key={x.code}
            type="button"
            aria-pressed={c.draft === fill(x.text, c.facts)}
            onClick={() => act({ type: "draft", id: c.id, text: fill(x.text, c.facts) })}
          >
            {x.label}
          </button>
        ))}
      </fieldset>
      <textarea
        ref={field}
        rows={3}
        aria-label={`Answer to ${c.name}`}
        placeholder={`Write to ${c.facts.first}, or pick a saved answer above`}
        value={c.draft}
        onChange={(e) => act({ type: "draft", id: c.id, text: e.target.value })}
      />
      <div className={s.actions}>
        <button type="submit" className={s.solid}>
          <Send size={17} aria-hidden="true" /> Send
        </button>
        <SnoozeButton c={c} act={act} />
        <button type="button" className={s.line} onClick={() => act({ type: "solve", id: c.id })}>
          <Check size={18} aria-hidden="true" /> Solved
        </button>
      </div>
    </form>
  );
}

function Row({
  c,
  open,
  mate,
  act,
  follow,
  children,
}: {
  c: Conversation;
  open: boolean;
  mate: Mate | null;
  act: (a: Act) => void;
  follow: RefObject<boolean>;
  children: ReactNode;
}) {
  const item = useRef<HTMLLIElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const latest = useRef(act);
  latest.current = act;
  const stamped = c.state === "stamped";
  const expanded = open || c.tall;
  const bodyId = `body-${c.id}`;

  useEffect(() => {
    const li = item.current;
    if (!stamped || !li || !sheet.current) return;
    // The buttons inside go inert now, so remember whether the keyboard was in here.
    const held = li.contains(document.activeElement) || document.activeElement === document.body;
    return foldAway(li, sheet.current, 780, () => {
      if (held && c.tall) follow.current = true;
      latest.current({ type: "gone", id: c.id });
    });
  }, [stamped, c.id, c.tall, follow]);

  return (
    <li className={s.item} ref={item} data-id={c.id} data-front={mate ? "" : undefined}>
      <div
        className={s.sheet}
        ref={sheet}
        data-open={expanded || undefined}
        data-dim={c.state === "snoozed" || undefined}
      >
        <button
          type="button"
          className={s.head}
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => !stamped && act({ type: "open", id: c.id })}
        >
          <span className={s.name}>{c.name}</span>
          <span className={s.subject}>{c.subject}</span>
          <span className={s.slot}>
            <span className={mate ? s.hidden : s.status} data-free={!c.owner || undefined}>
              {mate?.mode === "typing" ? `${MATE} is typing` : statusOf(c)}
            </span>
            {children}
          </span>
          <span className={s.time}>{c.time}</span>
        </button>

        <div className={s.fold} id={bodyId} inert={!expanded || stamped}>
          <div className={s.clip}>
            <div className={s.inside}>
              <div className={s.letter}>
                <p>{c.text}</p>
                <label className={s.assign}>
                  <span>Assigned to</span>
                  <select
                    value={c.owner ?? ""}
                    onChange={(e) =>
                      act({ type: "assign", id: c.id, to: (e.target.value || null) as Who | null })
                    }
                  >
                    <option value="">Nobody</option>
                    <option value="you">You</option>
                    <option value="mate">{MATE}</option>
                  </select>
                </label>
              </div>
              <Answer c={c} mate={mate} act={act} />
            </div>
          </div>
        </div>

        {stamped && (
          <span className={s.stamp} data-tall={c.tall || undefined} aria-hidden="true">
            Solved
          </span>
        )}
      </div>
    </li>
  );
}

export function Hero() {
  const [state, dispatch] = useReducer(inbox, START);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const tray = useRef<HTMLDivElement>(null);
  const spot = useRef<Spot>(null);
  /** The letter in hand went away, so the keyboard moves on to the next one. */
  const follow = useRef(false);

  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    const next =
      tray.current?.querySelector<HTMLElement>("button[aria-expanded=true]") ??
      tray.current?.querySelector<HTMLElement>("button");
    next?.focus({ preventScroll: true });
  });

  const act = (a: Act) => {
    if (a.type === "snooze") follow.current = true;
    const node = tray.current?.querySelector("[data-mate]");
    if (node && tray.current) {
      const r = node.getBoundingClientRect();
      const base = tray.current.getBoundingClientRect();
      spot.current = { x: r.left - base.left, y: r.top - base.top };
    }
    dispatch(a);
  };
  const latest = useRef(act);
  latest.current = act;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    if (!tray.current) return;
    let near = false;
    const look = () => setSeen(near && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      look();
    });
    io.observe(tray.current);
    document.addEventListener("visibilitychange", look);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", look);
    };
  }, []);

  const going = seen && !paused && !resting(state);
  useEffect(() => {
    if (!going) return;
    const t = setInterval(() => latest.current({ type: "tick" }), 900);
    return () => clearInterval(t);
  }, [going]);

  const left = state.list.filter((c) => c.state !== "gone");
  const solved = state.list.length - left.length;
  const pointer = <Pointer mate={state.mate} spot={spot} tray={tray} />;

  return (
    <section aria-labelledby="hero-title">
      <div className={s.lead}>
        <h1 id="hero-title">Nobody answers twice.</h1>
        <p>
          Lettertray is one inbox for a small team. You see who has a customer before you start
          typing.
        </p>
        <a className={s.cta} href="#start">
          Start free <ArrowRight size={19} aria-hidden="true" />
        </a>
      </div>

      <div className={s.tray} ref={tray} data-still={going ? undefined : ""}>
        {left.length ? (
          <ul aria-label="Shared inbox of a lamp shop">
            {left.map((c) => {
              const here = state.mate.at === c.id;
              return (
                <Row
                  key={c.id}
                  c={c}
                  open={state.open === c.id}
                  mate={here ? state.mate : null}
                  act={act}
                  follow={follow}
                >
                  {here && pointer}
                </Row>
              );
            })}
          </ul>
        ) : (
          <p className={s.empty}>That was everybody.</p>
        )}
        <div className={s.foot}>
          <p>
            <b>{solved}</b> of {state.list.length} solved
          </p>
          <div className={s.rest}>{state.mate.at === null && pointer}</div>
          {solved > 0 && (
            <button type="button" onClick={() => act({ type: "reset" })}>
              <RotateCcw size={17} aria-hidden="true" /> Start again
            </button>
          )}
          <button type="button" onClick={() => setPaused(!paused)}>
            {paused ? (
              <Play size={17} aria-hidden="true" />
            ) : (
              <Pause size={17} aria-hidden="true" />
            )}
            {paused ? `Let ${MATE} work` : `Pause ${MATE}`}
          </button>
        </div>
        <p className={s.hidden} role="status">
          {state.said}
        </p>
      </div>
    </section>
  );
}
