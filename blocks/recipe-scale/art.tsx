import type { Key } from "./recipe";
import { brass, sizes } from "./world";

/** Flat shapes, shaded with cut lines only. Drawn once and reused everywhere. */
const hatch = [
  ["red", "#a5160b", 5, 1.7, 38],
  ["leaf", "#063f24", 4.5, 1.5, -40],
  ["crust", "#8a4312", 5, 1.6, 40],
  ["gold", "#c98a00", 4.5, 1.5, 90],
  ["brass", "#9c5a00", 4, 1.4, 90],
  ["shell", "#d59a6b", 4.5, 1.5, 38],
  ["skin", "#b9a6c4", 4, 1.3, 20],
  ["glass", "#8a9a1c", 4.5, 1.4, 38],
  ["stock", "#a35c06", 5, 1.5, 38],
  ["grey", "#9fb0b8", 4, 1.3, 38],
  ["frame", "#2f8a5c", 6, 1.5, 45],
] as const;
const u = (n: string) => `url(#rs-cut-${n})`;

export function Defs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {hatch.map(([name, color, gap, line, turn]) => (
          <pattern
            key={name}
            id={`rs-cut-${name}`}
            width={gap}
            height={gap}
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${turn})`}
          >
            <path d={`M${gap / 2} 0V${gap}`} stroke={color} strokeWidth={line} />
          </pattern>
        ))}
      </defs>
      <symbol id="rs-tomatoes" viewBox="-36 -36 72 72" overflow="visible">
        <path
          d="M0-27c9-6 22-5 28 4 7 10 5 27-3 38-6 9-15 15-25 15s-19-6-25-15c-8-11-10-28-3-38 6-9 19-10 28-4z"
          fill="#ee3a22"
        />
        <path
          d="M28-23c7 10 5 27-3 38-6 9-15 15-25 15-6 0-12-2-17-6 16 2 30-4 38-17 6-9 9-19 7-30z"
          fill={u("red")}
        />
        <path
          d="M-24-8c-1 7 1 14 4 19"
          fill="none"
          stroke="#fff"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M0-24c-5-3-13-4-19 0 5 3 9 5 13 4-3 4-4 8-3 12 5-2 8-6 9-10 1 4 4 8 9 10 1-4 0-8-3-12 4 1 8-1 13-4-6-4-14-3-19 0z"
          fill="#0f7a43"
        />
        <path
          d="M0-24c0-5 1-8 4-11"
          fill="none"
          stroke="#0f7a43"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="rs-bread" viewBox="-40 -40 80 80" overflow="visible">
        <path
          d="M-36 6c-4-12 3-24 14-29 12-6 32-7 45-1 12 5 17 19 12 31C30 20 18 32 0 32S-31 20-36 6z"
          fill="#c9702a"
        />
        <path
          d="M-36 6C-31 20-18 32 0 32s30-12 35-25c1-3 2-6 2-9C30 12 16 23-1 23S-30 15-37 0c0 2 0 4 1 6z"
          fill={u("crust")}
        />
        <path
          d="M-29 3c-3-9 3-17 11-21 10-5 26-5 36-1 9 4 13 13 9 22C23 13 14 23 0 23S-25 14-29 3z"
          fill="#ffe3b0"
        />
        <g fill="#e9b368">
          <ellipse cx="-13" cy="-4" rx="4.5" ry="3" transform="rotate(-20 -13 -4)" />
          <ellipse cx="4" cy="-11" rx="3" ry="2" />
          <ellipse cx="11" cy="2" rx="5" ry="3.2" transform="rotate(24 11 2)" />
          <ellipse cx="-4" cy="9" rx="3.4" ry="2.4" />
          <circle cx="18" cy="-9" r="1.8" />
          <circle cx="-20" cy="6" r="1.7" />
          <circle cx="6" cy="15" r="1.7" />
        </g>
      </symbol>
      <symbol id="rs-garlic" viewBox="-18 -18 36 36" overflow="visible">
        <path
          d="M2-16c2 6 11 11 11 20C13 11 7 14 0 14S-13 11-12 3C-11-6-1-8 2-16z"
          fill="#fbf1fb"
        />
        <path
          d="M2-16c2 6 11 11 11 20C13 11 7 14 0 14c-3 0-6-1-8-2 10 0 15-5 15-12 0-6-4-10-5-16z"
          fill={u("skin")}
        />
        <path
          d="M2-16c2 6 11 11 11 20C13 11 7 14 0 14S-13 11-12 3C-11-6-1-8 2-16z"
          fill="none"
          stroke="#a78bb8"
          strokeWidth="1.6"
        />
      </symbol>
      <symbol id="rs-eggs" viewBox="-20 -22 40 44" overflow="visible">
        <path d="M0-20c9 0 16 13 16 22S9 19 0 19-16 11-16 2-9-20 0-20z" fill="#f8c9a0" />
        <path
          d="M11-12c3 5 5 10 5 14 0 9-7 17-16 17-4 0-8-1-11-4 14 1 24-10 22-27z"
          fill={u("shell")}
        />
        <path
          d="M-9-3c1-4 2-7 5-9"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="rs-basil" viewBox="-30 -46 60 70" overflow="visible">
        <path
          d="M0 22C-1 8 0-6 1-22"
          fill="none"
          stroke="#0b5c33"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M-1 8C-12 12-26 7-29-6c13-4 26 1 28 14z" fill="#16924f" />
        <path d="M0 4C10 10 25 6 29-7 16-13 2-8 0 4z" fill="#0f7a43" />
        <path d="M0-12c-11 2-21-5-21-17 12-1 22 5 21 17z" fill="#0f7a43" />
        <path d="M1-14c10 1 20-6 19-18C8-32 0-25 1-14z" fill="#16924f" />
        <path d="M1-20c-7-6-8-17-1-25 8 7 8 18 1 25z" fill="#22ab61" />
        <path
          d="M0 4c7-1 18-4 29-11C25 6 10 10 0 4zM0-12c-5-7-12-13-21-17 0 12 10 19 21 17z"
          fill={u("leaf")}
        />
        <path
          d="M-1 8c-8-7-17-11-28-14M1-14c5-8 11-14 19-18M1-20c-1-8-1-16-1-25"
          fill="none"
          stroke="#0b5c33"
          strokeWidth="1.4"
        />
      </symbol>
      <symbol id="rs-salt" viewBox="-24 -22 48 44" overflow="visible">
        <path
          d="M-17-3C-13-14-5-19 1-19S14-13 17-3z"
          fill="#eef4f7"
          stroke="#9fb0b8"
          strokeWidth="1.6"
        />
        <path d="M-22-3h44c0 13-9 22-22 22S-22 10-22-3z" fill="#2b62d9" />
        <path d="M22-3c0 13-9 22-22 22-4 0-8-1-11-2C6 17 14 9 14-3z" fill="#1b46a8" />
      </symbol>
      <symbol id="rs-oil" viewBox="-26 -100 52 126" overflow="visible">
        <path
          d="M-5-86H6v26c0 9 15 15 15 33v42c0 5-3 8-8 8h-26c-5 0-8-3-8-8v-42c0-18 16-24 16-33z"
          fill="#e3ec9c"
        />
        <path d="M-21-20c12-4 28 3 42-1v36c0 5-3 8-8 8h-26c-5 0-8-3-8-8z" fill="#c3cf2e" />
        <path d="M21-21v36c0 5-3 8-8 8h-20C6 20 10 6 9-19c4 0 8-1 12-2z" fill={u("glass")} />
        <path d="M-7-98H8v13H-7z" fill="#0f7a43" />
        <path d="M-14-24v26" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      </symbol>
      <symbol id="rs-stock" viewBox="-60 -74 116 116" overflow="visible">
        <path d="M32-42c26-6 30 44-1 46" fill="none" stroke="#9fd3e6" strokeWidth="8" />
        <path d="M-46-62h80L30 32c0 5-4 8-9 8h-49c-5 0-9-3-9-8z" fill="#d8f0f8" />
        <path d="M-43-28c22-7 48 6 76-1L30 32c0 5-4 8-9 8h-49c-5 0-9-3-9-8z" fill="#f2a227" />
        <path d="M33-29 30 32c0 5-4 8-9 8h-32C10 34 17 10 18-27c5 0 10-1 15-2z" fill={u("stock")} />
        <path d="M-31-48l2 34" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M-52-66c4 0 8 1 10 4h76"
          fill="none"
          stroke="#9fd3e6"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </symbol>
      {[...new Set(brass)].map((g) => {
        const [w, h] = sizes[g];
        const cap = h * 0.2;
        return (
          <symbol key={g} id={`rs-w${g}`} overflow="visible">
            <circle cy={-h + cap * 0.7} r={cap * 0.78} fill="#eca31a" />
            <path d={`M${-w * 0.12} ${-h + cap}h${w * 0.24}v${cap}h${-w * 0.24}z`} fill="#a86400" />
            <rect
              x={-w / 2}
              y={-h + cap * 1.7}
              width={w}
              height={h - cap * 1.7}
              rx={w * 0.09}
              fill="#eca31a"
            />
            <rect
              x={w * 0.16}
              y={-h + cap * 1.7}
              width={w * 0.34}
              height={h - cap * 1.7}
              rx={w * 0.09}
              fill={u("brass")}
            />
            <rect x={-w / 2} y={-w * 0.1} width={w} height={w * 0.1} rx={w * 0.05} fill="#a86400" />
            {g >= 50 && (
              <text
                x={-w * 0.07}
                y={-h + cap * 1.7 + w * 0.27}
                fontSize={w * (g >= 1000 ? 0.36 : 0.34)}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#3c0d0a"
              >
                {g >= 1000 ? `${g / 1000}k` : g}
              </text>
            )}
          </symbol>
        );
      })}
    </svg>
  );
}

const box: Record<Key, [number, number, number, number]> = {
  tomatoes: [-36, -36, 72, 72],
  bread: [-40, -40, 80, 80],
  stock: [-60, -74, 116, 116],
  oil: [-26, -100, 52, 126],
  garlic: [-18, -18, 36, 36],
  basil: [-30, -46, 60, 70],
  eggs: [-20, -22, 40, 44],
  salt: [-24, -22, 48, 44],
};

/** One ingredient at its own size, centred on its point of weight. */
export function Piece({ name }: { name: Key }) {
  const [x, y, width, height] = box[name];
  return <use href={`#rs-${name}`} x={x} y={y} width={width} height={height} />;
}

export function Icon({ name, className }: { name: Key; className?: string }) {
  return (
    <svg className={className} viewBox={box[name].join(" ")} aria-hidden="true">
      <Piece name={name} />
    </svg>
  );
}
