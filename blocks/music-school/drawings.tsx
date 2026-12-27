import type { ReactNode } from "react";
import s from "./music-school.module.css";
import type { InstrumentId } from "./school";

/* All six are drawn to one scale: a unit is a millimetre of the real thing. */

/** Draws the right half given and its mirror image around x = c. */
const Both = ({ c, children }: { c: number; children: ReactNode }) => (
  <>
    {children}
    <g transform={`matrix(-1 0 0 1 ${c * 2} 0)`}>{children}</g>
  </>
);
const steps = (n: number) => Array.from({ length: n }, (_, i) => i);

const Piano = () => (
  <svg viewBox="0 0 1500 1240" aria-hidden="true">
    <rect className={s.lilacDeep} x="70" y="60" width="1360" height="1130" rx="8" />
    <rect className={s.lilac} x="110" y="110" width="1280" height="410" rx="10" />
    <rect className={s.lilac} x="110" y="760" width="1280" height="330" rx="10" />
    <rect className={s.lilacLight} x="40" y="20" width="1420" height="52" rx="10" />
    <rect className={s.lilacDark} x="70" y="72" width="1360" height="14" />
    {/* The music desk, with a tune on it */}
    <rect className={s.lilacDark} x="430" y="486" width="640" height="22" rx="6" />
    <path className={s.paperFill} d="M540 220h205v266H540zM755 220h205v266H755z" />
    <path className={s.paperShade} d="M735 220h10v266h-10zM755 220h10v266h-10z" />
    <path
      className={s.scoreLine}
      d="M566 264h140M566 312h110M566 360h140M566 408h84M790 264h140M790 312h140M790 360h96M790 408h140"
    />
    {/* Keys */}
    <rect className={s.lilacDark} x="70" y="560" width="1360" height="170" />
    <rect className={s.paperFill} x="130" y="604" width="1240" height="78" />
    <path
      className={s.keyLines}
      d={steps(51)
        .map((i) => `M${(130 + ((i + 1) * 1240) / 52).toFixed(1)} 604v78`)
        .join("")}
    />
    <path
      className={s.keyBlacks}
      d={steps(51)
        .filter((i) => ![1, 4].includes((i + 7 - 0) % 7))
        .map((i) => `M${(130 + ((i + 1) * 1240) / 52).toFixed(1)} 604v46`)
        .join("")}
    />
    <rect className={s.lilacLight} x="40" y="682" width="1420" height="50" rx="8" />
    <rect className={s.lilacDark} x="70" y="732" width="1360" height="14" />
    <rect className={s.lilacDeep} x="40" y="732" width="66" height="470" rx="6" />
    <rect className={s.lilacDeep} x="1394" y="732" width="66" height="470" rx="6" />
    <rect className={s.lilacLight} x="20" y="1184" width="1460" height="56" rx="8" />
    <path className={s.gold} d="M676 1128h28v66h-28zM736 1128h28v66h-28zM796 1128h28v66h-28z" />
  </svg>
);

const Guitar = () => (
  <svg viewBox="0 0 370 1000" aria-hidden="true">
    <Both c={185}>
      <path
        className={s.gold}
        d="M184 506C240 494 322 520 322 604c0 50-30 68-30 106 0 46 74 66 74 154 0 98-82 136-182 136z"
      />
    </Both>
    <Both c={185}>
      <path
        className={s.goldLight}
        d="M184 522c50-12 122 10 122 82 0 46-30 64-30 106 0 52 74 74 74 154 0 86-74 120-166 120z"
      />
    </Both>
    <circle className={s.goldDeep} cx="185" cy="700" r="56" />
    <circle className={s.ink} cx="185" cy="700" r="45" />
    <path
      className={s.goldDeep}
      d="M120 846h130a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H120a8 8 0 0 1-8-8v-16a8 8 0 0 1 8-8z"
    />
    <path className={s.ink} d="M160 158h50l6 486h-62z" />
    <path
      className={s.fret}
      d={steps(15)
        .map((i) => `M157 ${(850 - 692 / 2 ** (i / 12)).toFixed(1)}h57`)
        .join("")}
    />
    <path className={s.goldDeep} d="M150 8q35-14 70 0l-6 154h-58z" />
    <path
      className={s.pegs}
      d="M150 38h-20M150 80h-20M152 122h-20M220 38h20M220 80h20M218 122h20"
    />
    <path
      className={s.string}
      d="M165 150v704M173 120v734M181 80v774M189 80v774M197 120v734M205 150v704"
    />
  </svg>
);

const Violin = () => (
  <svg viewBox="0 0 210 595" aria-hidden="true">
    <Both c={105}>
      <path
        className={s.rust}
        d="M104 236c44-6 84 14 84 62 0 26-10 38-16 52l9 9c-22 6-28 30-26 52 2 24 10 36 30 42l-7 10c18 14 32 34 32 60 0 50-46 70-106 70z"
      />
      <path
        className={s.rustLight}
        d="M104 246c36-5 74 10 74 52 0 24-12 40-20 58-12 12-16 34-14 55 2 25 10 38 24 50 18 12 30 32 30 60 0 44-40 62-94 62z"
      />
    </Both>
    <path
      className={s.fHole}
      d="M68 372c-12 6-2 26 0 38s10 32-4 38M142 372c12 6 2 26 0 38s-10 32 4 38"
    />
    <path className={s.ink} d="M92 60h26l7 336H85z" />
    <path className={s.rust} d="M92 72V40c-8-6-10-30 13-32 23 2 21 26 13 32v32z" />
    <circle className={s.rustDeep} cx="105" cy="24" r="8" />
    <path className={s.pegs} d="M92 46H76M92 62H74M118 40h16M118 56h18" />
    <path className={s.paperFill} d="M80 428q25-12 50 0v8H80z" />
    <path className={s.ink} d="M90 476h30l-7 88H97z" />
    <path className={s.string} d="M98 60l-4 420M103 60l-1 420M108 60v420M113 60l3 420" />
  </svg>
);

const Clarinet = () => (
  <svg viewBox="0 0 64 664" aria-hidden="true">
    <path className={s.lilacDeep} d="M22 82h20v482c0 44 8 70 18 98H4c10-28 18-54 18-98z" />
    <path className={s.lilacDark} d="M22 82h8v482c0 44-10 70-18 98H4c10-28 18-54 18-98z" />
    <path className={s.lilacDark} d="M25 78c0-34 2-60 3-76 6-4 11 0 11 6l1 70z" />
    <path
      className={s.gold}
      d="M22 40h20v8H22zM20 76h24v10H20zM19 134h26v8H19zM19 338h26v8H19zM20 556h24v10H20z"
    />
    <path className={s.goldLine} d="M5 660h54" />
    <path className={s.goldLine} d="M46 150v150M46 366v170M14 210v70M14 420v110" />
    {[170, 204, 236, 268, 304, 372, 404, 438, 474, 512].map((y) => (
      <g key={y}>
        <circle className={s.gold} cx="32" cy={y} r="11" />
        <circle className={s.ink} cx="32" cy={y} r="5.5" />
      </g>
    ))}
    <path className={s.gold} d="M4 208h14v12H4zM4 424h14v12H4zM44 284h15v12H44zM44 520h15v12H44z" />
  </svg>
);

const Trumpet = () => (
  <svg viewBox="0 0 170 490" aria-hidden="true">
    {/* It stands on its bell, the mouthpiece up. */}
    <path className={s.tubeBack} d="M112 60v300a26 26 0 0 1-26 26H58" />
    <path className={s.tube} d="M58 330V100a27 27 0 0 1 54 0" />
    <path className={s.tubeThin} d="M112 26v80" />
    <path className={s.gold} d="M101 0h22l-6 30h-10z" />
    <path
      className={s.gold}
      d="M50 320h16c0 78 12 126 52 160a4 4 0 0 1-2 6H0a4 4 0 0 1-2-6c40-34 52-82 52-160z"
    />
    <path className={s.goldLight} d="M54 320h5c0 82-8 128-34 160H9c36-36 45-82 45-160z" />
    <path className={s.goldDeep} d="M0 478h116a4 4 0 0 1 0 9H0a4 4 0 0 1 0-9z" />
    {[176, 212, 248].map((y) => (
      <g key={y}>
        <rect className={s.goldDeep} x="50" y={y} width="78" height="28" rx="5" />
        <rect className={s.goldLight} x="56" y={y + 5} width="66" height="7" rx="3" />
        <rect className={s.goldDeep} x="128" y={y + 10} width="22" height="8" />
        <rect className={s.paperFill} x="148" y={y + 3} width="9" height="22" rx="4" />
      </g>
    ))}
  </svg>
);

const Drums = () => (
  <svg viewBox="0 0 420 780" aria-hidden="true">
    <path className={s.stand} d="M210 250v400M210 560L70 772M210 560l140 212M210 640v122" />
    <path className={s.stand} d="M210 300L60 214M210 300l150-86" />
    <rect className={s.lilac} x="30" y="66" width="360" height="146" />
    <path className={s.lilacLight} d="M52 66h70v146H52z" />
    <path className={s.lilacDeep} d="M318 66h72v146h-72z" />
    <path
      className={s.gold}
      d="M22 52h376a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6zM22 198h376a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6v-16a6 6 0 0 1 6-6z"
    />
    <path className={s.goldLight} d="M22 56h376v6H22zM22 202h376v6H22z" />
    <path className={s.lug} d="M84 96v86M168 96v86M252 96v86M336 96v86" />
    <rect className={s.paperFill} x="26" y="42" width="368" height="11" rx="5" />
    <path className={s.stick} d="M78 36L352 14M120 14l252 24" />
    <path className={s.stickTip} d="M78 36l10-1M120 14l10 1" />
  </svg>
);

const all: Record<InstrumentId, () => ReactNode> = {
  piano: Piano,
  guitar: Guitar,
  violin: Violin,
  clarinet: Clarinet,
  trumpet: Trumpet,
  drums: Drums,
};
/** Real widths, in millimetres. */
export const widthOf: Record<InstrumentId, number> = {
  piano: 1500,
  guitar: 370,
  violin: 210,
  clarinet: 64,
  trumpet: 170,
  drums: 420,
};
export function Drawing({ id }: { id: InstrumentId }) {
  const One = all[id];
  return <One />;
}
