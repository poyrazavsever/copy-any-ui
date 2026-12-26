import type { FilmId } from "./data";

/*
 * Four cut-paper scenes, drawn for this page. Every scene is a stack of flat sheets in an
 * 800 x 800 field, light at the back and dark in front; each sheet is one <symbol> so the big
 * picture, the glass slides and the small round views share the same drawing.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A fir cut with scissors: a few skirts of branches on one trunk. */
function fir(x: number, base: number, h: number, w: number, tiers = 4) {
  const right: string[] = [];
  const left: string[] = [];
  for (let i = 0; i < tiers; i++) {
    const y = base - h + (h * 0.92 * (i + 1)) / tiers;
    const half = (w / 2) * ((i + 1.15) / (tiers + 0.15));
    const next = half * 0.52;
    right.push(`L${r1(x + half)} ${r1(y)}`);
    left.unshift(`L${r1(x - half)} ${r1(y)}`);
    if (i < tiers - 1) {
      right.push(`L${r1(x + next)} ${r1(y - h * 0.035)}`);
      left.unshift(`L${r1(x - next)} ${r1(y - h * 0.035)}`);
    }
  }
  const t = w * 0.06;
  return `M${r1(x)} ${r1(base - h)}${right.join("")}L${r1(x + t)} ${r1(base - h * 0.08)}V${base}H${r1(x - t)}V${r1(base - h * 0.08)}${left.join("")}Z`;
}

/** A row of rolling scallops, closed off below. */
function swell(y: number, step: number, lift: number, shift: number) {
  let d = `M-60 860V${y}`;
  for (let x = -60 - shift; x < 860; x += step) {
    d += `Q${r1(x + step * 0.42)} ${y + lift} ${r1(x + step * 0.8)} ${r1(y - lift * 0.35)}Q${r1(x + step * 0.92)} ${r1(y - lift * 0.75)} ${r1(x + step)} ${y}`;
  }
  return `${d}V860Z`;
}

const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const disc = (x: number, y: number, r: number) =>
  `M${r1(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** House fronts: [left, ridge, width, chimney side, windows], one path each so holes stay holes. */
type House = [x: number, top: number, w: number, chimney: -1 | 0 | 1, windows: number];
function houses(rows: House[], base: number) {
  return rows.map(([x, top, w, chimney, windows]) => {
    const eave = top + w * 0.42;
    let d = `M${x} ${base}V${r1(eave)}L${r1(x + w / 2)} ${top}L${x + w} ${r1(eave)}V${base}Z`;
    const side = w * 0.15;
    const gap = (w - windows * side) / (windows + 1);
    for (let i = 0; i < windows; i++) {
      d += box(r1(x + gap + i * (side + gap)), r1(eave + w * 0.14), r1(side), r1(side * 1.45));
    }
    const cx = x + w * (chimney > 0 ? 0.72 : 0.16);
    return (
      <g key={x}>
        <path fillRule="evenodd" d={d} />
        {chimney ? <path d={box(r1(cx), r1(top + w * 0.02), r1(w * 0.12), r1(w * 0.4))} /> : null}
      </g>
    );
  });
}

const STARS = [
  [130, 210, 3],
  [214, 128, 4],
  [300, 236, 2.5],
  [372, 84, 3],
  [470, 164, 2.5],
  [560, 96, 4],
  [640, 214, 3],
  [688, 150, 2.5],
  [96, 330, 2.5],
  [716, 306, 3],
]
  .map(([x, y, r]) => disc(x, y, r))
  .join("");

const CLOUD =
  "M0 60C-34 60-36 18-2 16C6-16 56-22 72 8C96-12 136 2 134 32C166 30 168 60 140 60Z" as const;

/* ---------- a fox on every roof ---------- */
const FOX =
  "M318 74C306 68 294 60 285 50C284 36 281 22 274 8C264 16 257 26 253 37C246 28 237 21 227 16C225 30 226 42 229 53C214 64 198 68 180 67C150 63 122 60 98 68C78 58 56 34 26 34C0 35-22 52-42 82C-22 74-6 77 8 88C28 104 56 106 80 98C80 112 74 122 64 132L46 172H62L88 138C98 130 106 120 112 110L108 136L116 172H131L127 138L142 109C160 113 178 112 194 106L190 138L178 172H193L208 138L216 108L228 134L250 166L262 158L244 128L240 100C250 95 257 90 262 84C282 90 302 86 318 74Z";

const fox = [
  <g key="0">
    <rect x="-60" y="-60" width="920" height="920" fill="#f3a63c" />
    <circle cx="468" cy="330" r="330" fill="#f9bc55" />
    <circle cx="468" cy="330" r="214" fill="#fff0c4" />
  </g>,
  <g key="1" fill="#e58a2c">
    {houses(
      [
        [-40, 440, 150, 1, 2],
        [560, 470, 120, 1, 2],
        [676, 430, 170, -1, 2],
        [250, 512, 130, 0, 2],
        [430, 500, 110, 1, 1],
      ],
      860,
    )}
    <path fillRule="evenodd" d={`M126 860V420L162 316L198 420V860Z${disc(162, 446, 14)}`} />
  </g>,
  <g key="2" fill="#bd5a24">
    {houses(
      [
        [-70, 520, 210, 1, 2],
        [150, 548, 170, -1, 2],
        [330, 566, 190, 1, 2],
        [530, 556, 160, 0, 2],
        [700, 500, 200, -1, 2],
      ],
      860,
    )}
  </g>,
  <g key="3" fill="#7a2f26">
    <path
      d="M84 452C120 480 150 488 186 486M600 520C650 520 700 492 752 440"
      fill="none"
      stroke="#7a2f26"
      strokeWidth="4"
    />
    <path d="M76 428h16v432H76ZM60 440h48v8H60ZM64 462h40v8H64ZM744 416h16v444h-16ZM728 430h48v8h-48ZM732 452h40v8h-40Z" />
  </g>,
  <g key="4" fill="#43182a">
    <path
      fillRule="evenodd"
      d={`M-60 860V740L190 572H706L860 676V860Z${box(150, 650, 54, 68)}${box(214, 650, 54, 68)}${box(424, 650, 54, 68)}${box(488, 650, 54, 68)}`}
    />
    <path d="M640 484h64v150h-64ZM630 470h84v20h-84ZM644 442h20v32h-20ZM680 442h20v32h-20Z" />
  </g>,
  <g key="5" fill="#43182a">
    <path d={FOX} transform="translate(246 384) scale(1.1)" />
    <path
      d="M-42 82C-22 74-6 77 8 88L20 62C6 44-14 50-42 82Z"
      transform="translate(246 384) scale(1.1)"
      fill="#f9bc55"
    />
  </g>,
  <path
    key="6"
    fill="#1d0b1b"
    d="M-60 860V540C0 536 44 566 48 612C92 604 130 632 134 676C172 670 204 698 206 734C280 744 340 752 400 754C470 756 520 748 574 736C574 696 606 670 644 678C644 632 682 604 724 612C722 566 770 530 860 528V860Z"
  />,
];

/* ---------- a whale over aldmoor ---------- */
const WHALE =
  "M0 132C4 78 66 42 152 36C256 28 344 62 412 98C442 112 464 106 478 88C480 62 500 40 536 28C532 52 526 70 520 86C544 88 566 102 580 126C552 124 528 124 506 126C480 148 440 156 404 154C348 178 292 194 232 200C252 224 256 256 238 288C206 268 182 238 176 202C104 200 40 184 14 160C4 152-1 142 0 132ZM34 146C74 166 130 176 184 176L182 182C126 182 70 172 30 152ZM52 164C92 180 140 188 186 188L184 192C140 192 90 186 50 170ZM98 116a9 9 0 1 0 18 0a9 9 0 1 0-18 0Z";

const whale = [
  <g key="0">
    <rect x="-60" y="-60" width="920" height="920" fill="#8b6fe0" />
    <circle cx="330" cy="330" r="380" fill="#a48bf0" />
    <circle cx="330" cy="330" r="236" fill="#c9b8ff" />
    <path d={STARS} fill="#fbf4ff" />
  </g>,
  <g key="1" fill="#efe7ff">
    <path d={CLOUD} transform="translate(520 210) scale(1.5)" />
    <path d={CLOUD} transform="translate(56 398) scale(1.25)" />
    <path d={CLOUD} transform="translate(604 420) scale(.8)" />
  </g>,
  <path
    key="2"
    fill="#7454c9"
    d="M-60 860V560C40 500 130 498 230 548C300 492 390 470 480 520C560 566 640 512 720 506C780 502 820 520 860 540V860Z"
  />,
  <path key="3" fill="#3a2270" fillRule="evenodd" d={WHALE} transform="translate(104 236)" />,
  <path
    key="4"
    fill="#54339c"
    d={`M-60 860V640C100 590 260 640 400 632S700 590 860 640V860Z${fir(60, 660, 150, 84)}${fir(130, 650, 110, 64)}${fir(640, 640, 130, 74)}${fir(706, 640, 170, 92)}${fir(774, 650, 120, 70)}`}
  />,
  <g key="5" fill="#2b1650">
    <path d="M-60 860V716C120 694 640 694 860 716V860Z" />
    {houses(
      [
        [258, 622, 86, 1, 2],
        [342, 640, 74, 0, 1],
        [470, 632, 96, -1, 2],
        [562, 650, 70, 1, 1],
      ],
      716,
    )}
    <path fillRule="evenodd" d="M414 716V612L436 536L458 612V716ZM428 634h16v26h-16Z" />
  </g>,
  <path
    key="6"
    fill="#170a2a"
    d={`M-60 860V770C120 736 280 768 420 762S700 726 860 766V860Z${fir(66, 800, 330, 170, 5)}${fir(168, 806, 200, 116)}${fir(742, 800, 350, 180, 5)}${fir(640, 800, 190, 112)}`}
  />,
];

/* ---------- nine nights at skerry light ---------- */
const skerry = [
  <g key="0">
    <rect x="-60" y="-60" width="920" height="920" fill="#3f9f8d" />
    <circle cx="560" cy="250" r="400" fill="#58b8a2" />
    <circle cx="560" cy="250" r="250" fill="#86d7be" />
    <path d="M560 232L-120 60V260Z" fill="#e9ffe9" />
    <path d="M560 232L920 110V300Z" fill="#c4f3d9" />
  </g>,
  <g key="1" fill="#2f8a7d">
    <path d={CLOUD} transform="translate(90 330) scale(1.7)" />
    <path d={CLOUD} transform="translate(380 420) scale(1.1)" />
    <path d={CLOUD} transform="translate(640 356) scale(1.4)" />
  </g>,
  <path key="2" fill="#24746d" d={swell(520, 86, 20, 20)} />,
  <g key="3" fill="#0f3b42">
    <path
      fillRule="evenodd"
      d={`M524 560L536 286H584L596 560Z${box(552, 330, 16, 26)}${box(552, 400, 16, 26)}${box(552, 470, 16, 26)}`}
    />
    <path d="M518 288V274H602V288ZM532 274V206H588V274ZM526 206C530 180 548 172 560 160C572 172 590 180 594 206ZM557 162V134H563V162Z" />
    <rect x="541" y="214" width="38" height="50" fill="#fdffe0" />
    <path d="M426 640C440 590 470 580 492 548C520 530 604 526 630 552C660 566 676 604 716 640Z" />
  </g>,
  <path key="4" fill="#1a5a5a" d={swell(612, 112, 28, 64)} />,
  <g key="5" fill="#092a33">
    <path d="M150 624H372C366 660 340 684 306 688H206C176 684 156 660 150 624Z" />
    <path d="M244 616V424H252V616ZM262 440C318 474 344 528 350 596H262ZM234 468C204 510 188 552 186 596H234Z" />
  </g>,
  <g key="6">
    <path d={swell(690, 150, 38, 30)} fill="#0c3a42" />
    <path d={swell(752, 190, 44, 110)} fill="#061d26" />
  </g>,
];

/* ---------- slow train to perrin ---------- */
const arches = (() => {
  let d = "M-60 860V556H860V860Z";
  for (let x = -34; x < 860; x += 118) {
    d += `M${x} 860V654C${x} 604 ${x + 90} 604 ${x + 90} 654V860Z`;
  }
  return d;
})();

const carriage = (x: number) => {
  let d = `M${x} 540V486C${x} 476 ${x + 6} 470 ${x + 16} 470H${x + 120}C${x + 130} 470 ${x + 136} 476 ${x + 136} 486V540Z`;
  for (let i = 0; i < 4; i++) d += box(x + 14 + i * 29, 486, 20, 24);
  return `${d}${disc(x + 28, 546, 11)}${disc(x + 108, 546, 11)}M${x + 136} 526h12v6h-12Z`;
};

const train = [
  <g key="0">
    <rect x="-60" y="-60" width="920" height="920" fill="#f0674f" />
    <circle cx="420" cy="380" r="360" fill="#f98569" />
    <circle cx="420" cy="380" r="196" fill="#ffe3c2" />
  </g>,
  <g key="1" fill="#ffc7a0">
    <path d={CLOUD} transform="translate(70 214) scale(1.35)" />
    <path d={CLOUD} transform="translate(566 150) scale(1.15)" />
  </g>,
  <path
    key="2"
    fill="#d94a4a"
    d="M-60 860V470L60 344L118 402L210 280L322 430L392 372L470 462L590 300L668 396L728 340L860 470V860Z"
  />,
  <path
    key="3"
    fill="#a42c48"
    d={`M-60 860V560L70 470L190 566L300 498L420 580L560 486L690 576L790 510L860 550V860Z${fir(180, 640, 120, 60)}${fir(250, 640, 90, 48)}${fir(600, 640, 130, 66)}`}
  />,
  <g key="4" fill="#4a1238">
    <path fillRule="evenodd" d={arches} />
    <path d="M-60 550H860V562H-60Z" />
  </g>,
  <g key="5" fill="#2f0b2b">
    <path fillRule="evenodd" d={`${carriage(42)}${carriage(190)}${carriage(338)}`} />
    <path
      fillRule="evenodd"
      d="M486 540V452H480V442H558V452H552V478H640V470H634V436H626V428H662V436H654V470H650V478H668C684 478 692 490 692 506V524L716 548H486ZM500 462H536V490H500ZM590 478C590 462 612 462 612 478Z"
    />
    <path
      d={`${disc(512, 540, 20)}${disc(560, 540, 20)}${disc(608, 540, 20)}${disc(664, 548, 12)}`}
    />
    <g fill="#fff0dc">
      <circle cx="640" cy="394" r="19" />
      <circle cx="604" cy="366" r="27" />
      <circle cx="554" cy="342" r="35" />
      <circle cx="490" cy="326" r="42" />
      <circle cx="414" cy="318" r="35" />
      <circle cx="346" cy="318" r="25" />
      <circle cx="294" cy="314" r="15" />
    </g>
  </g>,
  <path
    key="6"
    fill="#1c081e"
    d={`M-60 860V770C80 716 200 748 320 786S620 760 860 724V860Z${fir(84, 800, 290, 160, 5)}${fir(180, 800, 170, 100)}${fir(650, 800, 190, 110)}${fir(742, 800, 310, 170, 5)}`}
  />,
];

const SHEETS: Record<FilmId, React.ReactNode[]> = { fox, whale, skerry, train };

export const SHEET_COUNT = 7;

/** All sheets once, hidden; everything else on the page is a <use>. */
export function SceneDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        {(Object.keys(SHEETS) as FilmId[]).flatMap((id) =>
          SHEETS[id].map((sheet, i) => (
            <symbol
              // biome-ignore lint/suspicious/noArrayIndexKey: the stack never changes order
              key={`${id}-${i}`}
              id={`cinema-${id}-${i}`}
              viewBox="0 0 800 800"
              overflow="visible"
            >
              {sheet}
            </symbol>
          )),
        )}
      </defs>
    </svg>
  );
}

/** Tallow Row at night, with the only open door on the street. */
export function Street({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1600 460"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <g fill="#3a1c36">
        {houses(
          [
            [-60, 170, 210, 1, 2],
            [170, 120, 170, 0, 2],
            [360, 190, 220, -1, 2],
            [600, 150, 160, 1, 2],
            [780, 90, 230, -1, 2],
            [1030, 160, 190, 1, 2],
            [1240, 110, 200, 0, 2],
            [1460, 180, 230, -1, 2],
          ],
          470,
        )}
      </g>
      <g fill="#2f152c">
        {houses(
          [
            [-120, 250, 260, 1, 2],
            [150, 220, 230, -1, 2],
            [390, 262, 190, 1, 2],
            [1010, 250, 220, -1, 2],
            [1240, 230, 250, 1, 2],
            [1500, 260, 220, 0, 2],
          ],
          470,
        )}
      </g>
      <path
        d="M690 460L560 470H1040L910 460V322A110 110 0 0 0 690 322Z"
        fill="currentColor"
        opacity=".25"
      />
      <path
        fill="#1a0a19"
        fillRule="evenodd"
        d="M600 470V160H640V130H960V160H1000V470ZM704 460V330A96 96 0 0 1 896 330V460ZM664 176H936V206H664ZM628 250h34v70h-34ZM938 250h34v70h-34Z"
      />
      <path d="M704 460V330A96 96 0 0 1 896 330V460Z" fill="currentColor" />
      <path d="M664 176H936V206H664Z" fill="currentColor" opacity=".9" />
      <path d="M796 236h8v224h-8Z" fill="#1a0a19" />
      <path
        fill="#1a0a19"
        d="M1086 470V288H1074V276L1086 240H1110L1122 276V288H1110V470ZM474 470V288H462V276L474 240H498L510 276V288H498V470Z"
      />
      <path
        d="M1082 280L1090 248H1106L1114 280ZM470 280L478 248H494L502 280Z"
        fill="currentColor"
      />
      <path d="M0 452H1600V470H0Z" fill="#150814" />
    </svg>
  );
}
