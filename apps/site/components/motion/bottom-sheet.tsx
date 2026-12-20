"use client";

import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { trapTab, useEscape, usePresence } from "./overlay-utils";

/**
 * A sheet that slides up from the bottom of its container and rests at snap points: half
 * open to peek, fully open to read. Drag the top bar (with a finger or a mouse) and it
 * follows; let go and it settles at the nearest snap, judged from where the flick was
 * heading, not only where it stopped. Pulled past the lowest snap, or flicked down, it
 * leaves. The handle is a button too, so the keyboard can expand and collapse it; Escape and
 * the backdrop close it. The backdrop's dimming follows the sheet as you drag.
 *
 * Only transform and opacity change. With reduced motion it still drags, but snaps instantly.
 */
const css = `
.drape-sheet { position: absolute; inset: 0; z-index: 30; overflow: hidden; }
.drape-sheet[data-state="closed"] { pointer-events: none; }
.drape-sheet__backdrop { position: absolute; inset: 0; background: color-mix(in oklab, var(--foreground, #000) 28%, transparent);
  opacity: var(--sheet-dim, 0); transition: opacity var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-sheet__panel { position: absolute; left: 0; right: 0; bottom: 0; height: calc(100% - 2.5rem);
  display: flex; flex-direction: column; outline: none;
  transform: translateY(var(--sheet-y, 100%));
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-sheet[data-state="closed"] .drape-sheet__panel { transition-duration: var(--dui-duration-base, 220ms); transition-timing-function: cubic-bezier(0.4, 0, 1, 1); }
.drape-sheet[data-dragging] .drape-sheet__panel, .drape-sheet[data-dragging] .drape-sheet__backdrop { transition: none; }
.drape-sheet__grab { cursor: grab; touch-action: none; user-select: none; }
.drape-sheet[data-dragging] .drape-sheet__grab { cursor: grabbing; }
.drape-sheet__handle { display: block; width: 2.5rem; height: 0.3rem; border-radius: 9999px; margin: 0.6rem auto 0.4rem;
  background: color-mix(in oklab, var(--foreground, #000) 22%, transparent); }
.drape-sheet__body { touch-action: pan-y; overscroll-behavior: contain; }
@media (prefers-reduced-motion: reduce) {
  .drape-sheet__panel, .drape-sheet__backdrop { transition: none; }
}
`;

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  /** Id of the sheet's heading. */
  labelledBy: string;
  /** Focus returns here when the sheet closes. */
  triggerRef?: RefObject<HTMLElement | null>;
  /** How much of the sheet shows at each resting point, lowest first. 1 = fully open. */
  snaps?: number[];
  /** The draggable top part: a title, a count. */
  header: ReactNode;
  /** Scrolls on its own below the header. */
  children: ReactNode;
  /** Classes for the panel: background, radius, border. */
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  labelledBy,
  triggerRef,
  snaps = [0.5, 1],
  header,
  children,
  className = "",
}: BottomSheetProps) {
  const { mounted, state } = usePresence(open, 360);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [snap, setSnap] = useState(0);
  const [placed, setPlaced] = useState(false);
  const drag = useRef<{
    start: number;
    from: number;
    last: number;
    t: number;
    v: number;
    moved: boolean;
  } | null>(null);
  const wasOpen = useRef(false);

  const offset = useCallback(
    (i: number) => (1 - snaps[i]) * (panel.current?.offsetHeight ?? 0),
    [snaps],
  );

  const place = useCallback(
    (y: number | null) => {
      const r = root.current;
      const h = panel.current?.offsetHeight ?? 1;
      if (!r) return;
      if (y === null) {
        r.style.setProperty("--sheet-y", "100%");
        r.style.setProperty("--sheet-dim", "0");
        return;
      }
      r.style.setProperty("--sheet-y", `${Math.round(y)}px`);
      const low = offset(0);
      r.style.setProperty(
        "--sheet-dim",
        String(Math.max(0, Math.min(1, (h - y) / (h - low || 1)))),
      );
    },
    [offset],
  );

  useEscape(open, onClose);

  // Open: start below the edge, then slide to the first snap on the next frame.
  useLayoutEffect(() => {
    if (!open) {
      place(null);
      setPlaced(false);
      return;
    }
    setSnap(0);
    place(null);
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        place(offset(0));
        setPlaced(true);
      }),
    );
    return () => cancelAnimationFrame(id);
  }, [open, place, offset]);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      panel.current?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef?.current?.focus({ preventScroll: true });
    }
  }, [open, triggerRef]);

  const goTo = (i: number) => {
    setSnap(i);
    place(offset(i));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!placed || e.button !== 0) return;
    drag.current = {
      start: e.clientY,
      from: offset(snap),
      last: e.clientY,
      t: e.timeStamp,
      v: 0,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.start;
    if (!d.moved && Math.abs(dy) < 4) return;
    if (!d.moved) {
      // Capture only once it's a drag, so a plain press still clicks the handle button.
      e.currentTarget.setPointerCapture(e.pointerId);
      root.current?.setAttribute("data-dragging", "");
    }
    d.moved = true;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.v = 0.8 * ((e.clientY - d.last) / dt) + 0.2 * d.v;
    d.last = e.clientY;
    d.t = e.timeStamp;
    let y = d.from + dy;
    if (y < 0) y = y * 0.2; // resist past fully open
    place(y);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    root.current?.removeAttribute("data-dragging");
    if (!d.moved) {
      drag.current = null;
      return;
    }
    const h = panel.current?.offsetHeight ?? 1;
    const y = d.from + (e.clientY - d.start);
    const projected = y + d.v * 160;
    const low = offset(0);
    if (projected > low + (h - low) * 0.4 || d.v > 1.1) {
      onClose();
    } else {
      let best = 0;
      for (let i = 1; i < snaps.length; i++)
        if (Math.abs(offset(i) - projected) < Math.abs(offset(best) - projected)) best = i;
      goTo(best);
    }
    // Keep `moved` until the click that follows a drag has been ignored.
    setTimeout(() => {
      drag.current = null;
    }, 0);
  };

  if (!mounted) return null;
  const top = snap === snaps.length - 1;
  return (
    <div ref={root} className="drape-sheet" data-state={state}>
      <style href="drapeui-bottom-sheet" precedence="drapeui">
        {css}
      </style>
      <div className="drape-sheet__backdrop" aria-hidden onPointerDown={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`drape-sheet__panel ${className}`}
        onKeyDown={trapTab}
      >
        <div
          className="drape-sheet__grab shrink-0"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <button
            type="button"
            className="block w-full rounded-t-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={top ? "Collapse sheet" : "Expand sheet"}
            onClick={() => {
              if (drag.current?.moved) return;
              goTo(top ? 0 : snaps.length - 1);
            }}
          >
            <span className="drape-sheet__handle" />
          </button>
          {header}
        </div>
        <div className="drape-sheet__body min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
