import type { Drawing } from "./answers";
import s from "./help-centre.module.css";

/** Four small drawings. Light from the top left, three greens and ink. */
const INK = "#10201a";
const DEEP = "#0a6328";
const GREEN = "#0f7f35";
const LIGHT = "#8fd66f";
const PALE = "#dff5d3";

function Padding() {
  return (
    <svg
      viewBox="0 0 400 320"
      role="img"
      aria-label="A box cut open: five centimetres of paper on every side of a jug"
    >
      <path d="M60 60h280v220H60z" fill={LIGHT} />
      <path d="M74 74h252v192H74z" fill={PALE} />
      <g fill="none" stroke={LIGHT} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m90 92 14 16 18-14 16 18 20-16 18 16 20-18 18 16 20-14 18 16 20-18 20 14" />
        <path d="m90 248 16-16 18 14 18-16 18 16 20-16 18 16 20-16 18 14 20-14 18 16 20-14" />
        <path d="m92 126 14 14-12 16 14 18-12 16 12 18" />
        <path d="m306 126-14 14 14 18-14 16 12 18-10 16" />
      </g>
      <path d="M160 126h72v18q20 22 20 44 0 26-20 34h-72q-20-8-20-34 0-22 20-44z" fill={GREEN} />
      <path d="M160 126h20v18q-18 22-18 44 0 26 18 34h-20q-20-8-20-34 0-22 20-44z" fill={DEEP} />
      <path d="M240 152q34-8 34 24 0 26-26 32" fill="none" stroke={GREEN} strokeWidth="11" />
      <g stroke={INK} strokeWidth="3">
        <path d="M60 300h280M60 292v16M340 292v16" fill="none" />
      </g>
      <path d="M60 60h280v-12H60z" fill={GREEN} />
      <path d="M170 48h60v34h-60z" fill={INK} opacity="0.85" />
    </svg>
  );
}

function Box({ x, w, h, d, label }: { x: number; w: number; h: number; d: number; label: string }) {
  const y = 262;
  return (
    <g>
      <path d={`M${x} ${y - h}h${w}v${h}h${-w}z`} fill={GREEN} />
      <path d={`M${x} ${y - h}l${d} ${-d * 0.6}h${w}l${-d} ${d * 0.6}z`} fill={LIGHT} />
      <path d={`M${x + w} ${y - h}l${d} ${-d * 0.6}v${h}l${-d} ${d * 0.6}z`} fill={DEEP} />
      <path
        d={`M${x + w * 0.42} ${y - h}l${d} ${-d * 0.6}h${w * 0.16}l${-d} ${d * 0.6}v${h * 0.3}h${-w * 0.16}z`}
        fill={PALE}
      />
      <text x={x} y={y + 32} fill={INK} fontSize="21" fontWeight="700">
        {label}
      </text>
    </g>
  );
}

function Sizes() {
  return (
    <svg
      viewBox="0 0 400 320"
      role="img"
      aria-label="Three boxes side by side: small, medium and large"
    >
      <Box x={20} w={60} h={22} d={20} label="2 kg" />
      <Box x={112} w={80} h={53} d={28} label="10 kg" />
      <Box x={230} w={130} h={80} d={34} label="20 kg" />
    </svg>
  );
}

const CODE = ["1110111", "1010101", "1110111", "0101100", "1101011", "1010010", "1110101"]
  .flatMap((row, y) =>
    [...row].map((bit, x) =>
      bit === "1" ? `M${121 + x * 14} ${62 + y * 14}h14.4v14.4h-14.4z` : "",
    ),
  )
  .join("");

function Code() {
  return (
    <svg
      viewBox="0 0 400 320"
      role="img"
      aria-label="A phone with the shop code, held next to a card"
    >
      <rect x="92" y="20" width="156" height="280" rx="22" fill={INK} />
      <rect x="102" y="32" width="136" height="256" rx="12" fill="#ffffff" />
      <path d={CODE} fill={INK} />
      <text x="170" y="212" fill={INK} fontSize="25" fontWeight="800" textAnchor="middle">
        408 173
      </text>
      <path d="M122 240h96v26h-96z" fill={GREEN} />
      <g transform="translate(17 26) rotate(-8 300 210)">
        <rect x="222" y="158" width="156" height="98" rx="10" fill={LIGHT} />
        <rect x="236" y="174" width="40" height="48" rx="4" fill={DEEP} />
        <circle cx="256" cy="192" r="9" fill={PALE} />
        <path d="M241 222q0-16 15-16t15 16z" fill={PALE} />
        <path d="M290 178h70v9h-70zM290 198h52v9h-52zM236 234h124v8H236z" fill={GREEN} />
      </g>
    </svg>
  );
}

function Safe() {
  return (
    <svg viewBox="0 0 400 320" role="img" aria-label="A parcel in an open shed, out of the rain">
      <path d="M70 128h260v160H70z" fill={GREEN} />
      <path d="M44 132 200 34l156 98-14 18-142-88-142 88z" fill={DEEP} />
      <path d="M200 62 84 134h232z" fill={GREEN} />
      <path d="M132 150h136v138H132z" fill={INK} />
      <path d="M268 150l54 20v118h-54z" fill={LIGHT} />
      <path d="M306 226h8v14h-8z" fill={INK} />
      <path d="M154 226h78v62h-78z" fill={LIGHT} />
      <path d="M154 226l14-12h78l-14 12z" fill={PALE} />
      <path d="M232 226l14-12v62l-14 12z" fill={GREEN} />
      <path d="M186 226h14v24h-14z" fill={PALE} />
      <path d="M30 288h340v8H30z" fill={INK} />
    </svg>
  );
}

const ALL = { padding: Padding, sizes: Sizes, code: Code, safe: Safe };

export function Picture({ name }: { name: Drawing }) {
  const Shape = ALL[name];
  return (
    <div className={s.picture}>
      <Shape />
    </div>
  );
}
