"use client";

import { X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { tokenEase, tokenMs, trapTab, useEscape, usePresence } from "./overlay-utils";

/**
 * A toast that opens into a full dialog when you ask for the details. The dialog's surface
 * starts as the toast, same place, size and corners, and grows to its own size; the toast's
 * words fade as it leaves and the dialog's words arrive once there is room for them, so
 * nothing is ever stretched. Closing plays it back into the toast, which stays where it was.
 *
 * The surface is moved with transform only (FLIP), its corners corrected while it scales.
 * Focus goes into the dialog and back to the toast's button; Escape and the backdrop close
 * it. With reduced motion the two simply cross-fade.
 */
const css = `
.drape-tm { position: absolute; inset: 0; z-index: 30; pointer-events: none; }
.drape-tm__toast { position: absolute; right: 1rem; bottom: 1rem; z-index: 2; width: min(23rem, calc(100% - 2rem)); pointer-events: auto;
  animation: drape-tm-up var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both; }
.drape-tm__toast[data-state="closed"] { animation: drape-tm-down var(--dui-duration-base, 220ms) ease-in both; pointer-events: none; }
.drape-tm__face[data-hidden] { animation: drape-tm-fade var(--dui-duration-fast, 120ms) linear both; pointer-events: none; }
.drape-tm__face[data-back] { animation: drape-tm-fade var(--dui-duration-fast, 120ms) linear reverse both; }
.drape-tm__layer { position: absolute; inset: 0; z-index: 1; display: grid; place-items: center; padding: 1rem; pointer-events: auto; }
.drape-tm__backdrop { position: absolute; inset: 0; background: color-mix(in oklab, var(--background, #fff) 55%, transparent);
  animation: drape-tm-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) both; }
.drape-tm__panel { position: relative; width: min(28rem, 100%); outline: none; }
.drape-tm__surface { position: absolute; inset: 0; transform-origin: 0 0; }
.drape-tm__content { position: relative;
  animation: drape-tm-in var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out) calc(var(--dui-duration-slow, 360ms) * 0.55) both; }
.drape-tm__layer[data-state="closed"] { pointer-events: none; }
.drape-tm__layer[data-state="closed"] .drape-tm__content { animation: drape-tm-fade var(--dui-duration-fast, 120ms) linear both; }
.drape-tm__layer[data-state="closed"] .drape-tm__backdrop { animation: drape-tm-fade var(--dui-duration-slow, 360ms) ease-in both; }
@keyframes drape-tm-up { from { opacity: 0; transform: translateY(calc(100% + 1rem)); } }
@keyframes drape-tm-down { to { opacity: 0; transform: translateY(calc(100% + 1rem)); } }
@keyframes drape-tm-fade { to { opacity: 0; } }
@keyframes drape-tm-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .drape-tm__toast { animation-name: drape-tm-in; }
  .drape-tm__toast[data-state="closed"] { animation-name: drape-tm-fade; }
  .drape-tm__content { animation-delay: 0ms; }
}
`;

interface ToastMorphProps {
  /** Whether the toast is up. */
  shown: boolean;
  /** The × on the toast. */
  onDismiss: () => void;
  /** What the toast says: an icon, a line or two. */
  toast: ReactNode;
  /** Label of the toast's button that opens the details. */
  expandLabel?: string;
  /** Id of the dialog's heading. */
  labelledBy: string;
  /** The dialog. `collapse` plays it back into the toast. */
  detail: (collapse: () => void) => ReactNode;
  /** Shared by the toast and the dialog surface: background, border, shadow. Radius comes from `radius`. */
  surfaceClassName?: string;
  /** Corner radius in px, kept round while the surface scales. */
  radius?: number;
}

export function ToastMorph({
  shown,
  onDismiss,
  toast,
  expandLabel = "Details",
  labelledBy,
  detail,
  surfaceClassName = "bg-card border shadow-lg",
  radius = 14,
}: ToastMorphProps) {
  const toastPresence = usePresence(shown, 220);
  const [phase, setPhase] = useState<"toast" | "open" | "closing">("toast");
  const [back, setBack] = useState(false);
  const toastEl = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const expandBtn = useRef<HTMLButtonElement>(null);

  // Reset when the toast is gone.
  useEffect(() => {
    if (!shown) setPhase("toast");
  }, [shown]);

  /** Keyframe that lays the surface over the toast, corners corrected for the scale. */
  const atToast = useCallback(() => {
    const t = toastEl.current;
    const p = panel.current;
    if (!t || !p) return null;
    const tr = t.getBoundingClientRect();
    const pr = p.getBoundingClientRect();
    const sx = tr.width / pr.width;
    const sy = tr.height / pr.height;
    return {
      transform: `translate(${tr.left - pr.left}px, ${tr.top - pr.top}px) scale(${sx}, ${sy})`,
      borderRadius: `${radius / sx}px / ${radius / sy}px`,
    };
  }, [radius]);

  useLayoutEffect(() => {
    if (phase !== "open") return;
    const s = surface.current;
    const from = atToast();
    panel.current?.focus({ preventScroll: true });
    if (!s || !from) return;
    s.animate([from, { transform: "none", borderRadius: `${radius}px` }], {
      duration: tokenMs(s, "--dui-duration-slow", 360) * 1.2,
      easing: tokenEase(s, "--dui-ease-spring", "cubic-bezier(0.2, 0.8, 0.2, 1)"),
    });
  }, [phase, atToast, radius]);

  const collapse = useCallback(() => {
    if (phase !== "open") return;
    setPhase("closing");
    const s = surface.current;
    const to = atToast();
    const done = () => {
      setPhase("toast");
      setBack(true);
      expandBtn.current?.focus({ preventScroll: true });
    };
    const ms = s ? tokenMs(s, "--dui-duration-slow", 360) : 0;
    if (!s || !to || !ms) return done();
    const a = s.animate([{ transform: "none", borderRadius: `${radius}px` }, to], {
      duration: ms,
      delay: tokenMs(s, "--dui-duration-fast", 120) * 0.6,
      easing: tokenEase(s, "--dui-ease-out", "cubic-bezier(0.2, 0.8, 0.2, 1)"),
      fill: "forwards",
    });
    a.onfinish = done;
  }, [phase, atToast, radius]);

  useEscape(phase === "open", collapse);

  return (
    <div className="drape-tm">
      <style href="drapeui-toast-morph" precedence="drapeui">
        {css}
      </style>
      {toastPresence.mounted && (
        <div className="drape-tm__toast" data-state={toastPresence.state}>
          <div
            ref={toastEl}
            role="status"
            className={`drape-tm__face ${surfaceClassName}`}
            style={{ borderRadius: radius }}
            data-hidden={phase !== "toast" || undefined}
            data-back={(phase === "toast" && back) || undefined}
            onAnimationEnd={() => setBack(false)}
            inert={phase !== "toast"}
          >
            <div className="flex items-start gap-3 p-3.5">
              <div className="min-w-0 flex-1">{toast}</div>
              <button
                ref={expandBtn}
                type="button"
                aria-haspopup="dialog"
                onClick={() => setPhase("open")}
                className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                {expandLabel}
              </button>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={onDismiss}
                className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      {phase !== "toast" && (
        <div className="drape-tm__layer" data-state={phase === "open" ? "open" : "closed"}>
          <div className="drape-tm__backdrop" aria-hidden onPointerDown={collapse} />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            tabIndex={-1}
            className="drape-tm__panel"
            onKeyDown={trapTab}
          >
            <div
              ref={surface}
              aria-hidden
              className={`drape-tm__surface ${surfaceClassName}`}
              style={{ borderRadius: radius }}
            />
            <div className="drape-tm__content">{detail(collapse)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
