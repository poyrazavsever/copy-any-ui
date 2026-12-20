import { useId } from "react";

/**
 * Stand-in pictures for the slider demos, drawn in SVG so the page needs no photos.
 * Each is a small landscape or poster with its own palette; they fill whatever box they're in.
 */

export type SceneKind = "harbour" | "ridge" | "dunes" | "city" | "meadow" | "tarn";

export const SCENES: { kind: SceneKind; place: string; note: string }[] = [
  { kind: "harbour", place: "Calder Bay", note: "Harbour at dusk" },
  { kind: "ridge", place: "Ostra Ridge", note: "North trail, 7:40 am" },
  { kind: "dunes", place: "Saltmark Dunes", note: "Route 9, noon" },
  { kind: "city", place: "Merrow", note: "Old town by night" },
  { kind: "meadow", place: "Hollin Meadow", note: "Late spring" },
  { kind: "tarn", place: "Greyhowe Tarn", note: "First light" },
];

export function Scene({ kind, className = "" }: { kind: SceneKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  const sky = `${id}-sky`;
  const low = `${id}-low`;
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={`block size-full ${className}`}
      aria-hidden
    >
      {kind === "harbour" && (
        <>
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b2e5a" />
              <stop offset="0.55" stopColor="#c8607a" />
              <stop offset="1" stopColor="#f4a261" />
            </linearGradient>
            <linearGradient id={low} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a4572" />
              <stop offset="1" stopColor="#151b33" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${sky})`} />
          <circle cx="282" cy="196" r="36" fill="#ffd9a0" />
          <rect y="200" width="400" height="100" fill={`url(#${low})`} />
          {[212, 224, 238, 254].map((y, i) => (
            <rect
              key={y}
              x={262 - i * 6}
              y={y}
              width={40 + i * 12}
              height="2.5"
              rx="1.25"
              fill="#ffd9a0"
              opacity={0.7 - i * 0.14}
            />
          ))}
          <path d="M0 186 H118 V200 H0 Z" fill="#1d1830" />
          {[14, 44, 74, 104].map((x) => (
            <rect key={x} x={x} y="200" width="5" height="34" fill="#1d1830" />
          ))}
          <path d="M150 238 L222 238 L212 250 L160 250 Z" fill="#141026" />
          <path d="M186 238 V176" stroke="#141026" strokeWidth="2.5" />
          <path d="M188 180 L188 234 L216 234 Z" fill="#141026" opacity="0.9" />
        </>
      )}
      {kind === "ridge" && (
        <>
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#bcd7ee" />
              <stop offset="1" stopColor="#f3eee4" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${sky})`} />
          <circle cx="96" cy="86" r="22" fill="#fff8ea" />
          <path
            d="M0 170 L60 118 L118 150 L182 92 L250 146 L318 104 L400 150 V300 H0 Z"
            fill="#a8bed2"
          />
          <path
            d="M0 206 L72 160 L140 196 L214 148 L292 196 L356 166 L400 186 V300 H0 Z"
            fill="#6f8ea9"
          />
          <path d="M0 246 L90 206 L170 236 L260 198 L340 232 L400 220 V300 H0 Z" fill="#3c5a74" />
          {[28, 52, 300, 326, 352].map((x, i) => (
            <path key={x} d={`M${x} ${262 - i * 2} l12 -38 l12 38 Z`} fill="#24394c" />
          ))}
        </>
      )}
      {kind === "dunes" && (
        <>
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6d9b0" />
              <stop offset="1" stopColor="#f0b47c" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${sky})`} />
          <circle cx="210" cy="150" r="62" fill="#fff1d6" />
          <path
            d="M0 200 C80 160 150 170 220 196 C290 222 340 180 400 176 V300 H0 Z"
            fill="#e2a468"
          />
          <path
            d="M0 236 C70 210 140 214 210 240 C280 266 330 226 400 230 V300 H0 Z"
            fill="#c9834b"
          />
          <path
            d="M0 270 C90 250 170 256 250 276 C320 292 360 270 400 268 V300 H0 Z"
            fill="#a4602f"
          />
          <path d="M196 300 L206 246 L212 246 L236 300 Z" fill="#5c3a22" opacity="0.55" />
        </>
      )}
      {kind === "city" && (
        <>
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d1330" />
              <stop offset="1" stopColor="#2b3a6e" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${sky})`} />
          {[
            [40, 30],
            [92, 62],
            [150, 22],
            [214, 48],
            [258, 18],
            [340, 40],
            [372, 78],
            [24, 96],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#e8ecff" opacity="0.8" />
          ))}
          <circle cx="318" cy="70" r="20" fill="#f3ead0" />
          <circle cx="326" cy="64" r="20" fill="#16204a" opacity="0.35" />
          {[
            [0, 170, 56],
            [58, 140, 44],
            [104, 188, 60],
            [166, 120, 50],
            [218, 160, 64],
            [284, 132, 46],
            [332, 176, 68],
          ].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={300 - y} fill="#090d22" />
              {Array.from({ length: Math.floor((300 - y - 20) / 18) }, (_, k) => k).map((r) =>
                Array.from({ length: Math.floor((w - 8) / 12) }, (_, k) => k).map((c) =>
                  (r * 7 + c * 3 + x) % 5 < 2 ? (
                    <rect
                      key={`${r}-${c}`}
                      x={x + 6 + c * 12}
                      y={y + 10 + r * 18}
                      width="5"
                      height="7"
                      fill="#f6c76a"
                      opacity="0.85"
                    />
                  ) : null,
                ),
              )}
            </g>
          ))}
        </>
      )}
      {kind === "meadow" && (
        <>
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a9d6f7" />
              <stop offset="1" stopColor="#eef8ff" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${sky})`} />
          <g fill="#fff" opacity="0.95">
            <ellipse cx="90" cy="70" rx="40" ry="14" />
            <ellipse cx="116" cy="62" rx="26" ry="14" />
            <ellipse cx="290" cy="48" rx="34" ry="11" />
          </g>
          <path
            d="M0 190 C90 150 180 160 260 186 C320 204 360 180 400 172 V300 H0 Z"
            fill="#9ccc7e"
          />
          <path
            d="M0 232 C100 200 200 214 290 236 C340 248 370 236 400 230 V300 H0 Z"
            fill="#62a85f"
          />
          <path d="M0 268 C120 250 240 258 400 262 V300 H0 Z" fill="#3e7d4a" />
          <rect x="296" y="168" width="6" height="34" fill="#4b3a2a" />
          <circle cx="299" cy="158" r="22" fill="#3f8a4f" />
          {[60, 120, 180, 230].map((x, i) => (
            <circle key={x} cx={x} cy={248 + (i % 2) * 8} r="3" fill="#fff3b0" />
          ))}
        </>
      )}
      {kind === "tarn" && (
        <>
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6d4c2" />
              <stop offset="1" stopColor="#c4dcd8" />
            </linearGradient>
            <linearGradient id={low} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a9c7c4" />
              <stop offset="1" stopColor="#5d7f80" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#${sky})`} />
          <path
            d="M0 170 L80 96 L130 132 L200 70 L268 128 L320 100 L400 160 V170 Z"
            fill="#7d9b99"
          />
          <path d="M0 170 L70 130 L150 160 L240 120 L330 154 L400 140 V170 Z" fill="#577574" />
          <rect y="170" width="400" height="130" fill={`url(#${low})`} />
          <path
            d="M0 170 L80 244 L130 208 L200 270 L268 212 L320 240 L400 180 V170 Z"
            fill="#7d9b99"
            opacity="0.35"
          />
          <rect x="0" y="169" width="400" height="2" fill="#f6e6da" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

export type CoverShape = "circles" | "stripes" | "arch" | "grid" | "wave" | "sun";

/** A square record sleeve: geometric shapes over a flat colour, title and artist set in type. */
export function Cover({
  title,
  artist,
  bg,
  fg,
  shape,
}: {
  title: string;
  artist: string;
  bg: string;
  fg: string;
  shape: CoverShape;
}) {
  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-xl [container-type:inline-size] shadow-[0_18px_40px_-18px_rgb(0_0_0/0.5)]"
      style={{ background: bg, color: fg }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        {shape === "circles" &&
          [34, 24, 14].map((r, i) => (
            <circle
              key={r}
              cx="62"
              cy="40"
              r={r}
              fill="none"
              stroke={fg}
              strokeWidth="1.4"
              opacity={0.4 + i * 0.25}
            />
          ))}
        {shape === "stripes" &&
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect
              key={i}
              x={i * 11 + 2}
              y="8"
              width="5"
              height={30 + ((i * 17) % 40)}
              fill={fg}
              opacity="0.85"
            />
          ))}
        {shape === "arch" && (
          <>
            <path d="M24 78 V46 a26 26 0 0 1 52 0 V78 Z" fill={fg} opacity="0.9" />
            <path d="M36 78 V50 a14 14 0 0 1 28 0 V78 Z" fill={bg} />
          </>
        )}
        {shape === "grid" &&
          Array.from({ length: 16 }, (_, k) => k).map((i) => (
            <rect
              key={i}
              x={12 + (i % 4) * 19}
              y={8 + Math.floor(i / 4) * 15}
              width="13"
              height="10"
              rx={i % 3 === 0 ? 5 : 1}
              fill={fg}
              opacity={(i * 7) % 5 === 0 ? 1 : 0.35}
            />
          ))}
        {shape === "wave" &&
          [0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M0 ${22 + i * 9} C 20 ${12 + i * 9}, 40 ${32 + i * 9}, 60 ${22 + i * 9} S 90 ${14 + i * 9}, 100 ${22 + i * 9}`}
              fill="none"
              stroke={fg}
              strokeWidth="2"
              opacity={1 - i * 0.15}
            />
          ))}
        {shape === "sun" && (
          <>
            <circle cx="50" cy="44" r="22" fill={fg} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x="0" y={52 + i * 5} width="100" height="2" fill={bg} />
            ))}
          </>
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-0 p-[7%]">
        <p className="font-heading text-[clamp(0.85rem,6cqw,1.35rem)] leading-tight font-bold">
          {title}
        </p>
        <p className="mt-0.5 text-[clamp(0.6rem,3.6cqw,0.8rem)] opacity-75">{artist}</p>
      </div>
    </div>
  );
}
