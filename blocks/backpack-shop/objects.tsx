/** The six things from the bag. Each is drawn around 0,0 and lit from the upper left. */

const INK = "#0c1a26";

export function SleepingBag() {
  return (
    <g>
      <rect x="-128" y="-62" width="256" height="124" rx="40" fill="#31547a" />
      <path d="M-88 -62H88Q128 -62 128 -22V-14H-128V-22Q-128 -62 -88 -62Z" fill="#4a719b" />
      <path d="M-128 22V26Q-128 62 -88 62H88Q128 62 128 22Z" fill="#234060" />
      <ellipse cx="104" cy="0" rx="28" ry="56" fill="#1d3650" />
      <ellipse cx="104" cy="0" rx="19" ry="41" fill="none" stroke="#5d83ab" strokeWidth="5" />
      <ellipse cx="104" cy="0" rx="8" ry="20" fill="none" stroke="#5d83ab" strokeWidth="5" />
      {[-76, 18].map((x) => (
        <g key={x}>
          <rect x={x} y="-64" width="17" height="128" rx="3" fill="#e9eef2" />
          <rect x={x - 4} y="-14" width="25" height="24" rx="5" fill={INK} />
        </g>
      ))}
    </g>
  );
}

export function Jumper() {
  const ribs = Array.from({ length: 11 }, (_, i) => -50 + i * 10);
  return (
    <g>
      <path
        d="M-104 -28Q-108 -66 -72 -68H72Q108 -66 104 -28L106 44Q106 66 84 66H-84Q-106 66 -106 44Z"
        fill="#f4efe2"
      />
      <path d="M58 -68H72Q108 -66 104 -28L106 44Q106 66 84 66H58Z" fill="#d9d1bd" />
      <path d="M-106 30Q0 44 106 30V44Q106 66 84 66H-84Q-106 66 -106 44Z" fill="#cfc6af" />
      <path d="M-106 30Q0 44 106 30" fill="none" stroke="#a89d82" strokeWidth="3" />
      <path d="M-60 -68Q0 -10 60 -68Z" fill="#b9ae94" />
      <path d="M-74 -68Q0 16 74 -68H54Q0 -12 -54 -68Z" fill="#fffdf5" />
      <path d="M-54 -68Q0 -12 54 -68" fill="none" stroke="#a89d82" strokeWidth="2.5" />
      <g stroke="#a89d82" strokeWidth="2.5" strokeLinecap="round">
        {ribs.map((x) => (
          <path key={x} d={`M${x} 50V60`} />
        ))}
      </g>
      <path
        d="M-86 -6H-58M-86 8H-58M58 -6H86M58 8H86M-34 4H34M-34 18H34"
        stroke="#c0514a"
        strokeWidth="5"
        strokeDasharray="5 4"
      />
    </g>
  );
}

export function LunchTin() {
  return (
    <g>
      <rect x="-94" y="-52" width="188" height="112" rx="20" fill="#9fc3d2" />
      <path d="M48 -52H74Q94 -52 94 -32V40Q94 60 74 60H48Z" fill="#7ba5b8" />
      <path d="M-94 -14V-36Q-94 -58 -72 -58H72Q94 -58 94 -36V-14Z" fill="#c8dfe8" />
      <path d="M-94 -14H94" stroke="#587f92" strokeWidth="4" />
      <path d="M-76 -40H34" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      {[-58, 34].map((x) => (
        <g key={x}>
          <rect x={x} y="-28" width="24" height="38" rx="5" fill="#eef3f6" />
          <path
            d={`M${x + 6} 0H${x + 18}`}
            stroke="#587f92"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
}

export function Flask() {
  return (
    <g>
      <path
        d="M-44 -72Q-44 -92 -30 -98H30Q44 -92 44 -72V104Q44 118 30 118H-30Q-44 118 -44 104Z"
        fill="#3f6b5a"
      />
      <path d="M14 -98H30Q44 -92 44 -72V104Q44 118 30 118H14Z" fill="#2c5042" />
      <path d="M-28 -66V92" stroke="#78a391" strokeWidth="8" strokeLinecap="round" />
      <rect x="-34" y="-146" width="68" height="50" rx="9" fill="#8fa3b3" />
      <path d="M12 -146H25Q34 -146 34 -137V-105Q34 -96 25 -96H12Z" fill="#6b8193" />
      <path d="M-44 82H44" stroke="#dfe6eb" strokeWidth="7" />
    </g>
  );
}

export function PaperMap() {
  return (
    <g transform="rotate(8)">
      <path d="M-84 -82-28 -96 28 -82 84 -96V78L28 92-28 78-84 92Z" fill="#fbfcfd" />
      <path d="M-28 -96 28 -82V92L-28 78Z" fill="#d9e4ec" />
      <path
        d="M-84 20C-50 2 -44 40 -28 30S10 -8 28 6 60 -22 84 -14V78L28 92-28 78-84 92Z"
        fill="#b6d1b4"
      />
      <path d="M-28 30C-12 24 10 -8 28 6V92L-28 78Z" fill="#9abd9a" />
      <path
        d="M-70 -46C-40 -62 -20 -34 6 -44S50 -66 70 -52"
        fill="none"
        stroke="#5f9ac0"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M-62 64C-34 40 -14 64 6 34S34 30 54 -4"
        fill="none"
        stroke="#c0453a"
        strokeWidth="5"
        strokeDasharray="10 8"
        strokeLinecap="round"
      />
      <circle cx="56" cy="-10" r="8" fill="#c0453a" />
    </g>
  );
}

export function Mug() {
  return (
    <g>
      <path d="M52 -26C104 -34 104 38 46 32" fill="none" stroke="#a9bac8" strokeWidth="14" />
      <path d="M-62 -48H62L54 44Q52 58 38 58H-38Q-52 58 -54 44Z" fill="#fbfcfd" />
      <path d="M22 -48H62L54 44Q52 58 38 58H16Z" fill="#d3dde5" />
      <ellipse cx="0" cy="-48" rx="62" ry="14" fill="#31547a" />
      <ellipse cx="0" cy="-46" rx="52" ry="9" fill="#8fa3b4" />
    </g>
  );
}
