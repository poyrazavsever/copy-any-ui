import type { ReactNode } from "react";
import s from "./product-glasses.module.css";

/** Six small drawings that share one set of materials: matt black, felt, cloth, steel. */
export function Materials() {
  return (
    <svg className={s.unseen} aria-hidden="true">
      <defs>
        <linearGradient id="halm-matt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b5c61" />
          <stop offset="0.22" stopColor="#35363a" />
          <stop offset="1" stopColor="#151517" />
        </linearGradient>
        <linearGradient id="halm-round" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a1a1c" />
          <stop offset="0.2" stopColor="#6b6c72" />
          <stop offset="0.36" stopColor="#2f3034" />
          <stop offset="0.8" stopColor="#17171a" />
          <stop offset="1" stopColor="#3b3c41" />
        </linearGradient>
        <linearGradient id="halm-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f5f7" />
          <stop offset="0.45" stopColor="#a5a8ae" />
          <stop offset="0.6" stopColor="#70737a" />
          <stop offset="1" stopColor="#cfd1d5" />
        </linearGradient>
        <linearGradient id="halm-cloth" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8d9298" />
          <stop offset="1" stopColor="#5d6269" />
        </linearGradient>
        <filter id="halm-soft" x="-30%" y="-200%" width="160%" height="500%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="halm-felt" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.42 0 0 0 -0.13" />
          <feComposite in2="SourceGraphic" operator="in" result="n" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="n" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

const cordWay =
  "M66 48C40 70 34 122 74 140s104 14 116-20-22-62-62-60-70 28-58 54 52 34 82 18 30-46 4-52-46 8-46 24";

const drawings: Record<string, { ground: [number, number, number]; art: ReactNode }> = {
  case: {
    ground: [120, 156, 88],
    art: (
      <>
        <path
          d="M28 108c0-34 18-52 50-52h84c32 0 50 18 50 52 0 30-16 44-46 44H74c-30 0-46-14-46-44Z"
          fill="url(#halm-matt)"
          filter="url(#halm-felt)"
        />
        <path d="M29 105q91 15 182 0" fill="none" stroke="#0a0a0b" strokeWidth="2.4" />
        <path d="M29 107.500q91 15 182 0" fill="none" stroke="#77787e" strokeWidth="0.9" />
        <path
          d="M39 96c3-20 17-31 41-31h80c24 0 38 11 41 31"
          fill="none"
          stroke="#8b8c92"
          strokeWidth="1.1"
          strokeDasharray="4 3"
        />
        <rect x="107" y="103" width="26" height="17" rx="4" fill="url(#halm-steel)" />
        <circle cx="120" cy="111.500" r="2.600" fill="#4a4c51" />
      </>
    ),
  },
  cord: {
    ground: [122, 158, 80],
    art: (
      <>
        <g fill="none" strokeLinecap="round">
          <path d={cordWay} stroke="#1a1a1c" strokeWidth="7" />
          <path d={cordWay} stroke="#6c6d73" strokeWidth="4" strokeDasharray="2.500 5" />
          <path d={cordWay} stroke="#a9aab0" strokeWidth="1.400" strokeDasharray="1.500 6" />
        </g>
        <g fill="none" stroke="#1a1a1c" strokeWidth="4">
          <path d="M66 48c8-8 10-20 4-26s-15 0-14 10 5 14 10 16Z" />
          <path d="M110 102c10-3 20 1 22 8s-7 11-14 6-9-9-8-14Z" />
        </g>
        <rect
          x="59"
          y="43"
          width="13"
          height="11"
          rx="2.500"
          fill="url(#halm-steel)"
          transform="rotate(-42 65 48)"
        />
        <rect
          x="103"
          y="97"
          width="11"
          height="10"
          rx="2.500"
          fill="url(#halm-steel)"
          transform="rotate(60 108 102)"
        />
      </>
    ),
  },
  cloth: {
    ground: [120, 158, 78],
    art: (
      <>
        <path d="M46 62 168 44l28 88-122 26Z" fill="#4b5057" />
        <path d="M48 56 170 38l26 86-122 26Z" fill="url(#halm-cloth)" filter="url(#halm-felt)" />
        <path d="m48 56 61 72 87-4-26-86Z" fill="#fff" opacity="0.1" />
        <path d="m48 56 61 70 87-2" fill="none" stroke="#3f444a" strokeWidth="1.400" />
        <path d="m109 126-35 24" fill="none" stroke="#3f444a" strokeWidth="1.400" />
        <path
          d="M54 60 167 43.500l24 77"
          fill="none"
          stroke="#c9ccd1"
          strokeWidth="1"
          strokeDasharray="3 2.500"
          opacity="0.7"
        />
        <path d="m172 103 15-3 5 17-15 3Z" fill="#f3f3f1" />
      </>
    ),
  },
  spray: {
    ground: [122, 166, 46],
    art: (
      <>
        <rect x="107" y="18" width="26" height="30" rx="4" fill="url(#halm-round)" />
        <rect x="104" y="46" width="32" height="9" rx="2" fill="url(#halm-steel)" />
        <path
          d="M104 55h32c12 3 18 10 18 22v78c0 7-4 11-11 11H97c-7 0-11-4-11-11V77c0-12 6-19 18-22Z"
          fill="url(#halm-round)"
        />
        <rect x="86" y="88" width="68" height="52" fill="#efeeea" />
        <path d="M86 88h9v52h-9ZM146 88h8v52h-8Z" fill="#1b1b1e" opacity="0.13" />
        <text x="120" y="112" textAnchor="middle" fontSize="16" fill="#1d1d20" className={s.mark}>
          Halm
        </text>
        <path d="M104 122h32M110 128h20" stroke="#8a8a8e" strokeWidth="1.300" />
        <path
          d="M95 74v84"
          stroke="#fff"
          strokeWidth="2.400"
          opacity="0.22"
          strokeLinecap="round"
        />
      </>
    ),
  },
  driver: {
    ground: [120, 146, 82],
    art: (
      <>
        <g transform="rotate(-24 120 96)">
          <rect x="24" y="93" width="84" height="6" rx="1.500" fill="url(#halm-steel)" />
          <path d="M24 93h-9l-5 2v2l5 2h9Z" fill="#8e9197" />
          <rect x="102" y="87" width="12" height="18" rx="2.500" fill="url(#halm-steel)" />
          <rect x="112" y="83" width="92" height="26" rx="6" fill="url(#halm-matt)" />
          <path
            d="M124 83v26M130 83v26M136 83v26M142 83v26M148 83v26M154 83v26M160 83v26M166 83v26"
            stroke="#0c0c0d"
            strokeWidth="2"
          />
          <path d="M116 87.500h84" stroke="#a7a8ae" strokeWidth="1.200" opacity="0.5" />
          <circle cx="212" cy="96" r="11" fill="url(#halm-steel)" />
        </g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${126 + i * 20} ${150 - i * 3})`}>
            <path d="M-1.800 0h3.600v11L0 14l-1.800-3Z" fill="#7d8087" />
            <ellipse rx="5.500" ry="3.600" fill="url(#halm-steel)" />
            <path d="M-3.500 1 3.500-1" stroke="#4d5056" strokeWidth="1.200" />
          </g>
        ))}
      </>
    ),
  },
  pouch: {
    ground: [120, 162, 70],
    art: (
      <>
        <path
          d="M52 58q0-12 12-12h112q12 0 12 12l6 88q1 16-16 16H62q-17 0-16-16Z"
          fill="url(#halm-matt)"
          filter="url(#halm-felt)"
        />
        <path
          d="M51 62q-1-16 13-16h112q14 0 13 16c-2 30-34 46-69 46S53 92 51 62Z"
          fill="#434449"
          filter="url(#halm-felt)"
        />
        <path
          d="M51 64c3 29 35 45 69 45s66-16 69-45"
          fill="none"
          stroke="#0f0f10"
          strokeWidth="2"
          opacity="0.65"
        />
        <path
          d="M58 66c5 22 32 35 62 35s57-13 62-35"
          fill="none"
          stroke="#b6b7bc"
          strokeWidth="1"
          strokeDasharray="4 3"
          opacity="0.75"
        />
        <circle cx="120" cy="90" r="6" fill="url(#halm-steel)" />
        <circle cx="120" cy="90" r="3" fill="none" stroke="#63666c" />
      </>
    ),
  },
};

export function Thing({ id }: { id: string }) {
  const { ground, art } = drawings[id];
  return (
    <svg className={s.thing} viewBox="0 0 240 190" aria-hidden="true">
      <ellipse
        cx={ground[0] + 6}
        cy={ground[1] + 6}
        rx={ground[2]}
        ry="7"
        fill="#1a1a1c"
        opacity="0.34"
        filter="url(#halm-soft)"
      />
      <g>{art}</g>
    </svg>
  );
}
