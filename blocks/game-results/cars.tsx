/*
 * Three tin cars, bent and printed. Drawn facing right, standing on y 0, about 250 units long.
 * What moves is marked with data-part, so that the physics can find it.
 */

export type CarKind = "racer" | "stream" | "buggy";

export interface Paint {
  light: string;
  base: string;
  deep: string;
  dark: string;
  print: string;
}

export const paints: Record<CarKind, Paint> = {
  racer: { light: "#ff8d86", base: "#dc2333", deep: "#9c0f22", dark: "#5c0614", print: "#fff2d6" },
  stream: { light: "#fffdf4", base: "#f8e8c8", deep: "#d3b27c", dark: "#8b6838", print: "#d4202f" },
  buggy: { light: "#86cf9c", base: "#1b7447", deep: "#0c4a2b", dark: "#052717", print: "#fff2d6" },
};

export const wheels: Record<CarKind, { x: number; r: number }[]> = {
  racer: [
    { x: -74, r: 29 },
    { x: 76, r: 26 },
  ],
  stream: [
    { x: -72, r: 23 },
    { x: 74, r: 23 },
  ],
  buggy: [
    { x: -66, r: 28 },
    { x: 72, r: 28 },
  ],
};

const bodies: Record<CarKind, string> = {
  racer:
    "M-122-40C-118-56-92-70-58-74L-40-76C-36-60-4-60 0-77L24-78C68-76 106-68 122-48C126-40 124-30 114-27H-110C-120-27-125-32-122-40Z",
  stream:
    "M-126-32C-122-50-96-74-58-90C-30-102 8-104 36-92C72-76 114-66 124-44C128-32 122-23 110-23H-112C-122-23-128-26-126-32Z",
  buggy:
    "M-108-34C-112-64-102-86-80-90H-62C-56-68-50-60-36-58H-12L-6-60L88-66C100-66 108-58 110-46L112-27H-102C-107-27-108-30-108-34Z",
};

/** Colours that only depend on the paint: enamel over bent tin, and the tin itself. */
export function CarDefs() {
  return (
    <defs>
      {(Object.keys(paints) as CarKind[]).map((k) => {
        const p = paints[k];
        return (
          <linearGradient key={k} id={`gr-${k}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.light} />
            <stop offset="0.1" stopColor={p.base} />
            <stop offset="0.2" stopColor={p.light} />
            <stop offset="0.29" stopColor="#fff" />
            <stop offset="0.35" stopColor={p.light} />
            <stop offset="0.42" stopColor={p.base} />
            <stop offset="0.6" stopColor={p.base} />
            <stop offset="0.7" stopColor={p.deep} />
            <stop offset="0.88" stopColor={p.dark} />
            <stop offset="0.95" stopColor={p.deep} />
            <stop offset="1" stopColor={p.light} />
          </linearGradient>
        );
      })}
      <linearGradient id="gr-tin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.3" stopColor="#c6d2da" />
        <stop offset="0.48" stopColor="#6f7f8b" />
        <stop offset="0.55" stopColor="#eef4f7" />
        <stop offset="0.8" stopColor="#a5b4be" />
        <stop offset="1" stopColor="#5d6b76" />
      </linearGradient>
      <linearGradient id="gr-brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff3b8" />
        <stop offset="0.35" stopColor="#f0b936" />
        <stop offset="0.52" stopColor="#9c6410" />
        <stop offset="0.62" stopColor="#ffe48a" />
        <stop offset="1" stopColor="#b97a18" />
      </linearGradient>
      <radialGradient id="gr-tyre" cx="0.4" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#6d7680" />
        <stop offset="0.5" stopColor="#30363d" />
        <stop offset="1" stopColor="#14181c" />
      </radialGradient>
      <linearGradient id="gr-shine" x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
        <stop offset="0.56" stopColor="#fff" stopOpacity="0.2" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function Wheel({ r, print, base }: { r: number; print: string; base: string }) {
  return (
    <>
      <circle r={r} fill="url(#gr-tyre)" />
      <circle r={r * 0.9} fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.5" />
      <g data-part="wheel">
        <circle r={r * 0.66} fill={print} />
        <circle r={r * 0.66} fill="none" stroke={base} strokeWidth="2.5" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            d={`M${-r * 0.07}${-r * 0.16}L${-r * 0.13}${-r * 0.56}H${r * 0.13}L${r * 0.07}${-r * 0.16}Z`}
            transform={`rotate(${a})`}
            fill={base}
          />
        ))}
      </g>
      <path
        d={`M${-r * 0.6}${-r * 0.2}A${r * 0.64} ${r * 0.64} 0 0 1 ${r * 0.2}${-r * 0.6}`}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.75"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle r={r * 0.17} fill="url(#gr-tin)" stroke="#3d4852" strokeWidth="1" />
    </>
  );
}

const Tabs = ({ at, y }: { at: number[]; y: number }) =>
  at.map((x) => (
    <path
      key={x}
      d={`M${x} ${y}h9v5.500q0 2-2 2h-5q-2 0-2-2Z`}
      fill="url(#gr-tin)"
      stroke="#4d5a65"
      strokeWidth="0.8"
    />
  ));

const Rivets = ({ at }: { at: [number, number][] }) =>
  at.map(([x, y]) => (
    <g key={`${x} ${y}`}>
      <circle cx={x} cy={y} r="2.2" fill="url(#gr-tin)" />
      <circle
        cx={x}
        cy={y}
        r="2.2"
        fill="none"
        stroke="#000"
        strokeOpacity="0.35"
        strokeWidth="0.6"
      />
    </g>
  ));

/** The driver is a flat tin figure: helmet, goggles, scarf. */
function Pilot({ x, y, helmet, scarf }: { x: number; y: number; helmet: string; scarf: string }) {
  return (
    <g transform={`translate(${x} ${y})`} data-part="pilot" data-at={`${x} ${y}`}>
      <path
        d="M-15 24C-17 4-10-4 1-4S17 6 16 24Z"
        fill="#38506b"
        stroke="#1c2b3c"
        strokeWidth="1.5"
      />
      <path
        d="M-10-3C-26-8-34 2-46-3C-40 8-24 10-12 6L14 4L12-5Z"
        fill={scarf}
        stroke="#000"
        strokeOpacity="0.25"
      />
      <circle
        cx="2"
        cy="-18"
        r="16"
        fill={helmet}
        stroke="#000"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path d="M5-24H19V-12H8Q4-12 4-18Z" fill="#cfe9f7" stroke="#26313b" strokeWidth="2.5" />
      <path d="M-14-18H5" stroke="#26313b" strokeWidth="3" />
      <path
        d="M-8-27A13 13 0 0 1 2-31"
        stroke="#fff"
        strokeOpacity="0.85"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

const Key = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) scale(0.84)`}>
    <circle r="7" fill="#000" fillOpacity="0.3" cx="2" cy="3" />
    <g data-part="key">
      <path
        fillRule="evenodd"
        d="M-5-6C-12-20-34-20-36-2C-37 14-14 18-5 6H5C14 18 37 14 36-2C34-20 12-20 5-6ZM-28-2C-27-10-16-10-12-2C-15 6-27 7-28-2ZM28-2C27-10 16-10 12-2C15 6 27 7 28-2Z"
        fill="url(#gr-brass)"
        stroke="#7a4d0b"
        strokeWidth="1.2"
      />
      <circle r="5.5" fill="url(#gr-tin)" stroke="#4d5a65" />
    </g>
  </g>
);

const Roundel = ({
  x,
  y,
  r,
  n,
  ink,
}: {
  x: number;
  y: number;
  r: number;
  n: number;
  ink: string;
}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fffaf0" stroke={ink} strokeWidth="2.5" />
    <text
      y={r * 0.42}
      textAnchor="middle"
      fontSize={r * 1.2}
      fill="#16202c"
      style={{
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        fontStyle: "italic",
        letterSpacing: "-0.04em",
      }}
    >
      {n}
    </text>
  </g>
);

export function Car({ kind, number }: { kind: CarKind; number: number }) {
  const p = paints[kind];
  return (
    <g data-part="car">
      <ellipse data-part="shade" cx="0" cy="0" rx="122" ry="7" fill="#06283f" fillOpacity="0.32" />
      <g data-part="body">
        {kind === "racer" && (
          <>
            <Pilot x={-20} y={-76} helmet="#f8e8c8" scarf="#f5b321" />
            <path
              d="M8-78L20-100L26-99L20-77Z"
              fill="#cfe9f7"
              fillOpacity="0.8"
              stroke="#5d6b76"
              strokeWidth="2"
            />
          </>
        )}
        {kind === "stream" && (
          <path
            d="M-118-40C-116-78-108-104-90-114C-80-100-64-92-44-92Z"
            fill="url(#gr-stream)"
            stroke={p.dark}
            strokeWidth="1.5"
          />
        )}
        {kind === "buggy" && (
          <>
            <g transform="translate(-110 -60)">
              <circle r="21" fill="url(#gr-tyre)" />
              <circle r="11" fill={p.print} stroke={p.base} strokeWidth="2.5" />
            </g>
            <Pilot x={-38} y={-78} helmet="#dc2333" scarf="#fff2d6" />
            <path
              d="M-8-58L2-108L8-107L0-58Z"
              fill="#cfe9f7"
              fillOpacity="0.8"
              stroke="#5d6b76"
              strokeWidth="2"
            />
            <path d="M-14-62L-24-84" stroke="#26313b" strokeWidth="4" strokeLinecap="round" />
            <ellipse
              cx="-25"
              cy="-84"
              rx="4"
              ry="11"
              transform="rotate(-24 -25 -84)"
              fill="none"
              stroke="#26313b"
              strokeWidth="3.5"
            />
          </>
        )}
        <path d={bodies[kind]} fill={`url(#gr-${kind})`} stroke={p.dark} strokeWidth="1.5" />
        <clipPath id={`gr-clip-${kind}`}>
          <path d={bodies[kind]} />
        </clipPath>
        <g clipPath={`url(#gr-clip-${kind})`}>
          {kind === "racer" && (
            <>
              <path d="M-130-47C-60-55 60-57 130-50V-44C60-50-60-48-130-40Z" fill={p.print} />
              <path d="M96-80H130V-20H96C104-40 104-60 96-80Z" fill={p.print} />
              <path d="M106-66V-30M112-64V-30M118-60V-32" stroke={p.deep} strokeWidth="2.5" />
              <path
                d="M62-73L58-61M70-72L66-60M78-71L74-59M86-69L82-58"
                stroke={p.dark}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path d="M-124-70L-88-20H-78L-116-74Z" fill={p.print} />
            </>
          )}
          {kind === "stream" && (
            <>
              <path d="M-130-48C-60-64 60-62 130-40V-30C60-50-60-52-130-36Z" fill={p.print} />
              <path
                d="M-14-94C8-96 26-92 44-80C38-74 24-72 4-72H-20Z"
                fill="#17405f"
                stroke="#26313b"
                strokeWidth="2"
              />
              <path
                d="M-24-93C-44-90-58-84-70-74C-60-71-46-71-30-72Z"
                fill="#17405f"
                stroke="#26313b"
                strokeWidth="2"
              />
              <path d="M12-74C10-86 16-90 22-89C30-87 31-79 29-74Z" fill="#dc2333" />
              <path
                d="M-10-90L2-91L-12-74H-22ZM-44-88L-38-89L-52-73H-60Z"
                fill="#fff"
                fillOpacity="0.6"
              />
              <path
                d="M102-60C110-56 116-50 118-44L108-42C106-50 104-54 98-58Z"
                fill="#fff6c9"
                stroke="#8b6838"
              />
            </>
          )}
          {kind === "buggy" && (
            <>
              <path d="M94-70H120V-20H94Z" fill="url(#gr-tin)" />
              <path d="M100-60V-32M105-60V-32" stroke="#5d6b76" strokeWidth="1.5" />
              <path
                d="M22-60V-34M30-60V-34M38-61V-34M46-61V-34"
                stroke={p.dark}
                strokeWidth="3.5"
              />
              <path d="M-120-42H94V-37H-120Z" fill={p.print} />
            </>
          )}
          <rect
            data-part="shine"
            x="-190"
            y="-120"
            width="150"
            height="110"
            fill="url(#gr-shine)"
          />
        </g>
        {kind === "racer" && (
          <>
            <path
              d="M-6-34H-96C-104-34-106-40-112-40"
              fill="none"
              stroke="#4d5a65"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M-6-35.500H-96C-104-35.5-106-41-112-41"
              fill="none"
              stroke="#e8eff3"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <Rivets
              at={[
                [-104, -52],
                [-46, -68],
                [6, -70],
                [92, -58],
              ]}
            />
            <Tabs at={[-46, -8, 28]} y={-28} />
            <Roundel x={36} y={-54} r={16} n={number} ink={p.dark} />
            <Key x={-36} y={-50} />
          </>
        )}
        {kind === "stream" && (
          <>
            <Rivets
              at={[
                [-104, -34],
                [-34, -30],
                [34, -30],
                [104, -30],
              ]}
            />
            <Tabs at={[-30, -4, 22]} y={-24} />
            <Roundel x={52} y={-54} r={16} n={number} ink={p.print} />
            <Key x={-30} y={-50} />
          </>
        )}
        {kind === "buggy" && (
          <>
            <path
              d="M-108-30C-104-66-34-66-26-32H36C42-66 108-66 114-30L104-28C98-52 52-52 46-26H-36C-44-52-88-52-98-28Z"
              fill="url(#gr-tin)"
              stroke="#4d5a65"
              strokeWidth="1.5"
            />
            <circle cx="108" cy="-62" r="8" fill="#fff6c9" stroke="#4d5a65" strokeWidth="3" />
            <Rivets
              at={[
                [-52, -62],
                [14, -54],
                [84, -58],
              ]}
            />
            <Roundel x={-78} y={-72} r={14} n={number} ink={p.dark} />
            <Key x={-4} y={-46} />
          </>
        )}
      </g>
      {wheels[kind].map((w) => (
        <g key={w.x} transform={`translate(${w.x} ${-w.r})`}>
          <Wheel r={w.r} print={p.print} base={p.base} />
        </g>
      ))}
    </g>
  );
}
