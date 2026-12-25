import type { ReactNode } from "react";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Lit windows of a bus at night: 1 is on, 2 is somebody going home. */
const windows = ["100110", "011201", "110011", "201100", "010110", "111021"];

function Baths() {
  return (
    <>
      <path fill="#f9b52b" d="M0 0h300v400H0z" />
      <circle cx="150" cy="196" r="98" fill="#fff1d6" />
      <path fill="#173a5e" d="M0 214h300v186H0z" />
      {range(9).map((i) => (
        <path
          key={i}
          d={`M${40 - i * 8} ${226 + i * 15}q18-${8 + i * 0.4} 36 0t36 0 36 0 36 0 36 0 36 0 36 0 36 0 36 0`}
          fill="none"
          stroke={i % 3 === 1 ? "#f9b52b" : "#ffd9b0"}
          strokeWidth={2 + i * 0.55}
          strokeLinecap="round"
          opacity={i < 6 ? 1 : 0.72}
        />
      ))}
      <path
        fill="#173a5e"
        d="M150 112c10 0 15 8 15 17 0 11-5 17-6 30l-2 55h-14l-2-55c-1-13-6-19-6-30 0-9 5-17 15-17Z"
      />
      <circle cx="150" cy="98" r="12" fill="#173a5e" />
      <text x="20" y="46" fontSize="33" fontWeight="600" fill="#173a5e" letterSpacing="-1.2">
        Salt Baths
      </text>
      <text x="20" y="384" fontSize="13" fontWeight="500" fill="#ffd9b0">
        Open from May
      </text>
      <text x="280" y="384" fontSize="13" fontWeight="500" fill="#ffd9b0" textAnchor="end">
        Pier 4
      </text>
    </>
  );
}

function Bus() {
  return (
    <>
      <path fill="#1c2050" d="M0 0h300v400H0z" />
      {windows.flatMap((row, y) =>
        [...row].map((v, x) => (
          <g key={`${row}-${String(x)}`} transform={`translate(${20 + x * 44.2} ${20 + y * 47})`}>
            <rect
              width="39"
              height="41"
              rx="6"
              fill={v === "0" ? "#2c3276" : y % 2 ? "#ffc53d" : "#ffe08a"}
            />
            {v === "2" && (
              <path
                d="M8 41c0-9 5-13 11.500-13S31 32 31 41ZM19.500 26a7.500 7.500 0 1 1 0-15 7.500 7.500 0 0 1 0 15Z"
                fill="#1c2050"
              />
            )}
          </g>
        )),
      )}
      <text x="18" y="352" fontSize="50" fontWeight="600" fill="#ffc53d" letterSpacing="-2.4">
        Night line
      </text>
      <text x="20" y="382" fontSize="13" fontWeight="500" fill="#c9ccf5">
        Every 20 minutes until five
      </text>
    </>
  );
}

function Quartet() {
  return (
    <>
      <path fill="#f1e9da" d="M0 0h300v400H0z" />
      {range(9).map((i) => (
        <g key={i} fill="none" strokeWidth="7.400">
          <path
            d={`M${20 + i * 14.5} 284v-${10}a${130 - i * 14.5} ${130 - i * 14.5} 0 0 1 ${130 - i * 14.5}-${130 - i * 14.5}`}
            stroke="#c22f2b"
            transform="translate(0 -124)"
          />
          <path
            d={`M${150} ${20 + i * 14.5}a${130 - i * 14.5} ${130 - i * 14.5} 0 0 1 ${130 - i * 14.5} ${130 - i * 14.5}`}
            stroke="#25211f"
            transform="translate(0 130)"
          />
        </g>
      ))}
      <circle cx="215" cy="86" r="65" fill="#25211f" />
      <circle cx="215" cy="86" r="15" fill="#f1e9da" />
      <path d="M20 284a65 65 0 0 1 130 0Z" fill="#c22f2b" />
      <text x="18" y="350" fontSize="41" fontWeight="600" fill="#25211f" letterSpacing="-1.8">
        Four strings
      </text>
      <text x="20" y="382" fontSize="13" fontWeight="500" fill="#25211f">
        A season of quartets
      </text>
    </>
  );
}

const lemon =
  "M57 262c-4-54 34-104 92-110 36-4 62 12 80 34 6 8 20 8 25 16 4 8-5 18-5 28-2 56-42 98-94 102-36 2-62-14-78-38-6-9-17-10-20-18-2-6 0-10 0-14Z";

function Kiosk() {
  return (
    <>
      <path fill="#bfe2f0" d="M0 0h300v400H0z" />
      <text x="13" y="92" fontSize="103" fontWeight="700" fill="#c41f3a" letterSpacing="-6.5">
        Kiosk
      </text>
      <clipPath id="kiosk-lemon">
        <path d={lemon} />
      </clipPath>
      <path d={lemon} fill="#ffd21f" />
      <g clipPath="url(#kiosk-lemon)" fill="#f08a12">
        {/* The shaded side, in printer's dots that grow towards the edge. */}
        {range(17).flatMap((y) =>
          range(20).map((x) => {
            const [px, py] = [50 + x * 11 + (y % 2) * 5.5, 150 + y * 11];
            const deep = Math.hypot(px - 128, py - 206) / 118;
            const r = (deep - 0.5) * 9.5;
            return r > 0.7 ? (
              <circle
                key={`${String(x)}-${String(y)}`}
                cx={px}
                cy={py}
                r={Math.min(6, r).toFixed(1)}
              />
            ) : null;
          }),
        )}
      </g>
      <path
        d="M92 226c4-24 20-41 42-46"
        fill="none"
        stroke="#fff6c9"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M251 205q9-7 13-19"
        fill="none"
        stroke="#14573f"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M262 190c-34 4-58-10-66-42 32-6 58 10 66 42Z" fill="#1f7a55" />
      <path d="M259 187c-16-20-34-31-55-36" fill="none" stroke="#14573f" strokeWidth="2.4" />
      <text x="20" y="382" fontSize="13" fontWeight="500" fill="#a01813">
        No. 12, the sour issue
      </text>
    </>
  );
}

function Stairs() {
  const step = (x: number, y: number) => (
    <g key={x} transform={`translate(${x} ${y})`}>
      <path d="M0 0 52-26 104 0 52 26Z" fill="#c8f08f" />
      <path d="M0 0 52 26v260L0 260Z" fill="#1d6b4f" />
      <path d="M52 26 104 0v260L52 286Z" fill="#0f4634" />
    </g>
  );
  return (
    <>
      <path fill="#ecd9f5" d="M0 0h300v400H0z" />
      <circle cx="82" cy="150" r="46" fill="#ff7a4d" />
      {range(4).map((i) => step(196 - i * 52, 126 + i * 52))}
      {range(3).map((i) => step(248 - i * 52, 204 + i * 52))}
      <path fill="#0f4634" d="M0 338h300v62H0z" />
      <text x="18" y="54" fontSize="38" fontWeight="600" fill="#0f4634" letterSpacing="-1.7">
        Upstairs
      </text>
      <text x="20" y="378" fontSize="13" fontWeight="500" fill="#c8f08f">
        A house for forty neighbours
      </text>
    </>
  );
}

export type Work = { id: string; name: string; note: string; art: () => ReactNode };
export const works: Work[] = [
  { id: "bus", name: "Night line", note: "Campaign for a city bus, 2023", art: Bus },
  { id: "quartet", name: "Four strings", note: "Season posters, 2025", art: Quartet },
  { id: "baths", name: "Salt Baths", note: "Name, signs and posters, 2024", art: Baths },
  { id: "kiosk", name: "Kiosk", note: "Twelve issues of a food magazine, 2026", art: Kiosk },
  { id: "stairs", name: "Upstairs", note: "Identity for a housing co-op, 2022", art: Stairs },
];
