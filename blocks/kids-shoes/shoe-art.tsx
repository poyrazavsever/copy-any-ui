import type { CSSProperties, ReactNode } from "react";
import s from "./kids-shoes.module.css";
import type { Colour, ShoeId } from "./shoes";

/* All shoes stand on y = 130 and point right, in a 200 x 140 box. */
const LOW =
  "M30 114C25 98 25 78 30 60C31 54 36 53 40 56C50 63 64 63 74 55L84 46C88 43 92 44 95 48C106 62 120 73 142 78C166 83 180 94 180 114Z";
const ANKLE =
  "M30 114C25 98 30 80 30 62L29 30C29 26 32 24 36 24H84C89 24 92 27 92 32C92 52 101 67 124 74C160 80 180 92 180 114Z";
const TALL =
  "M30 114C26 98 33 80 32 62L28 14C28 10 30 8 34 8H90C94 8 96 10 96 14L93 52C94 67 108 73 130 77C164 82 180 94 180 114Z";
const BAR =
  "M30 114C25 98 25 80 30 62C31 56 36 56 40 60C50 76 66 87 86 87C100 87 106 80 118 77C128 75 140 76 150 79C170 85 180 98 180 114Z";
const SOLE =
  "M27 109H181C187 109 188 114 186 120C184 127 178 130 170 130H38C28 130 24 126 24 118C24 112 25 109 27 109Z";
const THIN =
  "M28 112H181C186 112 187 116 185 121C183 127 178 130 170 130H38C29 130 25 127 25 120C25 115 26 112 28 112Z";
const TREAD =
  "M27 107H181C187 107 188 112 187 118L183 130H166L162 125H150L146 130H128L124 125H112L108 130H90L86 125H76L72 130H32C26 130 24 126 24 118C24 111 25 107 27 107Z";

/** Render once per page: the outlines that straps and panels are cut by. */
export function ShoeDefs() {
  return (
    <svg className={s.defs} aria-hidden="true" width="0" height="0">
      <defs>
        <clipPath id="ks-low">
          <path d={LOW} />
        </clipPath>
        <clipPath id="ks-ankle">
          <path d={ANKLE} />
        </clipPath>
        <clipPath id="ks-tall">
          <path d={TALL} />
        </clipPath>
        <clipPath id="ks-bar">
          <path d={BAR} />
        </clipPath>
      </defs>
    </svg>
  );
}

function Upper({ cut, d, children }: { cut: string; d: string; children?: ReactNode }) {
  return (
    <>
      <path className={s.main} d={d} />
      <g clipPath={`url(#${cut})`}>
        {children}
        <path className={s.under} d="M0 101H200V120H0Z" />
      </g>
    </>
  );
}

const LOW_LACES = "M94 60L106 50M103 69L115 59M113 76L124 66M124 82L134 71";
const BOOT_LACES = "M78 40H95M79 52H97M85 65L101 58M95 75L109 65M108 81L120 70";

const ART: Record<ShoeId, ReactNode> = {
  dash: (
    <>
      <Upper cut="ks-low" d={LOW}>
        <path className={s.trim} d="M20 50H46C40 74 44 92 58 116H20Z" />
        <path className={s.trim} d="M190 76H152C142 88 142 102 148 116H190Z" />
        <path className={s.band} strokeWidth="15" d="M112 44L72 86" />
        <path className={s.band} strokeWidth="15" d="M138 62L98 98" />
      </Upper>
      <path className={s.sole} d={SOLE} />
    </>
  ),
  lark: (
    <>
      <g clipPath="url(#ks-low)">
        <path className={s.main} d="M20 40H52C46 74 54 90 72 98H190V120H20Z" />
        <path className={s.mainLine} strokeWidth="15" d="M34 70C56 78 76 66 100 44" />
        <path className={s.mainLine} strokeWidth="19" d="M124 60L100 112" />
        <path className={s.mainLine} strokeWidth="19" d="M158 72L138 112" />
        <path className={s.under} d="M0 103H200V120H0Z" />
      </g>
      <circle className={s.trim} cx="54" cy="72" r="4.5" />
      <circle className={s.trim} cx="111" cy="88" r="4.5" />
      <circle className={s.trim} cx="148" cy="92" r="4.5" />
      <path className={s.sole} d={SOLE} />
    </>
  ),
  puddle: (
    <>
      <Upper cut="ks-tall" d={TALL}>
        <path className={s.trim} d="M0 22H200V32H0Z" />
        <path className={s.shine} strokeWidth="6" d="M44 46L47 78" />
      </Upper>
      <path className={s.sole} d={TREAD} />
    </>
  ),
  button: (
    <>
      <path className={s.far} strokeWidth="11" d="M80 53C91 60 96 72 98 92" />
      <Upper cut="ks-bar" d={BAR} />
      <path className={s.mainLine} strokeWidth="12" d="M60 88C61 70 68 58 81 53" />
      <circle className={s.trim} cx="61" cy="82" r="5.5" />
      <path className={s.soleDark} d={THIN} />
    </>
  ),
  skipper: (
    <>
      <path className={s.trim} d="M80 52L90 34C94 31 100 33 102 38L108 62Z" />
      <Upper cut="ks-low" d={LOW}>
        <path className={s.trim} d="M190 70H158C146 82 144 100 148 118H190Z" />
        <path className={s.trim} d="M24 50H39V118H24Z" />
        <path className={s.seam} d="M80 60C92 80 108 90 128 92" />
      </Upper>
      <path className={s.lace} d={LOW_LACES} />
      <path className={s.sole} d={SOLE} />
      <path className={s.mainLine} strokeWidth="3" d="M28 118H184" />
    </>
  ),
  moss: (
    <>
      <Upper cut="ks-ankle" d={ANKLE}>
        <path className={s.trim} d="M0 20H200V33H0Z" />
        <path className={s.dark} d="M190 84H156C146 92 144 104 146 118H190Z" />
        <path className={s.dark} d="M20 78H44C46 94 52 104 62 118H20Z" />
        <path className={s.seam} d="M70 34C70 64 84 84 114 92" />
      </Upper>
      <path className={s.lace} d={BOOT_LACES} />
      <path className={s.soleDark} d={TREAD} />
    </>
  ),
  pebble: (
    <>
      <Upper cut="ks-low" d={LOW}>
        <path className={s.seam} d="M130 60C122 80 122 96 128 116" />
        <path className={s.band} strokeWidth="25" d="M124 48L82 86" />
      </Upper>
      <path className={s.soleDark} d={THIN} />
    </>
  ),
  drift: (
    <>
      <Upper cut="ks-tall" d={TALL}>
        <path className={s.seam} d="M0 46H100M0 62H110" />
        <path className={s.dark} d="M0 88C60 84 120 82 200 92V120H0Z" />
        <path className={s.band} strokeWidth="17" d="M122 58L56 80" />
      </Upper>
      <rect className={s.wool} x="22" y="6" width="80" height="22" rx="11" />
      <path className={s.sole} d={TREAD} />
    </>
  ),
  tide: (
    <>
      <path className={s.far} strokeWidth="10" d="M80 53C89 58 93 70 94 90" />
      <Upper cut="ks-bar" d={BAR}>
        <circle className={s.trim} cx="128" cy="91" r="4.5" />
        <circle className={s.trim} cx="142" cy="90" r="4.5" />
        <circle className={s.trim} cx="156" cy="94" r="4.5" />
      </Upper>
      <path className={s.mainLine} strokeWidth="11" d="M118 84C108 80 94 66 84 54" />
      <path className={s.mainLine} strokeWidth="11" d="M58 86C59 70 67 58 81 53" />
      <rect className={s.trim} x="53" y="74" width="12" height="11" rx="2" />
      <path className={s.sole} d={THIN} />
    </>
  ),
  tug: (
    <>
      <path className={s.loop} d="M34 28V16C34 11 44 11 44 16V28" />
      <Upper cut="ks-ankle" d={ANKLE}>
        <path className={s.trim} d="M48 20H76L70 72C68 78 58 78 56 72Z" />
      </Upper>
      <path className={s.soleDark} d={SOLE} />
    </>
  ),
  monday: (
    <>
      <Upper cut="ks-low" d={LOW}>
        <path className={s.seam} d="M190 100C166 88 144 88 128 98C122 102 118 108 118 118" />
        <path className={s.band} strokeWidth="26" d="M122 50L78 84" />
      </Upper>
      <path className={s.soleDark} d={SOLE} />
    </>
  ),
  hum: (
    <>
      <Upper cut="ks-low" d={LOW}>
        <path className={s.stripes} d="M0 68H200M0 84H200M0 100H200" />
        <path className={s.main} d="M72 40H108L96 82C94 87 88 87 86 82Z" />
      </Upper>
      <path className={s.sole} d={THIN} />
    </>
  ),
};

export function ShoeArt({
  id,
  colour,
  label,
  className,
  box = "0 0 200 130",
}: {
  id: ShoeId;
  colour: Colour;
  label?: string;
  className?: string;
  /** Part of the drawing to show. */
  box?: string;
}) {
  const style = { "--c-main": colour.main, "--c-trim": colour.trim } as CSSProperties;
  return label ? (
    <svg className={className} viewBox={box} style={style} role="img" aria-label={label}>
      {ART[id]}
    </svg>
  ) : (
    <svg className={className} viewBox={box} style={style} aria-hidden="true">
      {ART[id]}
    </svg>
  );
}
