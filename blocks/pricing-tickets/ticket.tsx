"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { type Pass, passes } from "./data";
import s from "./pricing-tickets.module.css";

/** Four quarter rounds sawn from one square: the mark of the conference. */
export function Offcuts({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <path className={s.cutA} d="M0 0h40v40A40 40 0 0 1 0 0Z" />
      <path className={s.cutB} d="M80 0v40H40A40 40 0 0 1 80 0Z" />
      <path className={s.cutC} d="M0 80V40h40v40Z" />
      <path className={s.cutD} d="M40 40a40 40 0 0 1 40 40H40Z" />
    </svg>
  );
}

function Barcode({ code }: { code: string }) {
  let x = 0;
  let d = "";
  for (const n of code.replaceAll(" ", "")) {
    const v = Number(n);
    for (const [bar, gap] of [
      [1 + (v % 3), 1 + (v % 2)],
      [1 + ((v >> 1) % 4), 2 - (v % 2)],
      [1, 1 + ((v >> 2) % 2)],
    ]) {
      d += `M${x} 0h${bar}v30h-${bar}Z`;
      x += bar + gap;
    }
  }
  return (
    <svg
      viewBox={`0 0 ${x - 1} 30`}
      preserveAspectRatio="none"
      className={s.bars}
      aria-hidden="true"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

function MainFace({ pass }: { pass: Pass }) {
  return (
    <div className={s.face} data-pass={pass.id}>
      <div className={s.paper} data-side="main">
        <div className={s.event}>
          <Offcuts className={s.mark} />
          <b>
            offcut
            <br />
            2027
          </b>
          <span>
            15 and 16 May
            <br />
            The Tram Shed, Ghent
          </span>
        </div>
        <span className={s.name}>{pass.name}</span>
      </div>
    </div>
  );
}

function StubFace({ pass, count }: { pass: Pass; count: number }) {
  return (
    <div className={s.face} data-pass={pass.id}>
      <div className={s.paper} data-side="stub">
        <div className={s.admit}>
          <span>Admit</span>
          <b>{count}</b>
        </div>
        <p className={s.stubName}>
          {pass.name} pass
          <span>{pass.when}</span>
        </p>
        <div className={s.code}>
          <span>{pass.code}</span>
          <Barcode code={pass.code} />
        </div>
      </div>
    </div>
  );
}

type Card = { shown: number; next: number };

/** One half of the ticket, turned over like a card on a departure board. */
function Flaps({
  card,
  face,
  onDone,
}: {
  card: Card;
  face: (pass: Pass) => React.ReactNode;
  onDone?: () => void;
}) {
  const from = passes[card.shown];
  const to = passes[card.next];
  if (from === to) return <div className={s.whole}>{face(to)}</div>;
  return (
    <>
      <div className={s.upper}>{face(to)}</div>
      <div className={s.lower}>{face(from)}</div>
      <div className={s.falling}>{face(from)}</div>
      <div className={s.landing} onAnimationEnd={(e) => e.target === e.currentTarget && onDone?.()}>
        {face(to)}
      </div>
    </>
  );
}

const behind = [5, 4, 3, 2, 1];
const Fan = ({ count, side }: { count: number; side: "main" | "stub" }) =>
  behind.map((n) => (
    <div
      key={n}
      className={s.extra}
      data-side={side}
      data-on={count > n || undefined}
      style={{ "--n": n } as CSSProperties}
    >
      <div className={s.face}>
        <div className={s.paper} data-side={side} />
      </div>
    </div>
  ));

export type TicketHandle = { tear: () => void; mend: () => void };

const FULL = 9; // degrees the stub opens before the last fibre gives
const REST = { x: 11, y: 12, a: 2.6 };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Paper gives hole by hole: a soft staircase instead of a straight line. */
const notched = (p: number) => {
  const holes = p * 9;
  const f = holes % 1;
  return (Math.floor(holes) + f * f * f) / 9;
};

export function Ticket({
  pass,
  count,
  onTorn,
  ref,
}: {
  pass: number;
  count: number;
  onTorn: () => void;
  ref: Ref<TicketHandle>;
}) {
  const stub = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [card, setCard] = useState<Card>({ shown: pass, next: pass });
  const torn = useRef(onTorn);
  torn.current = onTorn;

  // One card at a time towards the chosen pass, so a new choice half-way just extends the run.
  useEffect(() => {
    if (card.shown !== card.next || card.next === pass) return;
    setCard(
      calm()
        ? { shown: pass, next: pass }
        : { shown: card.next, next: card.next + Math.sign(pass - card.next) },
    );
  }, [card, pass]);

  // The ink stops shifting while the ticket is off screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      el.toggleAttribute("data-away", !e.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const sim = useRef({
    x: 0,
    y: 0,
    a: 0,
    vx: 0,
    vy: 0,
    va: 0,
    tx: 0,
    ty: 0,
    ta: 0,
    free: false,
    held: false,
    pull: 0,
    auto: 0,
    frame: 0,
    last: 0,
    startX: 0,
    startY: 0,
  });

  const api = useRef({ wake: () => {}, tall: () => false as boolean });

  useEffect(() => {
    const m = sim.current;
    const tall = () => !!root.current && getComputedStyle(root.current).flexDirection === "column";
    const paint = () => {
      if (!stub.current || !under.current) return;
      const where =
        !m.x && !m.y && !m.a
          ? ""
          : `translate3d(${m.x}px, ${m.y}px, 0) rotate(${tall() ? -m.a : m.a}deg)`;
      stub.current.style.transform = where;
      under.current.style.transform = where;
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - m.last) / 1000 || 0.016);
      m.last = now;
      if (m.auto) {
        m.auto = Math.min(1, m.auto + dt / 0.62);
        m.pull = m.auto * m.auto * (1.6 - 0.6 * m.auto);
        if (m.auto >= 1) {
          m.auto = 0;
          m.free = true;
          m.vx = 420;
          m.vy = -160;
          m.va = 60;
          m.tx = REST.x;
          m.ty = REST.y;
          m.ta = REST.a;
          torn.current();
        }
      }
      if (!m.free) m.ta = FULL * notched(m.pull);
      // Stiff while held, looser once the stub has to find its own place.
      const k = m.held || m.auto ? 900 : 210;
      const c = m.held || m.auto ? 56 : 19;
      for (const [p, v, t] of [
        ["x", "vx", "tx"],
        ["y", "vy", "ty"],
        ["a", "va", "ta"],
      ] as const) {
        m[v] += ((m[t] - m[p]) * k - m[v] * c) * dt;
        m[p] += m[v] * dt;
      }
      const rest =
        !m.held &&
        !m.auto &&
        Math.abs(m.x - m.tx) + Math.abs(m.y - m.ty) + Math.abs(m.a - m.ta) < 0.04 &&
        Math.abs(m.vx) + Math.abs(m.vy) + Math.abs(m.va) < 0.6;
      if (rest) {
        m.x = m.tx;
        m.y = m.ty;
        m.a = m.ta;
      }
      paint();
      m.frame = rest ? 0 : requestAnimationFrame(step);
    };
    api.current = {
      tall,
      wake: () => {
        if (calm()) {
          Object.assign(m, { x: m.tx, y: m.ty, a: m.ta, vx: 0, vy: 0, va: 0 });
          paint();
        } else if (!m.frame) {
          m.last = performance.now();
          m.frame = requestAnimationFrame(step);
        }
      },
    };
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      tear() {
        const m = sim.current;
        if (m.free || m.auto) return;
        if (calm()) {
          Object.assign(m, { free: true, tx: REST.x, ty: REST.y, ta: REST.a });
          torn.current();
        } else m.auto = Math.max(0.001, m.pull);
        api.current.wake();
      },
      mend() {
        const m = sim.current;
        Object.assign(m, { free: false, auto: 0, pull: 0, tx: 0, ty: 0, ta: 0 });
        api.current.wake();
      },
    }),
    [],
  );

  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const m = sim.current;
    if (m.auto) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    m.held = true;
    m.startX = e.clientX - (m.free ? m.x : 0);
    m.startY = e.clientY - (m.free ? m.y : 0);
  };
  const drag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    if (!m.held) return;
    const dx = e.clientX - m.startX;
    const dy = e.clientY - m.startY;
    if (m.free) {
      m.tx = dx;
      m.ty = dy;
      m.ta = Math.max(-16, Math.min(16, 5 + m.vx * 0.012));
    } else {
      const way = api.current.tall() ? Math.abs(dx) + Math.max(0, dy) : dx + Math.abs(dy) * 0.3;
      m.pull = Math.max(0, Math.min(1, way / 150));
      if (m.pull >= 1) {
        m.free = true;
        // The stub jumps out of the last hole and stays under the finger from here.
        m.tx = dx * 0.4;
        m.ty = dy * 0.4;
        m.startX = e.clientX - m.tx;
        m.startY = e.clientY - m.ty;
      }
    }
    api.current.wake();
  };
  const drop = () => {
    const m = sim.current;
    if (!m.held) return;
    m.held = false;
    if (m.free) {
      Object.assign(m, { tx: REST.x, ty: REST.y, ta: REST.a });
      torn.current();
    } else m.pull = 0;
    api.current.wake();
  };

  const far = Math.abs(pass - card.shown) > 1;
  return (
    <div ref={root} className={s.ticket} data-fast={far || undefined} aria-hidden="true">
      <div ref={under} className={s.under}>
        <Fan count={count} side="stub" />
      </div>
      <div className={s.piece} data-side="main">
        <Fan count={count} side="main" />
        <Flaps card={card} face={(p) => <MainFace pass={p} />} />
      </div>
      <div
        ref={stub}
        className={s.piece}
        data-side="stub"
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <Flaps
          card={card}
          face={(p) => <StubFace pass={p} count={count} />}
          onDone={() => setCard((c) => ({ shown: c.next, next: c.next }))}
        />
      </div>
    </div>
  );
}
