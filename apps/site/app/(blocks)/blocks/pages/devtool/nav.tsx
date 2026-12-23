"use client";

import { useRef } from "react";
import s from "./devtool.module.css";

const links = [
  ["#hiss", "New: Hiss"],
  ["#how", "How we work"],
  ["#apps", "All apps"],
  ["#write", "Write to us"],
];

export function Nav() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  return (
    <>
      <button
        type="button"
        className={s.menuButton}
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
      >
        Menu
        <span className={s.lines} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a modal dialog */}
      <dialog
        ref={menu}
        className={s.menu}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <nav aria-label="Main" className={s.menuBody}>
          <button type="button" className={s.menuButton} onClick={close}>
            Close
          </button>
          <ul>
            {links.map(([href, label]) => (
              <li key={href}>
                <a href={href} onClick={close}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
