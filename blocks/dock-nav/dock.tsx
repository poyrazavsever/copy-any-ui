"use client";

import { FilePlus2, Plus, UserPlus } from "lucide-react";
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import s from "./dock-nav.module.css";
import { CalendarIcon, FilesIcon, IconDefs, NotesIcon, PeopleIcon } from "./icons";
import { disc, drop, neck, pill, type Spring, still, tick } from "./liquid";

type View = { title: string; line: string };

const tabs = [
  { id: "today", label: "Today", Icon: CalendarIcon },
  { id: "notes", label: "Notes", Icon: NotesIcon },
  { id: "people", label: "People", Icon: PeopleIcon },
  { id: "files", label: "Files", Icon: FilesIcon },
];

const views: View[] = [
  { title: "Thursday 17", line: "Dentist at nine. After that, the day is yours." },
  { title: "Three notes", line: "The last one says: buy the good bread." },
  { title: "Nobody waiting", line: "Everyone had an answer before lunch." },
  { title: "Twelve files", line: "Eleven of them are the same lease." },
];

/** From the button upwards. Each one jumps to its tab and leaves a fresh, empty thing there. */
const actions = [
  {
    label: "New event",
    tab: 0,
    Icon: Plus,
    made: { title: "Something at four", line: "Added to Thursday. Name it when you know." },
  },
  {
    label: "New note",
    tab: 1,
    Icon: FilePlus2,
    made: { title: "Four notes", line: "The new one is still blank." },
  },
  {
    label: "Invite someone",
    tab: 2,
    Icon: UserPlus,
    made: { title: "One invite", line: "Ready to send to whoever you like." },
  },
];

const spring = (x = 0): Spring => ({ x, v: 0, to: x });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function Dock() {
  const [active, setActive] = useState(0);
  const [made, setMade] = useState<View | null>(null);
  const [open, setOpen] = useState(false);

  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const plus = useRef<HTMLButtonElement>(null);
  const tabEls = useRef<(HTMLButtonElement | null)[]>([]);
  const actEls = useRef<(HTMLButtonElement | null)[]>([]);
  const rim = useRef<SVGPathElement>(null);
  const body = useRef<SVGPathElement>(null);
  const bead = useRef<SVGPathElement>(null);
  const shade = useRef<SVGLinearGradientElement>(null);

  const sim = useRef({
    ready: false,
    reduced: false,
    raf: 0,
    last: 0,
    dir: 1,
    left: spring(),
    right: spring(),
    plus: spring(),
    acts: actions.map(() => ({ y: spring(), r: spring(), wait: 0 })),
    box: { w: 0, h: 0, btn: 0, home: 0, actR: 0, beadW: 1, beadH: 1 },
  });

  const draw = useCallback(() => {
    const m = sim.current;
    const { w, h, btn, home, actR, beadW, beadH } = m.box;
    const cy = h / 2;
    const R = h / 2;
    const cap = { x: w - R, y: cy, r: R };
    const button = { x: m.plus.x, y: cy, r: btn / 2 };

    let d = pill(0, w, cy, h) + disc(button) + neck(cap, button, 0.34);
    let from = button;
    m.acts.forEach((a, i) => {
      const c = { x: button.x, y: cy + a.y.x, r: Math.max(0, a.r.x) };
      d += disc(c) + neck(from, c, 0.36);
      from = c;
      const el = actEls.current[i];
      if (el) {
        const out = clamp((c.r / actR - 0.55) / 0.4, 0, 1);
        el.style.transform = `translate(${(c.x - home + btn / 2).toFixed(2)}px, ${c.y.toFixed(2)}px)`;
        el.style.opacity = out.toFixed(3);
      }
    });
    rim.current?.setAttribute("d", d);
    body.current?.setAttribute("d", d);
    if (plus.current) {
      plus.current.style.transform = `translateX(${(button.x - home).toFixed(2)}px)`;
    }

    // The bead keeps its volume: longer means thinner, and the tail end thins the most.
    const width = Math.max(beadH * 0.8, m.right.x - m.left.x);
    const stretch = clamp(width / beadW - 1, 0, 1.4);
    const k = clamp((beadW / width) ** 0.5, 0.56, 1.05);
    const head = (beadH / 2) * k;
    const tail = head * (1 - 0.34 * Math.min(1, stretch));
    const waist = head * (1 - 0.42 * Math.min(1, stretch));
    const mid = (m.left.x + m.right.x) / 2;
    const l = mid - width / 2;
    const r = mid + width / 2;
    bead.current?.setAttribute(
      "d",
      m.dir > 0 ? drop(l, r, cy, tail, head, waist) : drop(l, r, cy, head, tail, waist),
    );
  }, []);

  const wake = useCallback(() => {
    const m = sim.current;
    if (m.reduced) {
      for (const p of [m.left, m.right, m.plus, ...m.acts.flatMap((a) => [a.y, a.r])]) {
        p.x = p.to;
        p.v = 0;
      }
      draw();
      return;
    }
    if (m.raf) return;
    m.last = performance.now();
    const loop = (now: number) => {
      const total = Math.min(0.04, (now - m.last) / 1000);
      m.last = now;
      const steps = 5;
      const dt = total / steps;
      for (let i = 0; i < steps; i++) {
        const [lead, trail] = m.dir > 0 ? [m.right, m.left] : [m.left, m.right];
        tick(lead, 330, 27, dt);
        tick(trail, 150, 20, dt);
        tick(m.plus, 120, 15, dt);
        for (const a of m.acts) {
          if (a.wait > 0) {
            a.wait -= dt;
            continue;
          }
          tick(a.y, 150, 17, dt);
          tick(a.r, 190, 22, dt);
        }
      }
      draw();
      const calm =
        still(m.left) &&
        still(m.right) &&
        still(m.plus) &&
        m.acts.every((a) => a.wait <= 0 && still(a.y) && still(a.r));
      m.raf = calm ? 0 : requestAnimationFrame(loop);
    };
    m.raf = requestAnimationFrame(loop);
  }, [draw]);

  const aim = useCallback(
    (index: number) => {
      const el = tabEls.current[index];
      if (!el) return;
      const m = sim.current;
      const l = el.offsetLeft;
      const r = l + el.offsetWidth;
      if (l !== m.left.to) m.dir = l > m.left.to ? 1 : -1;
      m.left.to = l;
      m.right.to = r;
      wake();
    },
    [wake],
  );

  const spread = useCallback(
    (show: boolean) => {
      const m = sim.current;
      const { btn, actR } = m.box;
      const gap = actR * 0.42;
      m.acts.forEach((a, i) => {
        a.y.to = show ? -(btn / 2 + gap + actR + i * (actR * 2 + gap)) : 0;
        a.r.to = show ? actR : 0;
        // The furthest drop leaves first, so the others trail behind it on a string.
        a.wait = show ? (actions.length - 1 - i) * 0.075 : 0;
      });
      wake();
    },
    [wake],
  );

  const latest = useRef({ active, open });
  latest.current = { active, open };

  useLayoutEffect(() => {
    const m = sim.current;
    const el = bar.current;
    if (!el) return;
    m.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const pillEl = list.current;
      const btn = plus.current;
      const tab = tabEls.current[latest.current.active];
      const act = actEls.current[0];
      if (!pillEl || !btn || !tab || !act) return;
      const home = (btn.parentElement?.offsetLeft ?? 0) + btn.offsetWidth / 2;
      shade.current?.setAttribute("y2", String(pillEl.offsetHeight));
      m.box = {
        w: pillEl.offsetWidth,
        h: pillEl.offsetHeight,
        btn: btn.offsetWidth,
        home,
        actR: act.offsetHeight / 2,
        beadW: tab.offsetWidth,
        beadH: tab.offsetHeight,
      };
      const l = tab.offsetLeft;
      if (!m.ready) {
        m.ready = true;
        m.left = spring(l);
        m.right = spring(l + tab.offsetWidth);
        m.plus = spring(m.reduced ? home : m.box.w - m.box.h / 2);
        el.dataset.ready = "true";
      }
      m.left.to = l;
      m.right.to = l + tab.offsetWidth;
      m.plus.to = home;
      spread(latest.current.open);
      draw();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, [draw, spread]);

  useEffect(() => aim(active), [active, aim]);

  useEffect(() => {
    // Opening kicks the button back against the dock, so it splits off a second time.
    const m = sim.current;
    if (open && !m.reduced) m.plus.v -= m.box.btn * 5.4;
    spread(open);
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-plus]")) setOpen(false);
    };
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      plus.current?.focus();
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", esc);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", esc);
    };
  }, [open, spread]);

  const choose = (index: number, view: View | null = null) => {
    setActive(index);
    setMade(view);
  };

  const onKey = (e: KeyboardEvent) => {
    const n = tabs.length;
    const next = {
      ArrowRight: (active + 1) % n,
      ArrowLeft: (active + n - 1) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next);
    tabEls.current[next]?.focus();
  };

  const view = made ?? views[active];

  return (
    <>
      <IconDefs />
      <div
        id="dock-view"
        role="tabpanel"
        aria-labelledby={`dock-tab-${tabs[active].id}`}
        className={s.view}
      >
        <div key={view.title} className={s.words}>
          <h2 className={s.title}>{view.title}</h2>
          <p className={s.line} role="status">
            {view.line}
          </p>
        </div>
      </div>

      <div ref={bar} className={s.bar} data-open={open}>
        <svg className={s.glass} aria-hidden="true">
          <defs>
            <linearGradient
              ref={shade}
              id="dock-glass"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="0"
              y2="140"
            >
              <stop offset="0" className={s.glassTop} />
              <stop offset="1" className={s.glassEnd} />
            </linearGradient>
          </defs>
          <path ref={rim} className={s.rim} />
          <path ref={body} fill="url(#dock-glass)" />
          <path ref={bead} className={s.bead} />
        </svg>

        <div ref={list} className={s.pill} role="tablist" aria-label="Desk">
          {tabs.map(({ id, label, Icon }, i) => (
            <button
              key={id}
              ref={(el) => {
                tabEls.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`dock-tab-${id}`}
              aria-label={label}
              aria-selected={i === active}
              aria-controls="dock-view"
              tabIndex={i === active ? 0 : -1}
              className={s.tab}
              onClick={() => choose(i)}
              onKeyDown={onKey}
            >
              <Icon />
            </button>
          ))}
        </div>

        <div data-plus className={s.more}>
          <button
            ref={plus}
            type="button"
            className={s.plus}
            aria-label={open ? "Close" : "Add something"}
            aria-expanded={open}
            aria-controls="dock-actions"
            onClick={() => setOpen(!open)}
          >
            <Plus aria-hidden="true" />
          </button>
          <div id="dock-actions" className={s.actions}>
            {actions.map(({ label, tab, Icon, made: result }, i) => (
              <button
                key={label}
                ref={(el) => {
                  actEls.current[i] = el;
                }}
                type="button"
                className={s.action}
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
                onClick={() => {
                  setOpen(false);
                  choose(tab, result);
                  tabEls.current[tab]?.focus({ preventScroll: true });
                }}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
