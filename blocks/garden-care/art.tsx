import s from "./garden-care.module.css";

/** Where the cuttings go: a compost bay, a sack, a stack of logs, all on one ground line. */
export function CompostArt() {
  return (
    <svg className={s.wasteArt} viewBox="0 0 360 200" aria-hidden="true">
      <path d="M34 92C70 40 118 22 170 30c62-14 116 10 152 62v90H34z" fill="#a6d35c" />
      <path d="M170 30c62-14 116 10 152 62v90H210c30-60 10-120-40-152z" fill="#8abd43" />
      <g fill="#14472f">
        <rect x="20" y="70" width="16" height="130" />
        <rect x="324" y="70" width="16" height="130" />
        <rect x="20" y="92" width="320" height="22" />
        <rect x="20" y="126" width="320" height="22" />
        <rect x="20" y="160" width="320" height="22" />
      </g>
    </svg>
  );
}

export function SackArt() {
  return (
    <svg className={s.wasteArt} viewBox="0 0 220 200" aria-hidden="true">
      <path d="M40 62c10-34 36-44 62-34 30-18 68-4 78 34z" fill="#8abd43" />
      <path
        d="M52 64C52 20 84 20 84 64M136 64c0-44 32-44 32 0"
        fill="none"
        stroke="#14472f"
        strokeWidth="8"
      />
      <path d="M24 60h172l-12 140H36z" fill="#d42a17" />
      <path d="M150 60h46l-12 140h-40z" fill="#b32010" />
      <rect x="18" y="54" width="184" height="16" fill="#14472f" />
    </svg>
  );
}

const LOGS = [
  [36, 172],
  [92, 172],
  [148, 172],
  [204, 172],
  [64, 123],
  [120, 123],
  [176, 123],
  [92, 74],
  [148, 74],
] as const;

export function LogArt() {
  return (
    <svg className={s.wasteArt} viewBox="0 0 240 200" aria-hidden="true">
      {LOGS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="28" fill="#14472f" />
          <circle cx={x} cy={y} r="21" fill="#f5f9ef" />
          <circle cx={x} cy={y} r="11" fill="none" stroke="#a6d35c" strokeWidth="4" />
        </g>
      ))}
    </svg>
  );
}

/** A cut through the soil. Seven units are one centimetre: crocus 10, daffodil 15, tulip 20 deep. */
const ROW = [
  "tulip",
  "crocus",
  "daffodil",
  "tulip",
  "daffodil",
  "crocus",
  "tulip",
  "crocus",
  "daffodil",
  "tulip",
  "crocus",
  "daffodil",
  "tulip",
].map((kind, i) => ({ kind, x: 60 + i * 110 }));

export function BulbArt() {
  return (
    <svg
      className={s.bulbArt}
      viewBox="0 0 1440 380"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <path
          id="gc-bulb"
          d="M0-34C6-20 24-14 24 6 24 20 13 28 0 28S-24 20-24 6C-24-14-6-20 0-34z"
        />
        <g id="gc-crocus">
          <path d="M0 236V156M0 170C-4 140-16 126-26 120M0 170C4 140 16 126 26 120" />
          <use href="#gc-bulb" transform="translate(0 240) scale(.62)" className={s.white} />
          <path
            d="M0 160C-22 146-22 116-13 98L0 116 13 98C22 116 22 146 0 160z"
            className={s.white}
          />
        </g>
        <g id="gc-daffodil">
          <path d="M0 260V60M0 180C-6 130-22 104-30 96M0 180C8 130 22 116 32 110" />
          <use href="#gc-bulb" transform="translate(0 275)" className={s.white} />
          <g transform="translate(0 56)" className={s.white}>
            <ellipse cy="-20" rx="11" ry="19" />
            <ellipse cy="-20" rx="11" ry="19" transform="rotate(60)" />
            <ellipse cy="-20" rx="11" ry="19" transform="rotate(120)" />
            <ellipse cy="-20" rx="11" ry="19" transform="rotate(180)" />
            <ellipse cy="-20" rx="11" ry="19" transform="rotate(240)" />
            <ellipse cy="-20" rx="11" ry="19" transform="rotate(300)" />
            <circle r="13" fill="#a6d35c" />
            <circle r="6" fill="#14472f" />
          </g>
        </g>
        <g id="gc-tulip">
          <path d="M0 300V80M0 180C-10 150-28 130-34 92M0 180C10 150 28 134 36 104" />
          <use href="#gc-bulb" transform="translate(0 310) scale(.92)" className={s.white} />
          <path
            d="M0 86C-30 82-32 48-24 20L-10 38 0 16 10 38 24 20C32 48 30 82 0 86z"
            className={s.white}
          />
        </g>
      </defs>
      <rect y="170" width="1440" height="250" fill="#b32010" />
      <g fill="none" stroke="#a6d35c" strokeWidth="7" strokeLinecap="round">
        {ROW.map((p) => (
          <use key={p.x} href={`#gc-${p.kind}`} x={p.x} />
        ))}
      </g>
    </svg>
  );
}

export function VanArt() {
  return (
    <svg className={s.vanArt} viewBox="0 0 760 330" aria-hidden="true">
      <rect x="44" y="54" width="690" height="236" rx="34" fill="#14472f" opacity=".2" />
      <g fill="#14472f">
        <rect x="566" y="14" width="22" height="34" rx="6" />
        <rect x="566" y="282" width="22" height="34" rx="6" />
      </g>
      <rect x="20" y="40" width="700" height="250" rx="34" fill="#1f6240" />
      <path
        d="M20 200h700v56a34 34 0 0 1-34 34H54a34 34 0 0 1-34-34z"
        fill="#14472f"
        opacity=".35"
      />
      <path
        d="M560 62c34 6 56 14 68 20 14 50 14 116 0 166-12 6-34 14-68 20 10-66 10-140 0-206z"
        fill="#eaf5da"
      />
      <path d="M560 62c34 6 56 14 68 20 5 18 8 38 10 58l-73 40c1-40 0-80-5-118z" fill="#fff" />
      <path d="M660 74c24 24 24 158 0 182" fill="none" stroke="#14472f" strokeWidth="4" />
      <path
        d="M704 66c8 6 12 16 12 26M704 264c8-6 12-16 12-26"
        stroke="#fff"
        strokeWidth="9"
        fill="none"
      />
      <g fill="#14472f">
        <rect x="96" y="58" width="14" height="214" />
        <rect x="286" y="58" width="14" height="214" />
        <rect x="476" y="58" width="14" height="214" />
      </g>
      <path
        d="M58 84H520M58 130H520M88 84v46M136 84v46M184 84v46M232 84v46M280 84v46M328 84v46M376 84v46M424 84v46M472 84v46"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M62 186H430" stroke="#a6d35c" strokeWidth="11" strokeLinecap="round" />
      <path
        d="M430 160v52h16v-52zM446 164h46M446 178h46M446 194h46M446 208h46"
        stroke="#d42a17"
        strokeWidth="7"
        fill="#d42a17"
        strokeLinecap="round"
      />
      <path d="M62 242H400" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d="M400 218h44c28 0 40 12 52 24-12 12-24 24-52 24h-44z" fill="#d42a17" />
    </svg>
  );
}

/** Three people from above: told apart by the hat. */
export function Hat({ kind }: { kind: "straw" | "cap" | "wool" }) {
  return (
    <svg className={s.hat} viewBox="0 0 120 120" aria-hidden="true">
      <rect x="12" y="50" width="106" height="50" rx="25" fill="#14472f" opacity=".18" />
      <g fill={kind === "straw" ? "#d42a17" : kind === "cap" ? "#14472f" : "#2f7d46"}>
        <rect x="8" y="42" width="104" height="48" rx="24" />
        <rect x="8" y="14" width="24" height="58" rx="12" />
        <rect x="88" y="14" width="24" height="58" rx="12" />
      </g>
      <circle cx="20" cy="15" r="10" fill="#fff" stroke="#14472f" strokeWidth="3" />
      <circle cx="100" cy="15" r="10" fill="#fff" stroke="#14472f" strokeWidth="3" />
      {kind === "straw" && (
        <>
          <circle cx="60" cy="58" r="41" fill="#fff" />
          <circle cx="60" cy="58" r="32" fill="none" stroke="#cfe0bf" strokeWidth="2" />
          <circle cx="60" cy="58" r="22" fill="#fff" stroke="#14472f" strokeWidth="6" />
        </>
      )}
      {kind === "cap" && (
        <>
          <path d="M34 48C34 6 86 6 86 48z" fill="#b32010" />
          <circle cx="60" cy="58" r="28" fill="#d42a17" />
          <path d="M60 30v56M36 44l48 28M84 44L36 72" stroke="#b32010" strokeWidth="2.5" />
          <circle cx="60" cy="58" r="4" fill="#fff" />
        </>
      )}
      {kind === "wool" && (
        <>
          <circle cx="60" cy="58" r="31" fill="#fff" />
          <circle
            cx="60"
            cy="58"
            r="26"
            fill="none"
            stroke="#a6d35c"
            strokeWidth="10"
            strokeDasharray="5 3.17"
          />
          <circle cx="60" cy="58" r="21" fill="#a6d35c" />
          <circle cx="60" cy="58" r="11" fill="#d42a17" />
        </>
      )}
    </svg>
  );
}
