import s from "./nursery-day.module.css";

/** The coat, hanging from its loop at 100,13. The sleeves have a class so they can lag behind. */
export function CoatShape() {
  return (
    <>
      <path d="M92 26C88 4 112 4 108 26" fill="none" stroke="#3b1736" strokeWidth="5" />
      <g className={s.sleeve}>
        <path d="M64 50C42 58 34 88 27 146L23 178Q38 187 54 182L72 104Z" fill="#cf3a25" />
        <path d="M25 162L23 178Q38 187 54 182L57 167Q40 171 25 162Z" fill="#a92b1c" />
      </g>
      <g className={s.sleeve}>
        <path d="M136 50C158 58 166 88 173 146L177 178Q162 187 146 182L128 104Z" fill="#b8301e" />
        <path d="M175 162L177 178Q162 187 146 182L143 167Q160 171 175 162Z" fill="#8f2216" />
      </g>
      <path
        d="M66 46C80 34 120 34 134 46C142 60 147 90 150 130L158 224Q100 244 42 224L50 130C53 90 58 60 66 46Z"
        fill="#e8492f"
      />
      <path d="M100 60H132C142 74 147 100 150 130L158 224Q130 233 100 234Z" fill="#d63f28" />
      <path d="M100 80V234" stroke="#a92b1c" strokeWidth="4" />
      <path d="M58 168H86V196Q72 203 56 196Z" fill="#cf3a25" />
      <path d="M114 168H142L144 196Q128 203 114 196Z" fill="#b8301e" />
      <path
        d="M100 20C130 18 148 44 142 78C130 96 70 96 58 78C52 44 70 18 100 20Z"
        fill="#f2593d"
      />
      <path
        d="M100 40C120 40 130 56 126 76C114 86 86 86 74 76C70 56 80 40 100 40Z"
        fill="#8f2216"
      />
      <g fill="#fff3ea">
        <circle cx="109" cy="112" r="5.5" />
        <circle cx="109" cy="146" r="5.5" />
        <circle cx="109" cy="180" r="5.5" />
      </g>
    </>
  );
}

/** Drawn once per page; the small coats of the fee calculator point at it. */
export function CoatSymbol() {
  return (
    <svg className={s.srOnly} aria-hidden="true">
      <symbol id="nd-coat" viewBox="0 0 200 244">
        <CoatShape />
      </symbol>
    </svg>
  );
}
