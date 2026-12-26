import type { BarId } from "./data";

/* Six things on a lit shelf, cut from dark paper with coloured film where the light comes through. */
const INK = "#2b1126";

const art: Record<BarId, React.ReactNode> = {
  cider: (
    <>
      <path d="M46 52H114L106 214H54Z" fill="#fffaf0" opacity=".55" />
      <path d="M49 84H111L105 208H55Z" fill="#e0851d" />
      <path d="M48 70Q58 58 68 68Q80 54 92 68Q104 58 112 70L111 88H49Z" fill="#fffaf0" />
      <path d="M46 46H114L105 220H55ZM53 53L61 213H99L107 53Z" fill={INK} fillRule="evenodd" />
      <path d="M66 104V190M80 120V196" stroke="#fff" strokeOpacity=".5" strokeWidth="4" />
    </>
  ),
  wine: (
    <>
      <path d="M44 100H116C116 138 100 156 80 156S44 138 44 100Z" fill="#a51f3f" />
      <path
        d="M50 42H110C118 78 122 104 116 124C110 146 98 156 84 159V208H108V220H52V208H76V159C62 156 50 146 44 124C38 104 42 78 50 42ZM56 49C49 80 46 102 51 120C56 140 66 151 80 151S104 140 109 120C114 102 111 80 104 49Z"
        fill={INK}
        fillRule="evenodd"
      />
      <path
        d="M58 66C55 82 54 94 56 106"
        stroke="#fff"
        strokeOpacity=".6"
        strokeWidth="4"
        fill="none"
      />
    </>
  ),
  fizz: (
    <>
      <path d="M50 78H110V212H50Z" fill="#e8b23c" />
      <g fill="#fff8e2">
        <circle cx="66" cy="184" r="4" />
        <circle cx="84" cy="164" r="5" />
        <circle cx="96" cy="190" r="3.5" />
        <circle cx="72" cy="140" r="4.5" />
        <circle cx="92" cy="122" r="4" />
        <circle cx="68" cy="106" r="3" />
      </g>
      <path d="M58 88l26-10 12 26-26 10Z" fill="#fff8e2" opacity=".75" />
      <path d="M44 48H116V220H44ZM51 55V212H109V55Z" fill={INK} fillRule="evenodd" />
      <path d="M94 212L112 14L120 15L103 212Z" fill="#c3324f" />
      <circle cx="46" cy="58" r="24" fill="#f6cf52" />
      <path
        d="M46 34a24 24 0 1 0 0 48a24 24 0 0 0 0-48Zm0 6a18 18 0 1 1 0 36a18 18 0 0 1 0-36Zm-2 2v32h4V42Zm-14 14v4h32v-4Z"
        fill={INK}
        fillRule="evenodd"
      />
    </>
  ),
  tea: (
    <>
      <path
        d="M30 134C30 104 54 92 86 92S140 104 140 134C140 178 122 206 86 206S30 178 30 134Z"
        fill={INK}
      />
      <path
        d="M138 122C156 118 158 96 172 92L178 102C168 108 168 144 134 158ZM36 118C6 104-10 124-6 146C-2 170 18 182 40 184L36 172C20 168 8 160 6 144C4 130 14 122 32 130Z"
        fill={INK}
      />
      <path
        d="M58 86C60 72 112 72 114 86ZM78 72C76 58 96 58 94 72ZM50 206H122V220H50Z"
        fill={INK}
      />
      <path
        d="M46 130C46 114 58 108 70 106"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="5"
        fill="none"
      />
      <path
        d="M74 50C64 38 84 32 76 14M98 50C90 40 106 34 100 20"
        stroke="#fffaf0"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  corn: (
    <>
      <g fill="#fffaf0">
        <circle cx="50" cy="82" r="17" />
        <circle cx="76" cy="68" r="19" />
        <circle cx="104" cy="74" r="18" />
        <circle cx="122" cy="90" r="13" />
        <circle cx="62" cy="54" r="14" />
        <circle cx="92" cy="46" r="15" />
        <circle cx="86" cy="90" r="17" />
      </g>
      <g fill="#e9b949">
        <circle cx="72" cy="72" r="5" />
        <circle cx="103" cy="78" r="5" />
        <circle cx="50" cy="86" r="4" />
        <circle cx="92" cy="50" r="4" />
      </g>
      <path d="M32 92H136L122 220H46Z" fill={INK} />
      <path d="M54 92H70L74 220H62ZM98 92H114L106 220H94Z" fill="#c3324f" />
    </>
  ),
  almonds: (
    <>
      <g fill="#b8652a">
        <path d="M44 146C36 128 48 112 62 114C72 126 66 146 54 152Z" />
        <path d="M70 146C62 124 72 104 90 104C102 118 96 142 84 150Z" />
        <path d="M98 148C94 128 106 114 122 118C128 132 120 148 110 152Z" />
      </g>
      <path
        d="M52 146C48 134 52 124 58 120M80 144C76 130 80 116 88 112M107 146C104 136 110 126 116 124"
        stroke={INK}
        strokeOpacity=".5"
        strokeWidth="3"
        fill="none"
      />
      <path d="M16 142H148C148 180 126 206 102 208V220H62V208C38 206 16 180 16 142Z" fill={INK} />
      <path
        d="M32 156C36 172 44 184 56 190"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="5"
        fill="none"
      />
    </>
  ),
};

export function Glass({ id }: { id: BarId }) {
  return (
    <svg viewBox="-10 0 190 222" aria-hidden="true">
      {art[id]}
    </svg>
  );
}
