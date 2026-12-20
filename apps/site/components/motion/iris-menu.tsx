"use client";

import {
  type CSSProperties,
  Fragment,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { MenuPopItem } from "./menu-pop";
import { useMenuNav } from "./use-menu-nav";

/**
 * An account menu that opens like an iris from the avatar that opened it: a circle centred
 * on the button widens until it uncovers the whole panel, and closes back into the button.
 * The header (who you are) is uncovered first, the groups after it; the lines between groups
 * draw outward from the avatar's side. The circle's centre and size are measured from the
 * real button, so it works wherever the button sits. With reduced motion it fades.
 */
const css = `
.drape-iris { position: absolute; z-index: 30; top: calc(100% + 8px); width: 16.5rem; max-width: calc(100vw - 3rem);
  filter: drop-shadow(0 0 0.6px color-mix(in oklab, var(--foreground, #000) 30%, transparent)) drop-shadow(0 14px 24px rgb(0 0 0 / 0.16)); }
.drape-iris__panel { background: var(--popover, #fff); color: var(--popover-foreground, #000); border-radius: 14px;
  clip-path: circle(var(--r, 150%) at var(--ox, 100%) var(--oy, 0%));
  transition: clip-path var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out), visibility 0s; }
.drape-iris[data-closed] { pointer-events: none; }
.drape-iris[data-closed] .drape-iris__panel { clip-path: circle(0px at var(--ox, 100%) var(--oy, 0%)); visibility: hidden;
  transition: clip-path var(--dui-duration-base, 220ms) var(--dui-ease-in-out, ease-in-out), visibility 0s linear var(--dui-duration-base, 220ms); }
.drape-iris__panel:focus { outline: none; }
.drape-iris__row { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out), transform var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
  transition-delay: calc(60ms + var(--i, 0) * var(--dui-stagger, 40ms) * 0.6); }
.drape-iris[data-closed] .drape-iris__row { opacity: 0; transform: translateY(-6px); transition-delay: 0s; }
.drape-iris__rule { transform-origin: var(--rule-origin, right); transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); transition-delay: calc(80ms + var(--i, 0) * var(--dui-stagger, 40ms) * 0.6); }
.drape-iris[data-closed] .drape-iris__rule { transform: scaleX(0); transition-delay: 0s; transition-duration: 0s; }
@media (prefers-reduced-motion: reduce) {
  .drape-iris__panel, .drape-iris[data-closed] .drape-iris__panel { clip-path: none; transition: opacity var(--dui-duration-base, 200ms) linear, visibility 0s; }
  .drape-iris[data-closed] .drape-iris__panel { opacity: 0; transition: opacity var(--dui-duration-base, 200ms) linear, visibility 0s linear var(--dui-duration-base, 200ms); }
  .drape-iris__row, .drape-iris__rule { transform: none !important; transition-delay: 0s !important; }
}
`;

interface IrisMenuProps {
  /** What the button shows, usually an avatar. */
  trigger: ReactNode;
  /** The button's accessible name, e.g. "Account". */
  label: string;
  /** Who's signed in, drawn above the items. */
  header?: ReactNode;
  items: MenuPopItem[];
  align?: "start" | "end";
  triggerClassName?: string;
}

export function IrisMenu({
  trigger,
  label,
  header,
  items,
  align = "end",
  triggerClassName = "",
}: IrisMenuProps) {
  const id = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number; r: number } | null>(null);
  const nav = useMenuNav({
    count: items.length,
    labels: items.map((i) => i.label),
    isDisabled: (i) => !!items[i]?.disabled,
    onSelect: (i) => {
      items[i]?.onSelect?.();
      return undefined;
    },
  });

  // Centre the circle on the button and make it just big enough to reach the far corner.
  // Measured on mount and again on each open/close, before the browser paints.
  useLayoutEffect(() => {
    void nav.open;
    const t = nav.triggerRef.current?.getBoundingClientRect();
    const m = wrapRef.current?.getBoundingClientRect();
    if (!t || !m) return;
    const x = Math.round(t.left + t.width / 2 - m.left);
    const y = Math.round(t.top + t.height / 2 - m.top);
    const r = Math.ceil(
      Math.max(
        ...[0, m.width].flatMap((cx) => [0, m.height].map((cy) => Math.hypot(cx - x, cy - y))),
      ),
    );
    setOrigin({ x, y, r });
  }, [nav.open, nav.triggerRef]);

  return (
    <div ref={nav.rootRef} className="relative inline-block">
      <style href="drapeui-iris-menu" precedence="drapeui">
        {css}
      </style>
      <button
        ref={(el) => {
          nav.triggerRef.current = el;
        }}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={nav.open}
        aria-controls={`${id}-menu`}
        className={triggerClassName}
        onClick={(e) => (nav.open ? nav.close() : nav.openMenu(e.detail === 0 ? "first" : "menu"))}
        onKeyDown={nav.onTriggerKeyDown}
      >
        {trigger}
      </button>
      <div
        ref={wrapRef}
        className="drape-iris"
        data-closed={nav.open ? undefined : ""}
        style={
          {
            left: align === "end" ? "auto" : 0,
            right: align === "end" ? 0 : "auto",
            "--rule-origin": align === "end" ? "right" : "left",
            ...(origin
              ? { "--ox": `${origin.x}px`, "--oy": `${origin.y}px`, "--r": `${origin.r}px` }
              : {}),
          } as CSSProperties
        }
      >
        <div
          ref={nav.menuRef}
          id={`${id}-menu`}
          role="menu"
          aria-label={label}
          tabIndex={-1}
          inert={!nav.open}
          onKeyDown={nav.onMenuKeyDown}
          onPointerLeave={nav.onMenuPointerLeave}
          className="drape-iris__panel p-1.5"
        >
          {header && (
            <div
              className="drape-iris__row px-2.5 pt-2 pb-2.5"
              style={{ "--i": 0 } as CSSProperties}
            >
              {header}
            </div>
          )}
          {items.map((item, i) => (
            <Fragment key={item.label}>
              {(item.divider || (i === 0 && header)) && (
                <hr
                  className="drape-iris__rule -mx-1.5 my-1 border-border"
                  style={{ "--i": i } as CSSProperties}
                />
              )}
              <div
                {...nav.getItemProps(i)}
                tabIndex={-1}
                role="menuitem"
                style={{ "--i": i + 1 } as CSSProperties}
                className={`drape-iris__row group/item flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none ${
                  item.danger
                    ? "text-destructive data-active:bg-destructive/10"
                    : "data-active:bg-accent"
                }`}
              >
                {item.icon && (
                  <span
                    aria-hidden
                    className="grid size-4 shrink-0 place-items-center text-muted-foreground group-data-active/item:text-current [&_svg]:size-4"
                  >
                    {item.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.shortcut && (
                  <kbd className="font-sans text-xs tracking-wide text-muted-foreground">
                    {item.shortcut}
                  </kbd>
                )}
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
