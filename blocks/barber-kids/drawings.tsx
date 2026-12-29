import s from "./barber-kids.module.css";
import type { ChairId, CutId } from "./menu";

const HAIR = "#1b2559";
const SHINE = "#46549a";
const SKIN = "#b9734c";
const SKIN_SHADE = "#9c5b39";
const NAVY = "#1b2559";
const TOMATO = "#e2432b";
const TOMATO_SHADE = "#bd3019";
const SKY = "#8ed2f6";
const SKY_SHADE = "#64b6e2";
const STEEL = "#d3dcea";
const SUN = "#ffc933";

const shine = {
  fill: "none",
  stroke: SHINE,
  strokeWidth: 6,
  strokeLinecap: "round" as const,
};

/** The bumps of the cloud: x, y and radius. */
const BUMPS = [
  [0, -128, 46],
  [58, -114, 44],
  [102, -76, 44],
  [122, -22, 42],
  [112, 34, 40],
  [76, 74, 36],
  [28, 86, 34],
  [-28, 86, 34],
  [-76, 74, 36],
  [-112, 34, 40],
  [-122, -22, 42],
  [-102, -76, 44],
  [-58, -114, 44],
];

function Plait({ side }: { side: 1 | -1 }) {
  return (
    <g transform={`translate(${76 * side} 74) scale(${side} 1) rotate(-6)`}>
      {[0, 27, 54, 81, 108].map((y) => (
        <g key={y} fill={HAIR}>
          <ellipse cx={-10} cy={y} rx={21} ry={13} transform={`rotate(38 -10 ${y})`} />
          <ellipse cx={10} cy={y} rx={21} ry={13} transform={`rotate(-38 10 ${y})`} />
          <path d={`M-20 ${y - 4}L-2 ${y + 9}L16 ${y - 4}`} {...shine} strokeWidth={4} />
        </g>
      ))}
      <path d="M-9 134C-20 152-16 172 0 186C16 172 20 152 9 134Z" fill={HAIR} />
      <rect x={-14} y={122} width={28} height={16} rx={7} fill={TOMATO} />
    </g>
  );
}

/** Every drawing lives here once; the stage, the buttons and the diploma reuse them. */
export function Defs() {
  return (
    <svg className={s.defs} width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {/* The head from behind, its middle at 0 0 */}
        <g id="ck-head">
          <ellipse cx={-95} cy={12} rx={17} ry={27} fill={SKIN} transform="rotate(-8 -95 12)" />
          <ellipse cx={95} cy={12} rx={17} ry={27} fill={SKIN_SHADE} transform="rotate(8 95 12)" />
          <path d="M-40 60V170H40V60Z" fill={SKIN} />
          <path d="M-40 84C-20 108 20 108 40 84V116C16 128-20 126-40 108Z" fill={SKIN_SHADE} />
          <path
            d="M0-112C62-112 93-66 93-8C93 56 54 102 0 102C-54 102-93 56-93-8C-93-66-62-112 0-112Z"
            fill={SKIN}
          />
        </g>

        <g id="ck-crop">
          <path
            d="M-92 14C-102-66-66-122 0-122C66-122 102-66 92 14C88 46 72 70 54 88Q0 104-54 88C-72 70-88 46-92 14Z"
            fill="#36437f"
          />
          <path
            d="M-96-2C-108-84-66-134-10-136C-6-150 8-158 24-156C18-150 16-144 18-136C74-128 106-80 96-2Q90 18 76 28L70 14Q66 30 54 38L47 22Q40 40 24 46L18 28Q8 46-8 47L-12 28Q-22 44-38 43L-41 24Q-52 36-64 34L-66 16Q-88 20-96-2Z"
            fill={HAIR}
          />
          <path d="M6-62C18-74 40-62 34-42C28-20-6-20-16-44C-24-70 4-98 34-92" {...shine} />
        </g>

        <g id="ck-mop">
          <path
            d="M-114 40C-128-56-88-140-14-144C-16-158-6-170 10-172C8-160 14-150 24-144C94-134 126-52 114 40Q108 76 88 90Q88 76 80 68Q70 104 42 114Q44 96 36 86Q20 118-10 122Q-4 102-12 90Q-30 116-60 110Q-52 94-56 80Q-76 98-98 86Q-90 74-94 62Q-106 60-114 40Z"
            fill={HAIR}
          />
          <path
            d="M-8-104C-54-92-78-52-80 4M8-84C-20-60-30-20-30 38M28-96C54-66 60-20 52 36"
            {...shine}
          />
        </g>

        <g id="ck-bob">
          <path
            d="M0-132C86-132 116-74 118-8C120 46 126 86 136 118Q138 136 120 136H-120Q-138 136-136 118C-126 86-120 46-118-8C-116-74-86-132 0-132Z"
            fill={HAIR}
          />
          <path
            d="M-14-100C-62-86-82-40-84 18C-86 54-90 80-96 104M-4-70C-32-30-36 34-38 104M16-90C44-50 42 30 44 104"
            {...shine}
          />
        </g>

        <g id="ck-cloud">
          <g fill={HAIR}>
            <circle cx={0} cy={-18} r={118} />
            {BUMPS.map(([x, y, r]) => (
              <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
            ))}
          </g>
          <path
            d="M-92-60a26 26 0 0 1 44-22M-36-122a26 26 0 0 1 46 0M-104 8a24 24 0 0 1 40-20M-28-44a28 28 0 0 1 50 0M46-84a26 26 0 0 1 42 20M-52 42a26 26 0 0 1 46-8M44 8a26 26 0 0 1 44 8"
            {...shine}
          />
        </g>

        <g id="ck-plaits">
          <path
            d="M0-124C68-124 100-72 96-10C94 26 92 52 90 84Q74 96 58 84C40 70 20 66 0 62C-20 66-40 70-58 84Q-74 96-90 84C-92 52-94 26-96-10C-100-72-68-124 0-124Z"
            fill={HAIR}
          />
          <path d="M0-124V64" stroke={SKIN} strokeWidth={6} />
          <path d="M-22-92C-62-70-74-24-74 34M22-92C62-70 74-24 74 34" {...shine} />
          <Plait side={-1} />
          <Plait side={1} />
        </g>

        {/* The body under the cape, in stage coordinates */}
        <g id="ck-cape">
          <path
            d="M272 374C226 392 168 396 154 470L141 580H499L486 470C472 396 414 392 368 374Z"
            fill={SKY}
          />
          <path
            d="M368 374C414 392 472 396 486 470L499 580H448C452 530 444 440 368 374Z"
            fill={SKY_SHADE}
          />
          <path
            d="M218 432C206 470 204 520 205 570M320 420V570"
            fill="none"
            stroke={SKY_SHADE}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path d="M268 366Q320 394 372 366V388Q320 416 268 388Z" fill="#fff" />
        </g>

        <g id="ck-post">
          <rect x={292} y={680} width={56} height={56} fill={NAVY} />
          <ellipse cx={320} cy={738} rx={116} ry={17} fill={NAVY} />
        </g>

        {/* Three chairs, all seen from behind like the child */}
        <g id="ck-car">
          <rect x={126} y={612} width={66} height={106} rx={20} fill={NAVY} />
          <rect x={448} y={612} width={66} height={106} rx={20} fill={NAVY} />
          <path
            d="M118 566C118 522 150 504 196 500Q320 488 444 500C490 504 522 522 522 566L530 644Q530 676 500 676H140Q110 676 110 644Z"
            fill={TOMATO}
          />
          <path
            d="M444 500C490 504 522 522 522 566L530 644Q530 676 500 676H452C482 620 480 552 444 500Z"
            fill={TOMATO_SHADE}
          />
          <path
            d="M208 530H432L444 616H196Z"
            fill="none"
            stroke={TOMATO_SHADE}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <circle cx={156} cy={580} r={24} fill="#fff" />
          <circle cx={156} cy={580} r={14} fill={SUN} />
          <circle cx={484} cy={580} r={24} fill="#fff" />
          <circle cx={484} cy={580} r={14} fill={SUN} />
          <rect x={258} y={552} width={124} height={42} rx={6} fill="#fff" />
          <text x={320} y={583} textAnchor="middle" className={s.plate}>
            SNIP 1
          </text>
          <rect x={98} y={630} width={444} height={28} rx={14} fill="#fff" />
        </g>

        <g id="ck-boat">
          <g strokeLinecap="round">
            <path d="M150 486L62 640" stroke="#fff" strokeWidth={13} />
            <path d="M490 486L578 640" stroke="#fff" strokeWidth={13} />
            <path d="M66 634L40 680" stroke={TOMATO} strokeWidth={34} />
            <path d="M574 634L600 680" stroke={TOMATO} strokeWidth={34} />
          </g>
          <path
            d="M104 506Q320 540 536 506C530 610 464 700 320 706C176 700 110 610 104 506Z"
            fill={NAVY}
          />
          <path
            d="M150 632Q320 664 490 632C452 680 396 703 320 706C244 703 188 680 150 632Z"
            fill={TOMATO}
          />
          <path
            d="M96 502Q320 538 544 502"
            fill="none"
            stroke="#fff"
            strokeWidth={24}
            strokeLinecap="round"
          />
          <text x={320} y={606} textAnchor="middle" className={s.boatName}>
            PUDDLE
          </text>
          <rect x={307} y={634} width={26} height={92} rx={8} fill="#fff" />
        </g>

        <g id="ck-rocket">
          <path d="M184 548C120 584 80 650 78 738C112 706 160 690 216 690Z" fill={TOMATO} />
          <path d="M456 548C520 584 560 650 562 738C528 706 480 690 424 690Z" fill={TOMATO_SHADE} />
          <path d="M262 684H378L394 722H246Z" fill={NAVY} />
          <path
            d="M190 508Q320 488 450 508C480 576 470 640 430 696H210C170 640 160 576 190 508Z"
            fill="#fff"
          />
          <path d="M450 508C480 576 470 640 430 696H388C424 640 430 570 410 502Z" fill={STEEL} />
          <path d="M176 588Q320 608 464 588L460 614Q320 634 180 614Z" fill={NAVY} />
          <circle cx={320} cy={548} r={24} fill={SKY} stroke={NAVY} strokeWidth={8} />
          <rect x={306} y={630} width={28} height={100} rx={14} fill={TOMATO} />
        </g>

        <path
          id="ck-lock"
          d="M-24 6C-16-14 12-18 26-4C10-6-4 0-10 12C-14 16-24 14-24 6Z"
          fill={HAIR}
        />

        <g id="ck-blade">
          <path d="M14-9L-128-3Q-134 0-128 2L10 9Z" fill={STEEL} />
          <path d="M8 0L58 22" stroke={TOMATO} strokeWidth={14} strokeLinecap="round" />
          <ellipse
            cx={86}
            cy={34}
            rx={30}
            ry={21}
            transform="rotate(20 86 34)"
            fill="none"
            stroke={TOMATO}
            strokeWidth={13}
          />
        </g>
      </defs>
    </svg>
  );
}

export function ChairIcon({ chair }: { chair: ChairId }) {
  return (
    <svg viewBox="20 476 600 284" aria-hidden="true">
      <use href="#ck-post" />
      <use href={`#ck-${chair}`} />
    </svg>
  );
}

export function CutIcon({ cut }: { cut: CutId }) {
  return (
    <svg viewBox="-176 -182 352 352" aria-hidden="true">
      <use href="#ck-head" />
      <use href={`#ck-${cut}`} />
    </svg>
  );
}

/** The still picture: child, cape and chair together. */
export function Sitter({ chair, cut }: { chair: ChairId; cut: CutId }) {
  return (
    <svg viewBox="20 30 600 740" aria-hidden="true">
      <use href="#ck-head" transform="translate(320 225)" />
      <use href="#ck-cape" />
      <use href={`#ck-${cut}`} transform="translate(320 225)" />
      <use href="#ck-post" />
      <use href={`#ck-${chair}`} />
    </svg>
  );
}

/** A lock of hair, tied with thread, in an envelope to keep. */
export function Envelope() {
  return (
    <svg className={s.envelope} viewBox="0 0 560 480" aria-hidden="true">
      <g transform="rotate(-5 280 280)">
        <path d="M60 210L280 66L500 210V430H60Z" fill={STEEL} />
        <g transform="translate(280 160) rotate(10)">
          <path
            d="M-30 110C-52 40-50-30-6-90C10-112 40-116 56-98C34-98 28-82 34-62C48-10 40 60 24 110Z"
            fill={HAIR}
          />
          <path d="M-18 60C-26 10-18-36 12-74M6 64C10 20 8-14 14-40" {...shine} />
          <path
            d="M-40 8Q0 20 42 4"
            fill="none"
            stroke={TOMATO}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <path
            d="M2 14C-34-12-58 10-46 28C-34 40-12 28 2 14C26-14 56-4 50 20C40 36 18 28 2 14Z"
            fill="none"
            stroke={TOMATO}
            strokeWidth={8}
          />
        </g>
        <path d="M60 210L280 340L500 210V430H60Z" fill="#fff" />
        <path d="M60 430L238 315M500 430L322 315" stroke={STEEL} strokeWidth={5} />
        <text x={280} y={404} textAnchor="middle" className={s.envelopeText}>
          my first cut
        </text>
      </g>
    </svg>
  );
}
