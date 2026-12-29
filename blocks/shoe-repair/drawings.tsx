import s from "./shoe-repair.module.css";

export function Belt() {
  return (
    <svg
      className={s.belt}
      viewBox="0 0 1440 150"
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
    >
      <path d="M150 40H1290Q1344 40 1376 75Q1344 110 1290 110H150Z" className={s.strap} />
      <path
        d="M196 51H1286Q1328 52 1356 75Q1328 98 1286 99H196"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="12 8"
      />
      <path d="M72 24H164V126H72Z" fill="none" stroke="#fff" strokeWidth="16" />
      <path d="M168 75H62" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
      <path d="M220 32H250V118H220Z" className={s.loop} />
      <g className={s.hole}>
        <circle cx="1000" cy="75" r="8" />
        <circle cx="1056" cy="75" r="8" />
        <circle cx="1112" cy="75" r="8" />
        <circle cx="1168" cy="75" r="8" />
        <circle cx="1224" cy="75" r="8" />
      </g>
    </svg>
  );
}

const KEYS = {
  cylinder: (
    <>
      <path
        fillRule="evenodd"
        d="M62 8A52 52 0 1 0 108 84H122V80H334L352 60L334 40L320 52L304 40L288 54L270 40L254 52L238 40L222 54L206 40L190 52L174 40H122V36H108A52 52 0 0 0 62 8ZM40 46A14 14 0 1 1 40 74A14 14 0 0 1 40 46Z"
      />
      <path d="M128 66H326" className={s.groove} />
    </>
  ),
  mortice: (
    <path
      fillRule="evenodd"
      d="M58 8A52 52 0 1 0 108 70H124V78H140V70H286V110H304V94H316V110H334V70H352V50H140V42H124V50H108A52 52 0 0 0 58 8ZM58 32A28 28 0 1 1 58 88A28 28 0 0 1 58 32Z"
    />
  ),
  security: (
    <>
      <path
        fillRule="evenodd"
        d="M22 12H92L112 32V40H340L352 52V68L340 80H112V88L92 108H22L6 92V28ZM36 46A14 14 0 1 1 36 74A14 14 0 0 1 36 46Z"
      />
      <g className={s.dimples}>
        <circle cx="160" cy="54" r="5" />
        <circle cx="188" cy="66" r="7" />
        <circle cx="216" cy="54" r="7" />
        <circle cx="244" cy="66" r="5" />
        <circle cx="272" cy="54" r="7" />
        <circle cx="300" cy="66" r="7" />
        <circle cx="324" cy="56" r="5" />
      </g>
    </>
  ),
};

export function Key({ kind }: { kind: keyof typeof KEYS }) {
  return (
    <svg className={s.key} viewBox="0 0 360 120" aria-hidden="true">
      {KEYS[kind]}
    </svg>
  );
}
