import s from "./bike-workshop.module.css";
import { COGS, hole, pitchRadius, RING, spoke, sprocket } from "./drive";

/** The drawing board of the hero bike, in millimetres. */
export const BOARD = { x: -350, y: -676, w: 1690, h: 1026 };
export const board = `${BOARD.x} ${BOARD.y} ${BOARD.w} ${BOARD.h}`;

/** Puts a square part with its middle on a point of the board. */
export const place = (x: number, y: number, r: number) => ({
  left: `${((x - r - BOARD.x) / BOARD.w) * 100}%`,
  top: `${((y - r - BOARD.y) / BOARD.h) * 100}%`,
  width: `${((r * 2) / BOARD.w) * 100}%`,
});

const SPOKES = Array.from({ length: 32 }, (_, i) => i);
const near = SPOKES.filter((i) => i % 2 === 0);
const far = SPOKES.filter((i) => i % 2 === 1);
const lace = (list: number[], rim: number, flange: number) =>
  list
    .map((i) => {
      const p = spoke(i, rim, flange);
      return `M${p.x1} ${p.y1}L${p.x2} ${p.y2}`;
    })
    .join("");

/** A round tube between two points, lit from above: a taper with its own gradient across it. */
function Tube({
  id,
  from,
  to,
  w,
  end = w,
  tone = "Frame",
}: {
  id: string;
  from: [number, number];
  to: [number, number];
  w: number;
  end?: number;
  tone?: "Frame" | "Dark" | "Steel";
}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const long = Math.hypot(x2 - x1, y2 - y1);
  let nx = (y2 - y1) / long;
  let ny = -(x2 - x1) / long;
  // The light always comes from the upper left.
  if (nx + ny * 1.6 > 0) {
    nx = -nx;
    ny = -ny;
  }
  const f = (n: number) => Math.round(n * 10) / 10;
  const p = (x: number, y: number, d: number) => `${f(x + nx * d)} ${f(y + ny * d)}`;
  return (
    <>
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={f(x1 + (nx * w) / 2)}
        y1={f(y1 + (ny * w) / 2)}
        x2={f(x1 - (nx * w) / 2)}
        y2={f(y1 - (ny * w) / 2)}
        href={`#bw${tone}`}
      />
      <path
        d={`M${p(x1, y1, w / 2)}L${p(x2, y2, end / 2)}L${p(x2, y2, -end / 2)}L${p(x1, y1, -w / 2)}Z`}
        fill={`url(#${id})`}
      />
    </>
  );
}

function Tones() {
  return (
    <>
      <linearGradient id="bwFrame">
        <stop offset="0" className={s.mint1} />
        <stop offset="0.2" className={s.mint0} />
        <stop offset="0.42" className={s.mint1} />
        <stop offset="1" className={s.mint2} />
      </linearGradient>
      <linearGradient id="bwDark">
        <stop offset="0" className={s.dark1} />
        <stop offset="0.24" className={s.dark0} />
        <stop offset="0.5" className={s.dark1} />
        <stop offset="1" className={s.dark2} />
      </linearGradient>
      <linearGradient id="bwSteel">
        <stop offset="0" className={s.steel1} />
        <stop offset="0.25" className={s.steel0} />
        <stop offset="0.55" className={s.steel1} />
        <stop offset="1" className={s.steel2} />
      </linearGradient>
    </>
  );
}

/** The work stand, quiet behind the bike. */
export function Stand() {
  return (
    <svg className={s.layer} viewBox={board} aria-hidden="true">
      <g className={s.stand}>
        <path d="M206 -540H238V322H206Z" />
        <rect x="178" y="-556" width="86" height="58" rx="12" />
        <path d="M60 350C70 330 150 322 206 320H238C294 322 374 330 384 350Z" />
      </g>
    </svg>
  );
}

export function WheelArt({ rear }: { rear?: boolean }) {
  const flange = rear ? 23 : 19;
  return (
    <svg viewBox="-345 -345 690 690" aria-hidden="true">
      <circle r="325" className={s.tyre} />
      <circle r="336.5" className={s.tread} />
      <circle r="314" className={s.bead} />
      <path id={rear ? "bwTyreA" : "bwTyreB"} d="M-318.5 0A318.5 318.5 0 0 1 318.5 0" fill="none" />
      <text className={s.tyreMark} dy="-3">
        <textPath href={rear ? "#bwTyreA" : "#bwTyreB"} startOffset="50%">
          RUNOUT 28-622
        </textPath>
      </text>
      <circle r="302" className={s.rim} />
      <circle r="309.5" className={s.rimEdge} />
      <circle r="294" className={s.rimEdge} />
      <g data-spokes>
        <path d={lace(far, 294, flange)} className={s.spokeFar} />
        <path d={lace(near, 294, flange)} className={s.spokeNear} />
      </g>
      <g data-blur className={s.blur}>
        <path d={lace(far, 294, flange)} />
        <path d={lace(near, 294, flange)} />
      </g>
      <path d="M293 0H262" className={s.valve} transform="rotate(5.6)" />
      <path d="M268 0H254" className={s.valveCap} transform="rotate(5.6)" />
      <circle r={flange + 6} className={s.flange} />
      <circle r={flange - 1} className={s.flangeHoles} />
      <circle r="9" className={s.hubCore} />
    </svg>
  );
}

/** Frame, fork, bars and saddle. Everything that never turns. */
export function FrameArt() {
  return (
    <svg className={s.layer} viewBox={board} aria-hidden="true">
      <defs>
        <Tones />
      </defs>
      {/* Seat post, clamp and saddle */}
      <Tube id="bwPost" from={[202, -604]} to={[250, -446]} w={27} tone="Dark" />
      <path className={s.rail} d="M112 -604C160 -588 230 -590 298 -616" />
      <path
        className={s.saddle}
        d="M62 -628C66 -652 112 -652 158 -645C214 -638 262 -648 326 -644C350 -642 354 -628 336 -622C292 -612 236 -616 192 -600C160 -588 120 -582 90 -592C70 -599 60 -612 62 -628Z"
      />
      <path
        className={s.saddleLight}
        d="M76 -634C96 -646 134 -638 170 -634C220 -629 276 -638 334 -635"
      />
      {/* Stays */}
      <Tube id="bwSeatStay" from={[256, -424]} to={[2, -4]} w={17} end={12} />
      <Tube id="bwChainStay" from={[408, 70]} to={[0, 2]} w={25} end={15} />
      <path className={s.dropout} d="M-14 -8C-8 -18 12 -18 17 -8L22 34C22 46 6 48 2 38L-14 12Z" />
      {/* Fork */}
      <Tube id="bwFork" from={[830, -338]} to={[985, 1]} w={31} end={15} />
      <circle cx="985" cy="0" r="12" className={s.axle} />
      <circle cx="985" cy="0" r="5" className={s.axleCap} />
      {/* Main triangle */}
      <Tube id="bwSeatTube" from={[244, -466]} to={[408, 70]} w={33} />
      <Tube id="bwTopTube" from={[258, -430]} to={[794, -452]} w={31} />
      <Tube id="bwDownTube" from={[822, -366]} to={[408, 70]} w={41} />
      <Tube id="bwHeadTube" from={[784, -488]} to={[832, -334]} w={43} />
      <Tube id="bwCupA" from={[781, -498]} to={[785, -485]} w={46} tone="Dark" />
      <Tube id="bwCupB" from={[831, -337]} to={[835, -324]} w={46} tone="Dark" />
      <Tube id="bwCollar" from={[240, -478]} to={[246, -458]} w={38} tone="Dark" />
      <path id="bwDecal" d="M474 24L812 -332" fill="none" />
      <text className={s.decal} dy="10">
        <textPath href="#bwDecal" startOffset="50%">
          RUNOUT
        </textPath>
      </text>
      <circle cx="408" cy="70" r="27" className={s.shell} />
      {/* Brakes */}
      <g className={s.brake}>
        <path d="M170 -352C180 -360 196 -352 200 -340L190 -312L178 -286C174 -276 160 -280 162 -292L164 -322C162 -334 162 -344 170 -352Z" />
        <path d="M824 -354C836 -368 862 -366 868 -350C872 -338 866 -328 868 -318L874 -300C876 -290 862 -286 857 -295L846 -318C836 -326 822 -340 824 -354Z" />
      </g>
      {/* Stem and bars */}
      <Tube id="bwSteerer" from={[772, -526]} to={[782, -494]} w={34} tone="Dark" />
      <Tube id="bwStem" from={[766, -520]} to={[874, -554]} w={32} end={28} tone="Dark" />
      <path
        className={s.cable}
        d="M962 -578C948 -628 872 -618 852 -520C842 -466 856 -410 848 -360"
      />
      <path className={s.cable} d="M960 -574C930 -642 744 -610 736 -454" />
      <path
        className={s.lever}
        d="M978 -574C1004 -552 1004 -510 996 -470C993 -456 994 -446 1002 -438"
      />
      <path
        className={s.tape}
        d="M874 -554L922 -551C972 -546 982 -490 966 -456C950 -424 916 -416 852 -414"
      />
      <path
        className={s.tapeLight}
        d="M884 -560L920 -558C944 -556 962 -544 970 -524M902 -423L862 -421"
      />
      <path
        className={s.hood}
        d="M916 -569C936 -569 952 -574 964 -588C972 -600 990 -604 998 -592C1005 -580 997 -562 986 -546C980 -536 974 -528 966 -526C954 -540 938 -548 916 -548Z"
      />
      <circle cx="874" cy="-554" r="18" className={s.clamp} />
      <circle cx="852" cy="-414" r="15" className={s.barEnd} />
    </svg>
  );
}

const cassetteParts = COGS.map((teeth, i) => ({
  teeth,
  d:
    sprocket(teeth) +
    // The big ones are cut away between the arms.
    (teeth > 19
      ? Array.from({ length: 6 }, (_, k) => {
          const a = (k * Math.PI) / 3 + i * 0.25;
          const r = pitchRadius(teeth) - 13;
          return hole(teeth > 26 ? 6.5 : 4, Math.cos(a) * r, Math.sin(a) * r);
        }).join("")
      : hole(7)),
}));

export function CassetteArt() {
  return (
    <svg viewBox="-80 -80 160 160" aria-hidden="true">
      {cassetteParts.map((c, i) => (
        <path
          key={c.teeth}
          d={c.d}
          fillRule="evenodd"
          className={s.cog}
          style={{ "--deep": i / (COGS.length - 1) } as React.CSSProperties}
        />
      ))}
      <circle r="15" className={s.lockring} />
      <circle r="9.5" className={s.lockringHole} />
    </svg>
  );
}

const arms = Array.from({ length: 5 }, (_, i) => (i * 360) / 5 + 36);

export function RingArt() {
  const r = pitchRadius(RING);
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden="true">
      <path d={sprocket(RING) + hole(r - 15)} fillRule="evenodd" className={s.ring} />
      <circle r={r - 7.5} className={s.ringLine} />
      {arms.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 -17L70 -8C80 -7 80 7 70 8L0 17Z" className={s.spider} />
          <circle cx="68.5" r="4.2" className={s.bolt} />
        </g>
      ))}
    </svg>
  );
}

/** One crank arm, 170 mm between the axle and the pedal, pointing along x. */
export function ArmArt({ far: behind }: { far?: boolean }) {
  return (
    <svg viewBox="-200 -200 400 400" aria-hidden="true" data-far={behind || undefined}>
      <path
        className={s.arm}
        d="M0 -22C40 -20 120 -13 166 -14A14 14 0 0 1 166 14C120 13 40 20 0 22A22 22 0 0 1 0 -22Z"
      />
      {!behind && (
        <>
          <path className={s.armLight} d="M26 -10C70 -8 120 -5 158 -5" />
          <circle r="11" className={s.armBolt} />
          <path d="M-4 -4H4V4H-4Z" className={s.armHex} />
        </>
      )}
    </svg>
  );
}

export function PedalArt() {
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true">
      <rect x="-47" y="-11" width="94" height="22" rx="6" className={s.pedal} />
      <path
        d="M-40 -14.500V-9M-20 -14.500V-9M20 -14.500V-9M40 -14.500V-9M-40 14.500V9M-20 14.500V9M20 14.500V9M40 14.500V9"
        className={s.pins}
      />
      <circle r="8" className={s.pedalAxle} />
    </svg>
  );
}
