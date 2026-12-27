import s from "./voices-cans.module.css";

/** A can on its side, seen from the side. The string comes out of the closed end, on the left. */
export function Can({
  tin,
  label,
  flip,
}: {
  tin: "sky" | "tomato";
  label: string[];
  flip?: boolean;
}) {
  return (
    <svg viewBox="0 0 240 180" data-tin={tin} aria-hidden="true">
      <g transform={flip ? "matrix(-1 0 0 1 240 0)" : undefined}>
        <path className={s.body} d="M14 12H214V168H14Z" />
        <path className={s.light} d="M14 30H214V46H14Z" />
        <path className={s.dark} d="M14 136H214V168H14Z" />
        <path className={s.paper} d="M46 12H168V168H46Z" />
        <path className={s.shadow} d="M46 136H168V168H46Z" />
        <rect className={s.rim} x="4" y="6" width="14" height="168" rx="6" />
        <ellipse className={s.mouth} cx="214" cy="90" rx="20" ry="80" />
        <circle className={s.knot} cx="3" cy="90" r="7" />
      </g>
      {label.map((t, i) => (
        <text
          key={t}
          x={flip ? 133 : 107}
          y={label.length > 1 ? 71 + i * 38 : 90}
          fontSize={label.length > 1 ? 38 : 66}
        >
          {t}
        </text>
      ))}
    </svg>
  );
}

/** The same can standing up, small, for the shelf. */
export function Tin({ tin, label }: { tin: "sky" | "tomato"; label: string }) {
  return (
    <svg viewBox="0 0 64 76" data-tin={tin} aria-hidden="true">
      <path className={s.body} d="M5 7H59V69q0 4-4 4H9q-4 0-4-4Z" />
      <path className={s.dark} d="M49 7H59V69q0 4-4 4H49Z" />
      <path className={s.paper} d="M5 21H59V59H5Z" />
      <path className={s.shadow} d="M49 21H59V59H49Z" />
      <rect className={s.rim} x="2" y="3" width="60" height="7" rx="3.5" />
      <rect className={s.rim} x="2" y="67" width="60" height="7" rx="3.5" />
      <text x="30" y="41" fontSize="23">
        {label}
      </text>
    </svg>
  );
}
