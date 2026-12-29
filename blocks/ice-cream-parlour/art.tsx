import { CANDIDATES, FLAVOURS, type Flavour } from "./data";
import s from "./ice-cream-parlour.module.css";

const DOME = "M-58 14C-63-30-35-58 0-58S63-30 58 14";
const SCOOP = `${DOME}C71 16 73 32 61 36C53 40 47 32 38 36C30 45 18 43 10 37C0 32-8 43-20 43S-34 34-44 37C-56 42-73 34-69 22C-67 16-62 14-58 14Z`;

const CRUMBS = [
  "22 20",
  "48 34",
  "71 16",
  "96 30",
  "124 18",
  "141 40",
  "30 58",
  "60 66",
  "88 54",
  "116 62",
  "18 86",
  "52 90",
  "80 82",
  "108 90",
  "138 78",
];
const SHARDS = [
  "24 22 20",
  "58 16 -32",
  "92 30 48",
  "130 20 -14",
  "40 50 -48",
  "78 58 12",
  "118 52 -60",
  "144 70 30",
  "22 82 40",
  "60 86 -20",
  "100 84 64",
];

/** Shared drawings and one pair of gradients per flavour. Rendered once, first thing on the page. */
export function Defs() {
  return (
    <svg className={s.defs} width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {[...FLAVOURS, ...CANDIDATES].map(({ id, tones }) => (
          <g key={id}>
            <linearGradient id={`icp-band-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={tones[0]} />
              <stop offset="0.26" stopColor={tones[1]} />
              <stop offset="0.62" stopColor={tones[2]} />
            </linearGradient>
            <radialGradient id={`icp-ball-${id}`} cx="0.34" cy="0.24" r="0.86">
              <stop offset="0" stopColor={tones[0]} />
              <stop offset="0.45" stopColor={tones[1]} />
              <stop offset="1" stopColor={tones[2]} />
            </radialGradient>
          </g>
        ))}
        <path
          id="icp-band"
          d="M-80 12Q-60-8-40 12T0 12T40 12T80 12T120 12T160 12T200 12T240 12V58H-80Z"
        />
        <g id="icp-crumbs">
          {CRUMBS.map((at, i) => (
            <path
              key={at}
              d={i % 2 ? "M-3-2L2-3L4 1L-1 3Z" : "M-4 0L0-3L4-1L2 3L-2 3Z"}
              transform={`translate(${at})`}
            />
          ))}
        </g>
        <g id="icp-shards">
          {SHARDS.map((at) => {
            const [x, y, turn] = at.split(" ");
            return (
              <path
                key={at}
                d="M-9-1.5L8-2.5L10 1L-7 2.5Z"
                transform={`translate(${x} ${y}) rotate(${turn})`}
              />
            );
          })}
        </g>
        <g id="icp-ripple" fill="none" strokeWidth="6" strokeLinecap="round">
          <path d="M8 26Q28 8 48 26T88 26T128 26T152 22" />
          <path d="M8 74Q34 56 56 72T100 74T150 64" />
        </g>
        <path id="icp-scoop" d={SCOOP} />
      </defs>
    </svg>
  );
}

const WAVES = {
  fold: "",
  slant: "translate(-18 44) rotate(-24)",
  wide: "translate(-14 -6) scale(1.5 1.25)",
};

/** One steel pan from above. The trough appears when somebody takes a scoop. */
export function Tub({ flavour }: { flavour: Flavour }) {
  const { id, tones, wave, top } = flavour;
  const rows = wave === "slant" ? [-46, -26, -6, 14, 34, 54, 74, 94] : [-10, 10, 30, 50, 70, 90];
  return (
    <svg
      className={s.pan}
      viewBox="0 0 160 104"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="160" height="104" fill={tones[1]} />
      <g transform={WAVES[wave]} fill={`url(#icp-band-${id})`}>
        {rows.map((y, i) => (
          <use key={y} href="#icp-band" x={[0, 16, 5, 24][i % 4]} y={y} />
        ))}
      </g>
      {top && (
        <use
          href={`#icp-${top.kind}`}
          fill={top.kind === "ripple" ? "none" : top.colour}
          stroke={top.kind === "ripple" ? top.colour : "none"}
        />
      )}
      <g className={s.trough} fill="none" strokeLinecap="round">
        <path pathLength="1" d="M34 62Q80 34 126 54" stroke={tones[2]} strokeWidth="34" />
        <path pathLength="1" d="M36 67Q80 41 125 60" stroke={tones[1]} strokeWidth="25" />
        <path pathLength="1" d="M38 61Q80 36 122 55" stroke={tones[2]} strokeWidth="2" />
        <path pathLength="1" d="M38 69Q80 43 124 63" stroke={tones[2]} strokeWidth="2" />
        <path pathLength="1" d="M30 80Q80 53 130 73" stroke={tones[0]} strokeWidth="4" />
      </g>
    </svg>
  );
}

const TOPS = {
  crumbs: ["-30 -22", "-6 -40", "22 -26", "38 -4", "2 -12", "-38 6", "-14 12", "20 10"],
  shards: ["-28 -20 30", "4 -38 -20", "30 -18 50", "-8 -4 -40", "34 10 10", "-38 10 -10"],
};

/** A scoop from the side, centred on 0 0, 58 units from the middle to the top. */
export function Scoop({ id, tones, top }: Pick<Flavour, "id" | "tones" | "top">) {
  return (
    <g>
      <use href="#icp-scoop" fill={`url(#icp-ball-${id})`} />
      <g fill="none" stroke={tones[2]} strokeLinecap="round" strokeWidth="3">
        <path d="M-56 17C-30 28 30 28 56 17" opacity="0.5" />
        <path
          d="M-40-12C-18-24 22-22 46-6M-30 6C-8-4 18-2 36 6M-14-36C4-42 22-38 32-30"
          opacity="0.28"
        />
      </g>
      <path
        d="M-43-18C-38-34-27-44-14-48"
        fill="none"
        stroke={tones[0]}
        strokeWidth="7"
        strokeLinecap="round"
      />
      {top?.kind === "ripple" && (
        <path
          d="M-50-4C-28-26-8 4 12-14S44-20 53-8"
          fill="none"
          stroke={top.colour}
          strokeWidth="7"
          strokeLinecap="round"
        />
      )}
      {top?.kind === "crumbs" &&
        TOPS.crumbs.map((at) => (
          <path
            key={at}
            d="M-4 0L0-4L5-1L2 4L-3 3Z"
            fill={top.colour}
            transform={`translate(${at})`}
          />
        ))}
      {top?.kind === "shards" &&
        TOPS.shards.map((at) => {
          const [x, y, turn] = at.split(" ");
          return (
            <path
              key={at}
              d="M-9-2L8-3L10 1L-7 3Z"
              fill={top.colour}
              transform={`translate(${x} ${y}) rotate(${turn})`}
            />
          );
        })}
    </g>
  );
}

/** The stand is part of the counter, so cone and cup both have a place to be. */
export function Cone() {
  return (
    <g>
      <clipPath id="icp-cone">
        <path d="M98 262H222L171 420H149Z" />
      </clipPath>
      <g clipPath="url(#icp-cone)">
        <rect x="90" y="255" width="140" height="170" fill="#e2a052" />
        <path
          d="M60 270L150 420M88 262L178 412M116 254L206 404M144 246L234 396M172 246L262 396M260 270L170 420M232 262L142 412M204 254L114 404M176 246L86 396M148 246L58 396"
          stroke="#b26c26"
          strokeWidth="4"
        />
        <path d="M184 250H230V425H160Z" fill="#8a4a14" opacity="0.26" />
      </g>
      <rect x="92" y="250" width="136" height="22" rx="7" fill="#eeb469" />
      <path
        d="M184 250H221A7 7 0 0 1 228 257V265A7 7 0 0 1 221 272H184Z"
        fill="#c98436"
        opacity="0.5"
      />
    </g>
  );
}

export function Cup() {
  return (
    <g>
      <path d="M86 262H234L216 392Q215 400 207 400H113Q105 400 104 392Z" fill="#fff" />
      <path d="M91 300H229L220 364H100Z" fill="#ff8fa8" />
      <path d="M190 262H234L216 392Q215 400 207 400H180Z" fill="#7a2f22" opacity="0.13" />
      <rect x="80" y="252" width="160" height="16" rx="8" fill="#fff" />
      <path d="M190 252H232A8 8 0 0 1 232 268H188Z" fill="#7a2f22" opacity="0.13" />
    </g>
  );
}

export function Cart({ label }: { label: string }) {
  const stripe = 580 / 8;
  const spokes = [0, 30, 60, 90, 120, 150];
  return (
    <svg className={s.cart} viewBox="0 0 760 536" role="img" aria-label={label}>
      <path d="M136 110V330M624 110V330" stroke="var(--sec-fg)" strokeWidth="10" />
      {/* tubs under their steel lids */}
      {[214, 324, 434, 544].map((x) => (
        <g key={x}>
          <path d={`M${x - 44} 292A44 40 0 0 1 ${x + 44} 292Z`} fill="#dfe6e4" />
          <path
            d={`M${x + 6} 252A44 40 0 0 1 ${x + 44} 292H${x + 14}Q${x + 22} 268 ${x + 6} 252Z`}
            fill="#b4c1bf"
          />
          <circle cx={x} cy="248" r="8" fill="var(--sec-fg)" />
        </g>
      ))}
      <path
        d="M96 322H48Q34 322 34 336V356"
        fill="none"
        stroke="var(--sec-fg)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d="M108 306H652V436Q652 452 636 452H124Q108 452 108 436Z" fill="var(--sec-bg)" />
      <path d="M108 306H652V324H108Z" fill="var(--sec-fg)" opacity="0.16" />
      <rect x="90" y="288" width="580" height="22" rx="4" fill="var(--sec-sheet)" />
      <text
        x="380"
        y="380"
        textAnchor="middle"
        fontSize="72"
        fill="var(--sec-fg)"
        fontFamily="var(--font-display)"
      >
        Pocolento
      </text>
      {/* awning, eight stripes ending in scallops */}
      {Array.from({ length: 8 }, (_, i) => {
        const x = 90 + i * stripe;
        const t = 130 + i * (500 / 8);
        return (
          <path
            key={x}
            d={`M${t} 30H${t + 62.5}L${x + stripe} 112A${stripe / 2} 30 0 0 1 ${x} 112Z`}
            fill={i % 2 ? "var(--sec-sheet)" : "var(--sec-accent)"}
          />
        );
      })}
      <rect x="124" y="20" width="512" height="14" rx="7" fill="var(--sec-fg)" />
      {[230, 530].map((x) => (
        <g key={x} transform={`translate(${x} 464)`} stroke="var(--sec-fg)">
          <circle r="67" fill="var(--sec-sheet)" strokeWidth="10" />
          {spokes.map((a) => (
            <path key={a} d="M-64 0H64" strokeWidth="5" transform={`rotate(${a})`} />
          ))}
          <circle r="13" fill="var(--sec-accent)" strokeWidth="6" />
        </g>
      ))}
    </svg>
  );
}
