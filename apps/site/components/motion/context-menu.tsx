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
 * A right-click menu that opens exactly where you clicked, growing from that point. A small
 * ring marks the spot as it opens. Near an edge it flips to the side with room and grows
 * from the matching corner, so it never hangs off the area. Long-press does the same on touch,
 * and the Menu key or Shift+F10 opens it at the focused element. Right-click again elsewhere
 * and it moves there. With reduced motion it fades in place and the ring is skipped.
 */
const css = `
.drape-ctx { position: relative; -webkit-touch-callout: none; }
.drape-ctx__menu { position: absolute; z-index: 30; left: 0; top: 0; min-width: 12.5rem; transform-origin: var(--ox, left) var(--oy, top);
  translate: var(--x, 0) var(--y, 0);
  transition: opacity var(--dui-duration-fast, 120ms) var(--dui-ease-out, ease-out), scale var(--dui-duration-base, 200ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), visibility 0s; }
.drape-ctx__menu[data-closed] { opacity: 0; scale: 0.88; visibility: hidden; pointer-events: none;
  transition: opacity var(--dui-duration-fast, 120ms) linear, scale 0s linear var(--dui-duration-fast, 120ms), visibility 0s linear var(--dui-duration-fast, 120ms); }
.drape-ctx__menu:focus { outline: none; }
.drape-ctx__ring { position: absolute; z-index: 29; left: 0; top: 0; width: 28px; height: 28px; margin: -14px 0 0 -14px; border-radius: 9999px; pointer-events: none;
  border: 1.5px solid var(--ring, currentColor); translate: var(--x) var(--y); opacity: 0;
  animation: drape-ctx-ring calc(var(--dui-duration-slow, 360ms) * 1.3) var(--dui-ease-out, ease-out) both; }
@keyframes drape-ctx-ring { from { opacity: 0.8; transform: scale(0.3); } to { opacity: 0; transform: scale(1.4); } }
@media (prefers-reduced-motion: reduce) {
  .drape-ctx__menu, .drape-ctx__menu[data-closed] { scale: 1; }
  .drape-ctx__ring { display: none; }
}
`;

interface ContextMenuProps {
  /** The area's accessible name. */
  label: string;
  /** The menu's accessible name. */
  menuLabel?: string;
  items: MenuPopItem[];
  /** Called as it opens, with the element that was right-clicked or focused. */
  onOpen?: (target: Element | null) => void;
  children: ReactNode;
  className?: string;
}

export function ContextMenu({
  label,
  menuLabel = "Actions",
  items,
  onOpen,
  children,
  className = "",
}: ContextMenuProps) {
  const id = useId();
  const [at, setAt] = useState<{ x: number; y: number; n: number; ring: boolean } | null>(null);
  const [place, setPlace] = useState<{ x: number; y: number; ox: string; oy: string } | null>(null);
  const press = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  const nav = useMenuNav({
    count: items.length,
    labels: items.map((i) => i.label),
    isDisabled: (i) => !!items[i]?.disabled,
    onSelect: (i) => {
      items[i]?.onSelect?.();
      return undefined;
    },
  });

  const openAt = (
    clientX: number,
    clientY: number,
    target: Element | null,
    ring: boolean,
    keyboard: boolean,
  ) => {
    const area = nav.rootRef.current?.getBoundingClientRect();
    if (!area) return;
    onOpen?.(target);
    if (target instanceof HTMLElement && keyboard) nav.triggerRef.current = target;
    else nav.triggerRef.current = nav.rootRef.current;
    setAt((a) => ({
      x: Math.round(clientX - area.left),
      y: Math.round(clientY - area.top),
      n: (a?.n ?? 0) + 1,
      ring,
    }));
    nav.openMenu(keyboard ? "first" : "menu");
  };

  // Flip to the side with room, and grow from the corner nearest the pointer.
  useLayoutEffect(() => {
    const area = nav.rootRef.current;
    const menu = nav.menuRef.current;
    if (!at || !area || !menu) return;
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const flipX = at.x + w > area.clientWidth - 6 && at.x - w >= 6;
    const flipY = at.y + h > area.clientHeight - 6 && at.y - h >= 6;
    const x = flipX ? at.x - w : Math.max(6, Math.min(at.x, area.clientWidth - w - 6));
    const y = flipY ? at.y - h : Math.max(6, Math.min(at.y, area.clientHeight - h - 6));
    setPlace({ x, y, ox: flipX ? "right" : "left", oy: flipY ? "bottom" : "top" });
  }, [at, nav.rootRef, nav.menuRef]);

  const cancelPress = () => {
    if (press.current) clearTimeout(press.current.t);
    press.current = null;
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled area, not a form fieldset.
    <div
      ref={nav.rootRef}
      aria-label={label}
      role="group"
      className={`drape-ctx select-none ${className}`}
      onContextMenu={(e) => {
        e.preventDefault();
        if (e.button === 0 && e.clientX === 0 && e.clientY === 0) return;
        openAt(e.clientX, e.clientY, e.target as Element, true, false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
          e.preventDefault();
          const el = document.activeElement;
          const r = (
            el instanceof HTMLElement && nav.rootRef.current?.contains(el)
              ? el
              : nav.rootRef.current
          )?.getBoundingClientRect();
          if (r) openAt(r.left + r.width / 2, r.top + r.height / 2, el, false, true);
        }
      }}
      onPointerDown={(e) => {
        // A press on the area (outside the menu) closes it, like a press anywhere else.
        if (nav.open && e.button === 0 && !nav.menuRef.current?.contains(e.target as Node))
          nav.close(false);
        if (e.pointerType !== "touch") return;
        const { clientX: x, clientY: y, target } = e;
        cancelPress();
        press.current = {
          t: setTimeout(() => openAt(x, y, target as Element, true, false), 500),
          x,
          y,
        };
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelPress();
      }}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
    >
      <style href="drapeui-context-menu" precedence="drapeui">
        {css}
      </style>
      {children}
      {at?.ring && nav.open && (
        <span
          key={at.n}
          aria-hidden
          className="drape-ctx__ring"
          style={{ "--x": `${at.x}px`, "--y": `${at.y}px` } as CSSProperties}
        />
      )}
      <div
        ref={nav.menuRef}
        id={`${id}-menu`}
        role="menu"
        aria-label={menuLabel}
        tabIndex={-1}
        inert={!nav.open}
        data-closed={nav.open && place ? undefined : ""}
        onKeyDown={nav.onMenuKeyDown}
        onPointerLeave={nav.onMenuPointerLeave}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        style={
          place
            ? ({
                "--x": `${place.x}px`,
                "--y": `${place.y}px`,
                "--ox": place.ox,
                "--oy": place.oy,
              } as CSSProperties)
            : undefined
        }
        className="drape-ctx__menu rounded-xl border bg-popover p-1 text-popover-foreground shadow-xl shadow-black/15"
      >
        {items.map((item, i) => (
          <Fragment key={item.label}>
            {item.divider && i > 0 && <hr className="-mx-1 my-1 border-border" />}
            <div
              {...nav.getItemProps(i)}
              tabIndex={-1}
              role="menuitem"
              className={`group/item flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none aria-disabled:opacity-45 ${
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
                <kbd className="ml-3 font-sans text-xs tracking-wide text-muted-foreground">
                  {item.shortcut}
                </kbd>
              )}
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
