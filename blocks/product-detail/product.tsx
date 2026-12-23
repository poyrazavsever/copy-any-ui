"use client";

import { Minus, Plus } from "lucide-react";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Bottle, useTurn } from "./bottle";
import { type Scent, scents, sizes, type ViewId, views } from "./data";
import s from "./product-detail.module.css";

// Bottle photo: Camille Brodard on Unsplash, cut out and tinted per scent.

const ZOOM = 2;
type Layer = { key: number; scent: Scent; x: number; y: number };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Product({ titleId }: { titleId: string }) {
  const [scent, setScent] = useState(scents[0]);
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, scent: scents[0], x: 0, y: 0 }]);
  const [size, setSize] = useState<(typeof sizes)[number]>(sizes[1]);
  const [count, setCount] = useState(1);
  const [added, setAdded] = useState(0);
  const [view, setView] = useState<ViewId>("front");
  const [open, setOpen] = useState<string | null>("Ingredients");
  const turn = useTurn();
  const spin = useRef({ to: 0, v: 0, raf: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const keys = useRef(0);

  const spinTo = useCallback(
    (to: number) => {
      const sp = spin.current;
      const t = turn.current;
      const paint = () => {
        for (const d of t.draw) d();
      };
      sp.to = to;
      if (calm()) {
        t.angle = to;
        paint();
        return;
      }
      if (sp.raf) return;
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min((now - last) / 1000, 1 / 30) / 4;
        last = now;
        for (let i = 0; i < 4; i++) {
          sp.v += ((sp.to - t.angle) * 30 - sp.v * 8.4) * dt;
          t.angle += sp.v * dt;
        }
        const done = Math.abs(sp.to - t.angle) < 0.05 && Math.abs(sp.v) < 0.6;
        if (done) {
          t.angle = sp.to;
          sp.v = 0;
        }
        paint();
        sp.raf = done ? 0 : requestAnimationFrame(step);
      };
      sp.raf = requestAnimationFrame(step);
    },
    [turn],
  );

  useEffect(() => {
    const sp = spin.current;
    return () => {
      cancelAnimationFrame(sp.raf);
      sp.raf = 0;
    };
  }, []);

  const choose = (next: Scent, swatch: HTMLElement) => {
    if (next.id === scent.id || !wrap.current) return;
    const a = swatch.getBoundingClientRect();
    const b = wrap.current.getBoundingClientRect();
    setScent(next);
    const layer = {
      key: ++keys.current,
      scent: next,
      x: a.left + a.width / 2 - b.left,
      y: a.top + a.height / 2 - b.top,
    };
    if (calm()) {
      setLayers([layer]);
      return;
    }
    setLayers((l) => [...l, layer]);
    spinTo(spin.current.to + 360);
  };

  const settle = useCallback((key: number) => {
    setLayers((l) => {
      const i = l.findIndex((x) => x.key === key);
      return i > 0 ? l.slice(i) : l;
    });
  }, []);

  const look = (id: ViewId, angle: number) => {
    setView(id);
    const base = Math.floor(spin.current.to / 360) * 360;
    spinTo(base + angle);
  };

  const addToBag = () => {
    setAdded((n) => n + count);
  };
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (!added) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1900);
    return () => clearTimeout(t);
  }, [added]);

  const rows: [string, string][] = [
    ["Ingredients", scent.ingredients],
    ["How to use", "One pump on wet hands, twenty seconds, rinse. It foams less than you expect."],
    ["Refills", "Send the empty back in its box, or refill at home from a one litre pouch."],
  ];

  return (
    <div ref={wrap} className={s.wrap} data-scent={scent.id}>
      {layers.map((l, i) => (
        <SceneLayer key={l.key} layer={l} wipe={i > 0} onDone={settle}>
          <div className={s.panel}>
            <Bottle scent={l.scent} view={view} turn={turn} sharp={1.6} />
          </div>
        </SceneLayer>
      ))}

      <div className={s.layout}>
        <div className={s.media}>
          <Magnifier label={`${scent.name} hand wash, ${view} view`}>
            <Bottle scent={scent} view={view} turn={turn} sharp={ZOOM} />
          </Magnifier>
          <div className={s.thumbs}>
            {views.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-label={`${v.label} view`}
                aria-pressed={view === v.id}
                onClick={() => look(v.id, v.turn)}
              >
                <Bottle scent={scent} view={v.id} fixed={v.turn} sharp={1.5} />
              </button>
            ))}
          </div>
        </div>

        <div className={s.info}>
          <div className={s.titleRow}>
            <h2 id={titleId}>{scent.name}</h2>
            <p className={s.price}>€{size.price}</p>
          </div>
          <p className={s.note}>{scent.note}</p>

          <fieldset className={s.field}>
            <legend>Scent</legend>
            <div className={s.swatches}>
              {scents.map((x) => (
                <label key={x.id} data-scent={x.id} title={x.name}>
                  <input
                    type="radio"
                    name="product-scent"
                    checked={x.id === scent.id}
                    aria-label={x.name}
                    onChange={(e) => choose(x, e.currentTarget)}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={s.field}>
            <legend>Size</legend>
            <div className={s.sizes}>
              {sizes.map((x) => (
                <label key={x.ml}>
                  <input
                    type="radio"
                    name="product-size"
                    checked={x.ml === size.ml}
                    onChange={() => setSize(x)}
                  />
                  {x.ml} ml
                </label>
              ))}
            </div>
          </fieldset>

          <div className={s.buy}>
            <fieldset className={s.stepper}>
              <legend className={s.srOnly}>Quantity</legend>
              <button
                type="button"
                aria-label="One less"
                disabled={count === 1}
                onClick={() => setCount((n) => n - 1)}
              >
                <Minus aria-hidden />
              </button>
              <output>{count}</output>
              <button
                type="button"
                aria-label="One more"
                disabled={count === 9}
                onClick={() => setCount((n) => n + 1)}
              >
                <Plus aria-hidden />
              </button>
            </fieldset>
            <button type="button" className={s.add} onClick={addToBag}>
              {flash ? `Added, ${added} in your bag` : `Add to bag, €${size.price * count}`}
            </button>
            <p className={s.srOnly} aria-live="polite">
              {flash ? `${added} in your bag` : ""}
            </p>
          </div>

          <div className={s.rows}>
            {rows.map(([name, text]) => {
              const on = open === name;
              const id = `product-${name.toLowerCase().replaceAll(" ", "-")}`;
              return (
                <div key={name} className={s.row} data-open={on || undefined}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={id}
                      onClick={() => setOpen(on ? null : name)}
                    >
                      {name}
                      <Plus aria-hidden />
                    </button>
                  </h3>
                  <div id={id} className={s.fold} inert={!on}>
                    <p>{text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** One full copy of the scene in one scent. A new one opens as a circle from the pressed swatch. */
function SceneLayer({
  layer,
  wipe,
  onDone,
  children,
}: {
  layer: Layer;
  wipe: boolean;
  onDone: (key: number) => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(wipe);
  const { key, x, y } = layer;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !first.current) return;
    const far = Math.hypot(Math.max(x, el.offsetWidth - x), Math.max(y, el.offsetHeight - y));
    const a = el.animate(
      [
        { clipPath: `circle(14px at ${x}px ${y}px)` },
        { clipPath: `circle(${far}px at ${x}px ${y}px)` },
      ],
      { duration: 1050, easing: "cubic-bezier(0.5, 0, 0.15, 1)", fill: "both" },
    );
    a.onfinish = () => {
      first.current = false;
      a.cancel();
      onDone(key);
    };
    return () => {
      a.onfinish = null;
      a.cancel();
    };
  }, [key, x, y, onDone]);

  return (
    <div ref={ref} className={s.layer} data-scent={layer.scent.id}>
      <div className={s.layout}>{children}</div>
    </div>
  );
}

/** Round loupe that follows the pointer over the photo; on touch, press and move. */
function Magnifier({ label, children }: { label: string; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const place = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.style.setProperty("--pw", `${r.width}px`);
    el.style.setProperty("--ph", `${r.height}px`);
  };

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={s.magnifier}
      data-on={on || undefined}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        place(e);
        setOn(true);
      }}
      onPointerDown={(e) => {
        place(e);
        setOn(true);
      }}
      onPointerMove={place}
      onPointerUp={(e) => e.pointerType !== "mouse" && setOn(false)}
      onPointerCancel={() => setOn(false)}
      onPointerLeave={() => setOn(false)}
    >
      <div className={s.lens}>
        <div className={s.lensScene} style={{ "--zoom": ZOOM } as React.CSSProperties}>
          {children}
        </div>
      </div>
    </div>
  );
}
