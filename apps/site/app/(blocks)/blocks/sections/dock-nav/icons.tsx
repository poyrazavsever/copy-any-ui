import s from "./dock-nav.module.css";

/** Two-tone solid icons: an ink piece at the back, a pane of milky glass in front. */
export function IconDefs() {
  return (
    <svg className={s.defs} width="0" height="0" aria-hidden="true">
      <defs>
        <linearGradient id="dock-ink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.inkTop} />
          <stop offset="1" className={s.inkEnd} />
        </linearGradient>
        <linearGradient id="dock-pane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.paneTop} />
          <stop offset="1" className={s.paneEnd} />
        </linearGradient>
      </defs>
    </svg>
  );
}

const ink = "url(#dock-ink)";
const pane = { fill: "url(#dock-pane)", className: s.pane };

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="12" y="2" width="4.6" height="11" rx="2.3" fill={ink} />
      <rect x="31.4" y="2" width="4.6" height="11" rx="2.3" fill={ink} />
      <rect x="3" y="6" width="42" height="30" rx="9" fill={ink} />
      <rect x="3" y="16" width="42" height="30" rx="9" {...pane} />
      <text x="24" y="37.6" textAnchor="middle" className={s.date}>
        17
      </text>
    </svg>
  );
}

export function NotesIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="15" y="2" width="31" height="35" rx="9" fill={ink} />
      <rect x="2" y="11" width="31" height="35" rx="9" {...pane} />
      <path d="M10 24.5h15M10 32.5h9" className={s.stroke} />
    </svg>
  );
}

export function PeopleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="31" cy="11.5" r="8" fill={ink} />
      <path d="M17 42c0-11 5.5-18.5 14-18.5S46 30 46 38.5c0 2.5-1.3 3.5-3.5 3.5z" fill={ink} />
      <circle cx="17" cy="15.5" r="8.6" {...pane} />
      <path
        d="M2 41.5C2 33 8 27.5 17 27.5S32 33 32 41.5c0 2.5-1.3 3.5-3.5 3.5h-23C3.3 45 2 44 2 41.5z"
        {...pane}
      />
    </svg>
  );
}

export function FilesIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M2 12c0-4.5 2.5-7 7-7h7.5c2.5 0 4 .8 5.5 2.6l1 1.2c1 1.2 2 1.7 3.6 1.7H39c4.5 0 7 2.5 7 7V32H2z"
        fill={ink}
      />
      <rect x="2" y="17" width="44" height="28" rx="8.5" {...pane} />
    </svg>
  );
}
