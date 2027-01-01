import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-bank.module.css";
import { type AccountId, accounts, type Balances, pounds } from "./data";

export type Move = { from: AccountId; to: AccountId; amount: number };
/** Money on its way. `land` is where the hand let go; without it the band runs round by itself. */
export type Flight = Move & { id: string; land?: { x: number; y: number } };

const STEP = 1000;
const other = (id: AccountId): AccountId => (id === "everyday" ? "holiday" : "everyday");
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Strips({
  balances,
  move,
  flight,
  onMove,
  onSend,
  onLanded,
}: {
  balances: Balances;
  move: Move;
  flight: Flight | null;
  onMove: (move: Move) => void;
  onSend: (move: Move, land?: Flight["land"]) => boolean;
  onLanded: () => void;
}) {
  const box = useRef<HTMLElement>(null);
  const band = useRef<SVGPathElement>(null);
  const rails = useRef<Partial<Record<AccountId, HTMLDivElement | null>>>({});
  const [held, setHeld] = useState<{ x: number; y: number; over: AccountId | null } | null>(null);
  const grip = useRef<{ x: number; y: number; id: number; move: Move } | null>(null);
  const landed = useRef(onLanded);
  landed.current = onLanded;

  // The longest strip fills the rail. It only grows when one account holds more than this.
  const full = Math.max(440000, ...Object.values(balances));
  const part = (pence: number) => pence / full;

  // The band: one thick line that starts as the end of one strip and comes to rest as the end of the other.
  useIsoLayoutEffect(() => {
    const line = band.current;
    const from = flight && rails.current[flight.from]?.getBoundingClientRect();
    const to = flight && rails.current[flight.to]?.getBoundingClientRect();
    const home = box.current?.getBoundingClientRect();
    if (!flight || !line || !from || !to || !home) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      landed.current();
      return;
    }
    const wide = from.width * part(flight.amount);
    const x1 = from.left - home.left + from.width * part(balances[flight.from]);
    const x2 = to.left - home.left + to.width * part(balances[flight.to] - flight.amount);
    const y1 = from.top - home.top + from.height / 2;
    const y2 = to.top - home.top + to.height / 2;
    line.style.strokeWidth = `${from.height}px`;
    let run: Animation;
    if (flight.land) {
      const y = flight.land.y - home.top;
      const x = flight.land.x - home.left;
      line.setAttribute("d", `M${x2} ${y2}h${wide}`);
      line.style.strokeDasharray = "none";
      run = line.animate(
        [{ transform: `translate(${x - x2}px, ${y - y2}px)` }, { transform: "none" }],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    } else {
      const down = Math.sign(y2 - y1);
      const r = Math.min(50, Math.abs(y2 - y1) / 2);
      // Always turn beyond the rails, so the band never runs across a name or a balance.
      const turn = Math.max(from.right - home.left, x1 + wide);
      line.setAttribute(
        "d",
        `M${x1} ${y1}H${turn}q${r} 0 ${r} ${r * down}V${y2 - r * down}q0 ${r * down} ${-r} ${r * down}H${x2}`,
      );
      // The front runs ahead and the back lets go later, so the band joins both strips on its way.
      const way = line.getTotalLength() - wide;
      const ease = (v: number) => {
        const k = Math.min(1, Math.max(0, v));
        return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      };
      const frames = Array.from({ length: 49 }, (_, n) => {
        const back = way * ease((n / 48 - 0.34) / 0.66);
        const front = wide + way * ease(n / 48 / 0.66);
        return {
          strokeDasharray: `${front - back} ${way + wide * 2}`,
          strokeDashoffset: -back,
        };
      });
      run = line.animate(frames, { duration: 1150, fill: "forwards" });
    }
    line.style.opacity = "1";
    let gone = false;
    run.finished.then(
      () => {
        if (gone) return;
        line.style.opacity = "0";
        run.cancel();
        landed.current();
      },
      () => {},
    );
    return () => {
      gone = true;
      line.style.opacity = "0";
      run.cancel();
    };
  }, [flight]);

  const cut = (id: AccountId, amount: number): Move => ({
    from: id,
    to: move.to === id ? other(id) : move.to,
    amount: Math.max(0, Math.min(balances[id], amount)),
  });

  /** How much lies to the right of the pointer, in whole tens of pounds. */
  const amountAt = (id: AccountId, x: number) => {
    const rail = rails.current[id]?.getBoundingClientRect();
    if (!rail) return 0;
    const pence = balances[id] - ((x - rail.left) / rail.width) * full;
    return Math.max(STEP, Math.round(pence / STEP) * STEP);
  };

  const rowAt = (y: number) =>
    accounts.find(({ id }) => {
      const r = rails.current[id]?.getBoundingClientRect();
      return r && y > r.top - 18 && y < r.bottom + 18;
    })?.id ?? null;

  const press = (e: PointerEvent<HTMLDivElement>, id: AccountId) => {
    if (e.button !== 0 || !balances[id]) return;
    const onPiece = (e.target as HTMLElement).closest("[data-piece]");
    const next =
      onPiece && move.from === id ? cut(id, move.amount) : cut(id, amountAt(id, e.clientX));
    onMove(next);
    // A finger may be scrolling: it cuts with a tap and carries only the cut piece.
    if (e.pointerType === "touch" && !onPiece) return;
    grip.current = { x: e.clientX, y: e.clientY, id: e.pointerId, move: next };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const carry = (e: PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const x = e.clientX - g.x;
    const y = e.clientY - g.y;
    if (!held && Math.hypot(x, y) < 5) return;
    const over = rowAt(e.clientY);
    setHeld({ x, y, over: over === g.move.from ? null : over });
  };
  const drop = (e: PointerEvent, keep: boolean) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    setHeld(null);
    const rail = rails.current[g.move.from]?.getBoundingClientRect();
    if (!keep || !held?.over || !rail) return;
    const x = rail.left + rail.width * part(balances[g.move.from] - g.move.amount) + held.x;
    onSend({ ...g.move, to: held.over }, { x, y: rail.top + rail.height / 2 + held.y });
  };

  const steer = (e: KeyboardEvent, id: AccountId) => {
    const now = move.from === id ? move.amount : 0;
    const next = {
      ArrowLeft: now + STEP,
      ArrowUp: now + STEP,
      ArrowRight: now - STEP,
      ArrowDown: now - STEP,
      PageUp: now + STEP * 10,
      PageDown: now - STEP * 10,
      Home: 0,
      End: balances[id],
    }[e.key];
    if (e.key === "Enter" && now) {
      e.preventDefault();
      onSend(cut(id, now));
    } else if (next !== undefined) {
      e.preventDefault();
      onMove(cut(id, next));
    }
  };

  return (
    <section ref={box} className={s.strips} aria-label="Accounts">
      {accounts.map(({ id, name, about }) => {
        const away = flight?.to === id ? flight.amount : 0;
        const mine = move.from === id && !flight ? Math.min(move.amount, balances[id]) : 0;
        const over = held?.over === id;
        return (
          <div key={id} className={s.account} data-account={id} data-over={over}>
            <h2>{name}</h2>
            <p className={s.about}>{about}</p>
            <p className={s.balance}>{pounds(balances[id])}</p>
            <div
              ref={(el) => {
                rails.current[id] = el;
              }}
              className={s.rail}
              data-calm={flight !== null}
              style={
                {
                  "--keep": part(balances[id] - away - mine),
                  "--take": part(mine),
                  "--land": over ? part(move.amount) : 0,
                } as CSSProperties
              }
            >
              <div
                className={s.strip}
                role="slider"
                tabIndex={0}
                aria-label={`Take from ${name}`}
                aria-valuemin={0}
                aria-valuemax={balances[id] / 100}
                aria-valuenow={mine / 100}
                aria-valuetext={mine ? `${pounds(mine)}, Enter moves it` : "Nothing chosen"}
                onPointerDown={(e) => press(e, id)}
                onPointerMove={carry}
                onPointerUp={(e) => drop(e, true)}
                onPointerCancel={(e) => drop(e, false)}
                onKeyDown={(e) => steer(e, id)}
              >
                <span className={s.keep} />
                <span
                  className={s.piece}
                  data-piece
                  data-empty={!mine}
                  data-held={!!held && mine > 0}
                  style={held && mine ? { translate: `${held.x}px ${held.y}px` } : undefined}
                >
                  {held && mine > 0 && <b>{pounds(mine)}</b>}
                </span>
              </div>
              <span className={s.landing} aria-hidden="true" />
            </div>
          </div>
        );
      })}
      <svg className={s.band} aria-hidden="true">
        <path ref={band} />
      </svg>
    </section>
  );
}
