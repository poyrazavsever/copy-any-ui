import type { TradeId } from "./data";

/* Five pictures in three flat tones of the shop's colour: white, tint and deep. */

const W = "#ffffff";
const T = "var(--tint)";
const D = "var(--deep)";

const steps = (count: number, size: number, from = 0) =>
  Array.from({ length: count }, (_, i) => from + i * size);
const TEETH = steps(17, 21.5, 32);
const SPOKES = steps(12, 30);
const WEDGES = steps(9, 40);

function Tulip({ x, y, r = 0, k = 1 }: { x: number; y: number; r?: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
      <path d="M-58-62C-74 20-52 74 0 74S74 20 58-62L0 10z" fill={T} />
      <path d="M0-88C-46-40-46 40 0 74 46 40 46-40 0-88z" fill={W} />
    </g>
  );
}

function Flowers() {
  return (
    <>
      <g fill="none" stroke={D} strokeWidth="13">
        <path d="M250 170V470" />
        <path d="M118 250C130 340 190 390 226 470" />
        <path d="M388 240C376 340 312 390 276 470" />
      </g>
      <path d="M244 470C150 420 92 380 64 306 150 330 226 380 244 470z" fill={D} />
      <path d="M256 470C360 430 424 392 452 330 362 340 280 390 256 470z" fill={D} />
      <Tulip x={114} y={190} r={-14} k={0.95} />
      <Tulip x={390} y={180} r={13} k={0.95} />
      <Tulip x={250} y={118} k={1.2} />
    </>
  );
}

function Loaf({ y, x }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 52C0 14 50 0 110 0H370C430 0 480 14 480 52S430 104 370 104H110C50 104 0 90 0 52z"
        fill={W}
      />
      <path
        d="M2 62C10 92 56 104 110 104H370C424 104 470 92 478 62 440 82 400 84 370 84H110C80 84 40 82 2 62z"
        fill={T}
      />
      {[70, 160, 250, 340].map((s) => (
        <path
          key={s}
          transform={`translate(${s} 0)`}
          d="M0 74C8 44 38 22 72 18 66 48 36 70 0 74z"
          fill={D}
        />
      ))}
    </g>
  );
}

function Bakery() {
  return (
    <g transform="translate(250 228) scale(.8) rotate(-24) translate(-240 -186)">
      <Loaf x={52} y={0} />
      <Loaf x={-8} y={134} />
      <Loaf x={-44} y={268} />
    </g>
  );
}

function Barber() {
  return (
    <>
      <clipPath id="tw-pole">
        <path d="M80 96h120v290H80z" />
      </clipPath>
      <path d="M80 96h120v290H80z" fill={W} />
      <g clipPath="url(#tw-pole)" fill={D}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} transform={`translate(0 ${i * 104})`} d="M80 130L200 58V110L80 182z" />
        ))}
      </g>
      <path d="M170 96h30v290h-30z" fill={D} opacity=".16" />
      <path d="M92 60a48 48 0 0 1 96 0z" fill={W} />
      <path d="M64 60h152v36H64zM64 386h152v36H64z" fill={D} />
      <path d="M92 422h96v18a22 22 0 0 1-22 22h-52a22 22 0 0 1-22-22z" fill={W} />
      <g transform="translate(304 36) rotate(9) scale(.92)">
        <path d="M58 0H150V20H58zM58 400H150V420H58z" fill={W} />
        {TEETH.map((y) => (
          <path key={y} d={`M58 ${y}h92v12h-92z`} fill={W} />
        ))}
        <path d="M22 0H60V420H22A22 22 0 0 1 0 398V22A22 22 0 0 1 22 0z" fill={T} />
      </g>
    </>
  );
}

function Bikes() {
  return (
    <g transform="translate(250 236)">
      <circle r="214" fill="none" stroke={D} strokeWidth="30" />
      <circle r="190" fill="none" stroke={W} strokeWidth="14" />
      <g stroke={T} strokeWidth="4">
        {SPOKES.map((turn) => (
          <path key={turn} transform={`rotate(${turn})`} d="M0 26L180 34M0-26L180-34" />
        ))}
      </g>
      <circle r="38" fill={W} />
      <circle r="15" fill={D} />
    </g>
  );
}

function Grocer() {
  return (
    <>
      <g transform="translate(322 292)">
        <circle r="170" fill={W} />
        <circle r="152" fill={T} />
        {WEDGES.map((turn) => (
          <path
            key={turn}
            transform={`rotate(${turn})`}
            d="M0-16L42-116C46-130 36-138 22-140A142 142 0 0 0-22-140C-36-138-46-130-42-116z"
            fill={D}
          />
        ))}
      </g>
      <path d="M136 84C140 56 150 38 170 22" fill="none" stroke={D} strokeWidth="13" />
      <path d="M150 64C176 24 218 20 250 32 232 68 192 86 150 64z" fill={D} />
      <path
        d="M136 76C98 76 88 112 84 160 78 214 24 244 24 322 24 392 72 440 136 440S248 392 248 322C248 244 194 214 188 160 184 112 174 76 136 76z"
        fill={W}
      />
      <path
        d="M150 77C190 200 214 330 136 440 200 440 248 392 248 322 248 244 194 214 188 160 184 116 176 82 150 77z"
        fill={T}
      />
    </>
  );
}

const ART = { flowers: Flowers, bakery: Bakery, barber: Barber, bikes: Bikes, grocer: Grocer };

export function Art({ trade, className }: { trade: TradeId; className?: string }) {
  const Picture = ART[trade];
  return (
    <svg className={className} viewBox="0 0 500 470" aria-hidden="true">
      <Picture />
    </svg>
  );
}
