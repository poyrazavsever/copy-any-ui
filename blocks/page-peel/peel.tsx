"use client";

import {
  type FormEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Bloom, curlPainter, cut, type Fold, flatPainter } from "./curl";
import { printFlower } from "./flower";
import s from "./page-peel.module.css";

type Point = { x: number; y: number };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const unhex = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.trim().slice(i, i + 2), 16) / 255);

/** Where the page has to fold so that its lower right corner lands on `c`. */
function foldTo(c: Point, w: number, h: number, flat: boolean): Fold {
  const dx = w - c.x;
  const dy = h - c.y;
  const len = Math.max(0.01, Math.hypot(dx, dy));
  const r = flat ? 0 : Math.min(clamp(Math.min(w, h) * 0.075, 32, 84), len * 0.2);
  const nx = dx / len;
  const ny = dy / len;
  return { nx, ny, r, line: w * nx + h * ny - (len + Math.PI * r) / 2 };
}

/** The point of the page lying above `p`, or nothing if the turned part does not reach it. */
function onFlap(p: Point, f: Fold, w: number, h: number) {
  const u = p.x * f.nx + p.y * f.ny - f.line;
  if (u > f.r) return false;
  const arc = u > 0 ? f.r * (Math.PI - Math.asin(u / f.r)) : Math.PI * f.r - u;
  const x = p.x + f.nx * (arc - u);
  const y = p.y + f.ny * (arc - u);
  return x > 0 && y > 0 && x < w && y < h;
}

export function Peel({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [mail, setMail] = useState("");
  const [sent, setSent] = useState(false);

  const m = useRef({
    w: 0,
    h: 0,
    at: { x: 0, y: 0 },
    v: { x: 0, y: 0 },
    to: { x: 0, y: 0 },
    rest: { x: 0, y: 0 },
    wide: { x: 0, y: 0 },
    bloom: { x: 0, y: 0, size: 1 } as Bloom,
    fold: { nx: 0.7, ny: 0.7, line: 1e6, r: 1 } as Fold,
    open: false,
    near: false,
    held: false,
    moved: false,
    slip: { x: 0, y: 0 },
    down: { x: 0, y: 0 },
    stiff: 60,
    damp: 12.5,
    frame: 0,
    last: 0,
  });
  const wake = useRef(() => {});

  /** 0 at rest, 1 when the page is as far open as the form needs. */
  const along = (p: Point) => {
    const { rest, wide } = m.current;
    const dx = wide.x - rest.x;
    const dy = wide.y - rest.y;
    return ((p.x - rest.x) * dx + (p.y - rest.y) * dy) / (dx * dx + dy * dy || 1);
  };
  const alongRef = useRef(along);
  alongRef.current = along;

  useEffect(() => {
    const el = root.current;
    const board = canvas.current;
    if (!el || !board) return;
    const k = m.current;
    const curl = curlPainter(board);
    const flat = !curl;
    const painter = curl ?? flatPainter(board);
    if (!painter) return;

    const ink = getComputedStyle(el);
    const back = ink.getPropertyValue("--sec-back").trim();
    painter.colours(unhex(ink.getPropertyValue("--sec-bg")), unhex(back));
    painter.print(
      printFlower(el.clientWidth < 700 ? 1024 : 2048, {
        paper: back,
        leaf: ink.getPropertyValue("--sec-leaf").trim(),
        inks: [1, 2, 3, 4, 5].map((i) => ink.getPropertyValue(`--sec-ink-${i}`).trim()),
      }),
    );

    const show = () => {
      const { w, h, at } = k;
      const f = foldTo(at, w, h, flat);
      k.fold = f;
      painter.draw(f, k.bloom);
      const page = [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ];
      // One pixel under the canvas, so no seam shows between the two.
      const kept = cut(page, { ...f, line: f.line + 1 }, false);
      if (front.current)
        front.current.style.clipPath = `polygon(${kept.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

      const t = alongRef.current(at);
      if (sheet.current) sheet.current.style.opacity = String(clamp((t - 0.35) * 2.2, 0, 1));
      if (tab.current) {
        // Glued to the back of the page: it turns with the corner and slides in as the page opens.
        const { nx, ny } = f;
        const rx = 2 * nx * ny;
        const ry = 2 * ny * ny - 1;
        const wide = tab.current.offsetWidth;
        const out = (wide - 24) * (1 - clamp((t - 0.5) / 0.4, 0, 1)) - 8;
        const dx = 2 * nx * nx - 1;
        const x = at.x - rx * out + dx * 30;
        const y = at.y - ry * out + rx * 30;
        tab.current.style.transform = `matrix(${rx}, ${ry}, ${dx}, ${rx}, ${x}, ${y})`;
        tab.current.style.visibility = t > 0.93 ? "hidden" : "";
      }
    };

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const first = !k.w;
      Object.assign(k, { w, h });
      painter.resize(w, h);
      const tall = w < h;
      k.rest = tall ? { x: w * 0.38, y: h * 0.6 } : { x: w * 0.612, y: h * 0.41 };

      // Open just far enough to clear the form.
      const box = form.current?.getBoundingClientRect();
      const base = el.getBoundingClientRect();
      const nx = clamp(0.3 + (w / h - 0.46) * 0.39, 0.3, 0.76);
      const ny = Math.sqrt(1 - nx * nx);
      const r = clamp(Math.min(w, h) * 0.075, 32, 84);
      const line = ((box?.left ?? w) - base.left) * nx + ((box?.top ?? h) - base.top) * ny - r - 22;
      const reach = w * nx + h * ny - line;
      k.wide = { x: w - nx * (2 * reach - Math.PI * r), y: h - ny * (2 * reach - Math.PI * r) };
      // The flower sits where the fold cuts it at rest and leaves it whole, or half, when open.
      k.bloom = tall
        ? { x: w * 0.57, y: h * 0.69, size: Math.min(w * 1.15, h * 0.62) }
        : { x: w - nx * reach * 0.86, y: h - ny * reach * 0.86, size: reach * 1.22 };

      k.to = k.open ? k.wide : k.rest;
      if (first && !calm()) k.at = { x: w - 1, y: h - 1 };
      else {
        k.at = { ...k.to };
        k.v = { x: 0, y: 0 };
      }
      show();
      el.dataset.ready = "";
      wake.current();
    };

    const step = (now: number) => {
      const dt = Math.min(0.03, (now - k.last) / 1000 || 0.016) / 2;
      k.last = now;
      const stiff = k.held ? 520 : k.stiff;
      const damp = k.held ? 40 : k.damp;
      for (let i = 0; i < 2; i++)
        for (const a of ["x", "y"] as const) {
          k.v[a] += ((k.to[a] - k.at[a]) * stiff - k.v[a] * damp) * dt;
          k.at[a] += k.v[a] * dt;
        }
      const still =
        !k.held &&
        Math.hypot(k.to.x - k.at.x, k.to.y - k.at.y) < 0.15 &&
        Math.hypot(k.v.x, k.v.y) < 2;
      if (still) k.at = { ...k.to };
      show();
      k.frame = still ? 0 : requestAnimationFrame(step);
    };
    wake.current = () => {
      if (calm()) {
        k.at = { ...k.to };
        k.v = { x: 0, y: 0 };
        show();
      } else if (!k.frame) {
        k.last = performance.now();
        k.frame = requestAnimationFrame(step);
      }
    };

    // A finger on the turned part pulls the page; anywhere else it scrolls as usual.
    const touch = (e: TouchEvent) => {
      const box = el.getBoundingClientRect();
      const { clientX, clientY } = e.touches[0];
      if (onFlap({ x: clientX - box.left, y: clientY - box.top }, k.fold, k.w, k.h))
        e.preventDefault();
    };
    el.addEventListener("touchstart", touch, { passive: false });

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("touchstart", touch);
      ro.disconnect();
      cancelAnimationFrame(k.frame);
      k.frame = 0;
      k.w = 0;
    };
  }, []);

  const turn = (next: boolean, focus: boolean) => {
    const k = m.current;
    k.open = next;
    k.to = next ? k.wide : k.rest;
    k.stiff = next ? 62 : 110;
    k.damp = next ? 14 : 13.5;
    setOpen(next);
    if (!next) setSent(false);
    wake.current();
    if (focus)
      setTimeout(
        () => (next ? field.current : tab.current)?.focus({ preventScroll: true }),
        next && !calm() ? 520 : 60,
      );
  };

  const turnRef = useRef(turn);
  turnRef.current = turn;

  const place = (e: ReactPointerEvent) => {
    const b = root.current?.getBoundingClientRect();
    return { x: e.clientX - (b?.left ?? 0), y: e.clientY - (b?.top ?? 0) };
  };
  const grip = (e: ReactPointerEvent) =>
    !!tab.current?.contains(e.target as Node) ||
    onFlap(place(e), m.current.fold, m.current.w, m.current.h);

  const press = (e: ReactPointerEvent) => {
    if (e.button || !grip(e)) return;
    const k = m.current;
    const p = place(e);
    k.held = true;
    k.moved = false;
    k.down = p;
    k.slip = { x: k.at.x - p.x, y: k.at.y - p.y };
    k.to = { ...k.at };
    root.current?.setPointerCapture(e.pointerId);
    if (!tab.current?.contains(e.target as Node)) e.preventDefault();
  };

  const move = (e: ReactPointerEvent) => {
    const k = m.current;
    const p = place(e);
    if (!k.held) {
      if (e.pointerType !== "mouse" || !root.current) return;
      const near = grip(e);
      if (near === k.near) return;
      k.near = near;
      root.current.dataset.near = near ? "yes" : "no";
      if (k.open) return;
      // A small lift to say: this comes off.
      const lift = near ? 0.045 : 0;
      k.to = {
        x: k.rest.x + (k.wide.x - k.rest.x) * lift,
        y: k.rest.y + (k.wide.y - k.rest.y) * lift,
      };
      wake.current();
      return;
    }
    if (Math.hypot(p.x - k.down.x, p.y - k.down.y) > 6) k.moved = true;
    if (!k.moved) return;
    // Paper gives up to the open position, then only a little.
    const want = { x: p.x + k.slip.x, y: p.y + k.slip.y };
    const dx = Math.max(12, k.w - want.x);
    const dy = Math.max(12, k.h - want.y);
    const len = Math.hypot(dx, dy);
    const most = Math.hypot(k.w - k.wide.x, k.h - k.wide.y);
    const give = len > most ? (most + (len - most) * 0.22) / len : 1;
    k.to = { x: k.w - dx * give, y: k.h - dy * give };
    wake.current();
  };

  const release = () => {
    const k = m.current;
    if (!k.held) return;
    k.held = false;
    if (!k.moved) {
      turn(!k.open, true);
      return;
    }
    const heading = along({ x: k.at.x + k.v.x * 0.16, y: k.at.y + k.v.y * 0.16 });
    turn(heading > 0.5, heading > 0.5);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    done.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && turnRef.current(false, true);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  return (
    <div
      ref={root}
      className={s.stage}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div ref={sheet} className={s.sheet} id="sign-in" inert={!open}>
        <div ref={form} className={s.form}>
          <div aria-live="polite">
            <h2>{sent ? "Look in your post" : "Welcome back"}</h2>
            <p>
              {sent
                ? `A link is on its way to ${mail}. It works for an hour.`
                : "We send you a link, no password."}
            </p>
          </div>
          {!sent && (
            <form onSubmit={send}>
              <label htmlFor="peel-mail">Email</label>
              <input
                ref={field}
                id="peel-mail"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={mail}
                onChange={(e) => setMail(e.target.value)}
              />
              <button type="submit">Send the link</button>
            </form>
          )}
          <button ref={done} type="button" className={s.back} onClick={() => turn(false, true)}>
            Put the page back
          </button>
        </div>
      </div>

      <div ref={front} className={s.front} inert={open}>
        {children}
      </div>

      <button
        ref={tab}
        type="button"
        className={s.tab}
        aria-expanded={open}
        aria-controls="sign-in"
        onClick={(e) => {
          // Pointer presses are settled on release; this is for the keyboard and assistive tools.
          if (e.detail === 0) turn(!open, true);
        }}
      >
        Sign in
      </button>
      <canvas ref={canvas} className={s.curl} />
    </div>
  );
}
