"use client";

import type { CSSProperties, ReactNode } from "react";
import { LAYERS, type Part } from "./data";
import s from "./phone-repair.module.css";
import { useShop } from "./state";

/* Every layer is drawn on the same 200 x 416 sheet, so they stack without any sums. */
const INK = "#1d0f4e";
const DEEP = "#140938";
const VIOLET = "#5a35f2";
const PALE = "#cfc4ff";
const LIME = "#c8ff1f";

const OUTLINE = <rect width="200" height="416" rx="27" />;

/** A flat part with real thickness: the outline repeated a few times behind the face. */
function Plate({ outline, children }: { outline: ReactNode; children: ReactNode }) {
  return (
    <div className={s.plate}>
      {[4, 3, 2, 1].map((n) => (
        <svg
          key={n}
          viewBox="0 0 200 416"
          className={s.edge}
          style={{ "--n": n } as CSSProperties}
          aria-hidden="true"
        >
          {outline}
        </svg>
      ))}
      <svg viewBox="0 0 200 416" className={s.face} aria-hidden="true">
        {children}
      </svg>
    </div>
  );
}

/** The broken part leaves through the top while the new one arrives from below. */
function Swap({ part, broken, fresh }: { part: Part; broken: ReactNode; fresh: ReactNode }) {
  const { whole, runs } = useShop();
  return (
    <div key={runs[part]} className={s.swap} data-whole={whole[part]}>
      <div className={s.broken}>{broken}</div>
      <div className={s.fresh}>{fresh}</div>
    </div>
  );
}

function Cracks({ stroke }: { stroke: string }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth="1.8" strokeLinejoin="bevel">
      <path
        d="M142 286 128 250 134 214 112 160 118 118 100 60M142 286 166 246 160 208 178 160 192 132M142 286 192 270M142 286 176 318 192 352M142 286 146 330 134 366 140 408M142 286 112 316 98 356 66 408M142 286 98 292 52 318 8 326M142 286 102 266 70 230 34 214 8 180"
        strokeWidth="2.2"
      />
      <path d="M128 250 102 266 98 292 112 316 146 330 176 318 172 275 166 246 128 250" />
      <path d="M134 214 70 230 52 318 98 356 134 366M134 214 160 208" />
      <path d="M142 286 128 268 116 288 128 301 145 306 158 302 157 281 153 268 128 268" />
      <g fill={stroke} stroke="none">
        <path d="M142 286 128 250 166 246Z" opacity=".34" />
        <path d="M142 286 98 292 112 316Z" opacity=".26" />
        <path d="M102 266 70 230 34 214 60 276 98 292Z" opacity=".12" />
        <path d="M146 330 176 318 192 352 140 408 134 366Z" opacity=".12" />
      </g>
    </g>
  );
}

function ScreenFace({ cracked }: { cracked?: boolean }) {
  return (
    <Plate outline={OUTLINE}>
      <rect width="200" height="416" rx="27" fill={DEEP} />
      <rect x="8" y="8" width="184" height="400" rx="20" fill={VIOLET} />
      <circle cx="100" cy="24" r="5" fill={DEEP} />
      <g className={s.time} fill="#fff">
        <text x="22" y="122">
          16
        </text>
        <text x="22" y="198">
          52
        </text>
      </g>
      <rect x="80" y="394" width="40" height="4" rx="2" fill="#fff" />
      {cracked && <Cracks stroke="#fff" />}
    </Plate>
  );
}

const RING = (
  <path
    fillRule="evenodd"
    d="M27 0h146a27 27 0 0 1 27 27v362a27 27 0 0 1-27 27H27a27 27 0 0 1-27-27V27A27 27 0 0 1 27 0ZM30 13a17 17 0 0 0-17 17v356a17 17 0 0 0 17 17h140a17 17 0 0 0 17-17V30a17 17 0 0 0-17-17Z"
  />
);

const PORT_SHAPE = <path d="M40 336h120v20h-34v60H74v-60H40Z" />;

function PortFace({ worn }: { worn?: boolean }) {
  return (
    <Plate outline={PORT_SHAPE}>
      <path d="M40 336h120v20h-34v60H74v-60H40Z" fill={worn ? PALE : "#fff"} />
      <rect x="80" y="392" width="40" height="14" rx="7" fill={INK} />
      <rect x="87" y="397.500" width="26" height="3" rx="1.500" fill={worn ? INK : LIME} />
      <path d="M52 346h22M126 346h22" stroke={INK} strokeWidth="4" />
      {worn && <path d="m78 384 44 28M122 384l-44 28" stroke={INK} strokeWidth="5" />}
    </Plate>
  );
}

const CELL = <rect x="30" y="140" width="140" height="222" rx="10" />;

function BatteryFace({ flat }: { flat?: boolean }) {
  return (
    <Plate outline={CELL}>
      <rect x="30" y="140" width="140" height="222" rx="10" fill={flat ? PALE : "#fff"} />
      <path d="M30 332h140v20a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10Z" fill={flat ? VIOLET : INK} />
      <path
        d="M106 194 74 254h22l-6 48 36-64h-24Z"
        fill={flat ? "none" : INK}
        stroke={INK}
        strokeWidth="3"
      />
      <rect x="84" y="128" width="32" height="12" fill={INK} />
    </Plate>
  );
}

const BOARD = <path d="M28 24h144v92H28Z" />;
const LENSES = (
  <>
    <circle cx="58" cy="60" r="31" />
    <circle cx="112" cy="84" r="20" />
  </>
);

function CameraFace({ cracked }: { cracked?: boolean }) {
  return (
    <Plate outline={LENSES}>
      <circle cx="58" cy="60" r="31" fill="#fff" />
      <circle cx="58" cy="60" r="21" fill={INK} />
      <circle cx="58" cy="60" r="10" fill={cracked ? PALE : VIOLET} />
      <circle cx="112" cy="84" r="20" fill="#fff" />
      <circle cx="112" cy="84" r="12" fill={INK} />
      {cracked && (
        <path
          d="M34 42 56 58 50 88M56 58 88 52M56 58 62 30"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
        />
      )}
    </Plate>
  );
}

/** Inside of the back glass towards the front, the outside on its reverse. */
function BackFace({ cracked }: { cracked?: boolean }) {
  return (
    <>
      <Plate outline={OUTLINE}>
        <rect width="200" height="416" rx="27" fill={INK} />
        <rect
          x="9"
          y="9"
          width="182"
          height="398"
          rx="19"
          fill="none"
          stroke={VIOLET}
          strokeWidth="2"
        />
        <circle cx="58" cy="60" r="27" fill={LIME} />
        <circle cx="112" cy="84" r="16" fill={LIME} />
        <circle cx="100" cy="252" r="50" fill="none" stroke={VIOLET} strokeWidth="9" />
        <circle cx="100" cy="252" r="33" fill="none" stroke={VIOLET} strokeWidth="5" />
        {cracked && <Cracks stroke="#fff" />}
      </Plate>
      <svg viewBox="0 0 200 416" className={s.outside} aria-hidden="true">
        <rect width="200" height="416" rx="27" fill={INK} />
        <path d="M0 292 200 236v153a27 27 0 0 1-27 27H27a27 27 0 0 1-27-27Z" fill={VIOLET} />
        <circle cx="142" cy="60" r="31" fill="#fff" />
        <circle cx="142" cy="60" r="21" fill={DEEP} />
        <circle cx="142" cy="60" r="10" fill={VIOLET} />
        <circle cx="88" cy="84" r="20" fill="#fff" />
        <circle cx="88" cy="84" r="12" fill={DEEP} />
        <rect x="80" y="405" width="40" height="7" rx="3.500" fill={DEEP} />
        {cracked && <Cracks stroke="#fff" />}
      </svg>
    </>
  );
}

const DROPS = "M0-13C6-4 9 0 9 5A9 9 0 0 1-9 5C-9 0-6-4 0-13Z";

function Drops({ spots }: { spots: [number, number, number][] }) {
  return (
    <svg viewBox="0 0 200 416" className={s.drops} aria-hidden="true">
      {spots.map(([x, y, size]) => (
        <path key={`${x}-${y}`} d={DROPS} transform={`translate(${x} ${y}) scale(${size})`} />
      ))}
    </svg>
  );
}

const WET: Record<(typeof LAYERS)[number], [number, number, number][]> = {
  screen: [
    [58, 268, 2.2],
    [142, 330, 1.5],
  ],
  port: [
    [60, 110, 1.4],
    [138, 226, 2],
  ],
  battery: [
    [70, 214, 1.6],
    [136, 316, 1.3],
  ],
  camera: [
    [146, 50, 1.5],
    [62, 176, 2],
  ],
  back: [
    [56, 176, 1.7],
    [146, 340, 2.2],
  ],
};

const DRAWN: Record<(typeof LAYERS)[number], ReactNode> = {
  screen: <Swap part="screen" broken={<ScreenFace cracked />} fresh={<ScreenFace />} />,
  port: (
    <>
      <Plate outline={RING}>
        <g fill={INK}>{RING}</g>
        <path d="M200 112h3.500v52H200ZM200 180h3.500v30H200Z" fill={DEEP} />
      </Plate>
      <Swap part="port" broken={<PortFace worn />} fresh={<PortFace />} />
    </>
  ),
  battery: <Swap part="battery" broken={<BatteryFace flat />} fresh={<BatteryFace />} />,
  camera: (
    <>
      <Plate outline={BOARD}>
        <path d="M28 24h144v92H28Z" fill={VIOLET} />
        <path d="M142 34h20v20h-20ZM142 62h20v8h-20ZM142 78h20v8h-20Z" fill={INK} />
      </Plate>
      <Swap part="camera" broken={<CameraFace cracked />} fresh={<CameraFace />} />
    </>
  ),
  back: <Swap part="back" broken={<BackFace cracked />} fresh={<BackFace />} />,
};

/** Closed: the front on the left, the back on the right. Open: five layers in a row. */
export function Phone() {
  const { open, part, whole } = useShop();
  return (
    <div className={s.phone} data-open={open} data-wet={part === "water" && !whole.water}>
      {LAYERS.map((layer, i) => (
        <div
          key={layer}
          className={s.layer}
          data-back={layer === "back"}
          data-picked={open && layer === part}
          style={{ "--i": i } as CSSProperties}
        >
          {DRAWN[layer]}
          <Drops spots={WET[layer]} />
        </div>
      ))}
    </div>
  );
}
