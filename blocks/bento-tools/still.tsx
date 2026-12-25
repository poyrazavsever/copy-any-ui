import type { ReactNode } from "react";
import s from "./bento-tools.module.css";
import type { Tool } from "./shapes";

/*
 * The same six objects as drawings, in the light of the resting lamp. They are on the page from the
 * first byte and stay until the graphics card has really drawn its picture, or for good without one.
 * A hundred steps are one unit of the models in shapes.ts, the middle is the middle of the object.
 */

const Shade = ({ id, stops, down }: { id: string; stops: [number, string][]; down?: boolean }) => (
  <linearGradient id={id} x2={down ? 0 : 1} y2={down ? 1 : 0}>
    {stops.map(([at, color]) => (
      <stop key={at} offset={at} stopColor={color} />
    ))}
  </linearGradient>
);

const list = (points: [number, number][]) =>
  points.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ");

/** One brick, turned and tipped like the model: its top, its side, its front and the hollow. */
function Brick({
  at,
  tone,
  yaw = 0,
}: {
  at: [number, number];
  tone: [string, string, string];
  yaw?: number;
}) {
  const see = (x: number, y: number, z: number): [number, number] => {
    const [lx, lz] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
    const [ox, oy] = [lx + at[0], y + at[1]];
    const depth = ox * Math.sin(-0.48) + lz * Math.cos(0.48);
    return [
      ox * Math.cos(0.48) + lz * Math.sin(0.48),
      -(oy * Math.cos(0.36) - depth * Math.sin(0.36)),
    ];
  };
  const [w, h, d] = [50, 17, 25];
  const flat = (a: number, b: number, y: number) =>
    list([see(-a, y, -b), see(a, y, -b), see(a, y, b), see(-a, y, b)]);
  return (
    <g strokeWidth="4" strokeLinejoin="round">
      <polygon
        points={list([see(-w, h, -d), see(-w, h, d), see(-w, -h, d), see(-w, -h, -d)])}
        fill={tone[1]}
        stroke={tone[1]}
      />
      <polygon
        points={list([see(-w, h, d), see(w, h, d), see(w, -h, d), see(-w, -h, d)])}
        fill={tone[2]}
        stroke={tone[2]}
      />
      <polygon points={flat(w, d, h)} fill={tone[0]} stroke={tone[0]} />
      <polygon points={flat(35, 13, h)} fill="#131211" />
      <polygon
        points={list([see(-31, h - 7, -1), see(32, h - 7, -1), see(35, h, 13), see(-35, h, 13)])}
        fill="#2b2826"
      />
    </g>
  );
}

const ticks = Array.from({ length: 40 }, (_, i) => i);
const ribs = Array.from({ length: 9 }, (_, i) => i);

const drawings: Record<Tool, ReactNode> = {
  bell: (
    <>
      <defs>
        <Shade
          id="still-bell"
          stops={[
            [0, "#6d6256"],
            [0.2, "#ab9982"],
            [0.36, "#c3b096"],
            [0.6, "#83786a"],
            [0.8, "#35332f"],
            [1, "#1c1e20"],
          ]}
        />
        <Shade
          id="still-lip"
          stops={[
            [0, "#574e44"],
            [0.25, "#b5a188"],
            [0.45, "#cdb99e"],
            [0.72, "#6a6056"],
            [1, "#1f2123"],
          ]}
        />
        <Shade
          id="still-hollow"
          stops={[
            [0, "#141414"],
            [0.45, "#23211f"],
            [1, "#5d5347"],
          ]}
        />
        <radialGradient id="still-ball" cx="0.33" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#b3a189" />
          <stop offset="0.5" stopColor="#5a534b" />
          <stop offset="1" stopColor="#1d1e20" />
        </radialGradient>
      </defs>
      <circle cy="-81" r="15" fill="none" stroke="url(#still-lip)" strokeWidth="10" />
      <path
        d="M-12-65C-20-62-26-58-27-50-28-40-39-36-40-24-42 0-44 14-49 30-53 42-60 50-72 58H72C60 50 53 42 49 30 44 14 42 0 40-24 39-36 28-40 27-50 26-58 20-62 12-65Z"
        fill="url(#still-bell)"
      />
      <path d="M-49 29Q0 9 49 29" fill="none" stroke="url(#still-lip)" strokeWidth="4" />
      <ellipse cy="67" rx="86" ry="21" fill="url(#still-lip)" />
      <ellipse cy="69" rx="77" ry="15" fill="url(#still-hollow)" />
      <path d="M0 58V78" stroke="#7d7163" strokeWidth="7" />
      <circle cy="83" r="17.5" fill="url(#still-ball)" />
    </>
  ),
  target: (
    <>
      <defs>
        <Shade
          id="still-side"
          stops={[
            [0, "#47403a"],
            [0.12, "#2a2725"],
            [0.4, "#17181a"],
          ]}
        />
      </defs>
      <ellipse cx="-7" cy="-1" rx="89" ry="100" fill="url(#still-side)" />
      <ellipse cx="4.6" cy="1" rx="84" ry="98" fill="#17191b" />
      {[
        [80, 94, "#33383c"],
        [61, 72, "#1b1d1f"],
        [41, 48, "#33383c"],
        [21, 24, "#17191b"],
      ].map(([rx, ry, fill]) => (
        <ellipse
          key={rx}
          cx="4.6"
          cy="1"
          rx={rx}
          ry={ry}
          fill={fill as string}
          stroke="#0f1011"
          strokeWidth="1.6"
        />
      ))}
      <path
        d="M8 0 24-9M24-9 60-25M60-25 80-34"
        stroke="#3f4245"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path d="M25-9 60-25" stroke="#34373a" strokeLinecap="round" strokeWidth="10" />
      <path d="M25-12 60-28" stroke="#55585a" strokeLinecap="round" strokeWidth="2" />
      <path
        d="M78-57 111-71 128-42 80-24Z"
        fill="#232527"
        stroke="#3b3e40"
        strokeLinejoin="round"
      />
      <path
        d="M80-34 111-71 125-66 133-35Z"
        fill="#303336"
        stroke="#4a4d4f"
        strokeLinejoin="round"
      />
    </>
  ),
  dial: (
    <>
      <defs>
        <Shade
          id="still-base"
          stops={[
            [0, "#191b1d"],
            [0.7, "#1d1e20"],
            [0.93, "#4a4139"],
            [1, "#6b5c4e"],
          ]}
        />
        <Shade
          id="still-grip"
          stops={[
            [0, "#1c1e20"],
            [0.6, "#26272a"],
            [0.85, "#6f6153"],
            [1, "#a08c75"],
          ]}
        />
      </defs>
      <ellipse cx="9" cy="-8" rx="106" ry="109" fill="url(#still-base)" />
      <path d="M4-111l6 11H-2Z" fill="#3c3e41" />
      <ellipse
        cx="-3"
        cy="0"
        rx="90"
        ry="92"
        fill="none"
        stroke="url(#still-grip)"
        strokeWidth="7"
        strokeDasharray="4.2 1.6"
      />
      <ellipse cx="-5" cy="1" rx="88" ry="90" fill="#1b1d20" />
      <g transform="translate(-10 3) scale(.93 .96)" stroke="#70757a">
        {ticks.map((i) => (
          <path
            key={i}
            d={i % 5 ? "M0-82V-70" : "M0-82V-62"}
            strokeWidth={i === 0 ? 6 : i % 5 ? 1.6 : 3.2}
            transform={`rotate(${i * 9})`}
          />
        ))}
      </g>
      <circle
        cx="-13"
        cy="9"
        r="38"
        fill="none"
        stroke="url(#still-grip)"
        strokeWidth="9"
        strokeDasharray="15 6"
      />
      <circle cx="-13" cy="9" r="38" fill="url(#still-grip)" />
      <circle
        cx="-24"
        cy="12"
        r="38"
        fill="none"
        stroke="#24262a"
        strokeWidth="6"
        strokeDasharray="17 9.5"
      />
      <circle cx="-24" cy="12" r="38" fill="#222427" />
      <circle cx="-26" cy="-12" r="3" fill="#73777b" />
    </>
  ),
  plumb: (
    <>
      <defs>
        <Shade
          id="still-round"
          stops={[
            [0, "#2a2d30"],
            [0.3, "#26292c"],
            [0.72, "#1c1e20"],
            [0.92, "#3d3731"],
            [1, "#4b433b"],
          ]}
        />
      </defs>
      <path d="M0-66V-600" stroke="#6d6964" strokeWidth="2.6" />
      <circle cy="-58" r="7.5" fill="none" stroke="#45423e" strokeWidth="4" />
      <rect x="-18" y="-52" width="36" height="22" rx="2" fill="url(#still-round)" />
      {ribs.map((i) => (
        <path
          key={i}
          d={`M${-16 + i * 4}-51V-31`}
          stroke={i > 5 ? "#5a5046" : "#383a3c"}
          strokeWidth="1.5"
        />
      ))}
      <path d="M-34 9H34L5 97H-5Z" fill="url(#still-round)" />
      <rect x="-38" y="-32" width="76" height="43" rx="2" fill="url(#still-round)" />
      <path d="M-37-20.5H37M-37-10.5H37" stroke="#121314" strokeWidth="1.6" />
      <path d="M-37-31H37M-37 1H37" stroke="#46484a" strokeWidth="1" />
      <rect x="-4" y="96" width="8" height="11" rx="1" fill="#6d7073" />
    </>
  ),
  lock: (
    <>
      <defs>
        <Shade
          id="still-face"
          down
          stops={[
            [0, "#33302d"],
            [0.16, "#232527"],
            [1, "#1a1c1e"],
          ]}
        />
        <Shade
          id="still-bow"
          stops={[
            [0, "#5b5148"],
            [0.14, "#33363a"],
            [0.8, "#24272a"],
            [1, "#2f3235"],
          ]}
        />
      </defs>
      <path
        d="M-33-6V-52a32.5 32.5 0 0 1 65 0V-10"
        fill="none"
        stroke="url(#still-bow)"
        strokeWidth="20"
      />
      <path
        d="M-68 2q0-12 12-13L52-15q13 0 13 11V77q0 11-12 12L-45 101q-7 1-12-3l-6-6q-5-5-5-11Z"
        fill="url(#still-face)"
      />
      <path d="M-68 2q0-12 12-13 5 0 5 9V92q0 8 4 9-6 0-10-3l-6-6q-5-5-5-11Z" fill="#3b3835" />
      <path d="M-68 9q8 3 17 1L65 3" fill="none" stroke="#0f1011" strokeWidth="2.4" />
      <path d="M-68 11.500q8 3 17 1L65 5.5" fill="none" stroke="#45413d" strokeWidth="1" />
      <ellipse cx="12" cy="47" rx="24" ry="27" fill="#2b2d30" stroke="#3c3f42" />
      <path d="M13 31a9 9.5 0 0 1 5 17L18.5 71 8 72 8.5 48A9 9.5 0 0 1 13 31Z" fill="#0e0f10" />
    </>
  ),
  bricks: (
    <>
      {(
        [
          [109, -42],
          [0, -42],
          [-109, -42],
          [56, -2],
          [-54, -2],
        ] as [number, number][]
      ).map((at, i) => (
        <Brick
          key={at.join()}
          at={at}
          tone={i > 2 ? ["#3c3d3e", "#303234", "#222427"] : ["#313233", "#2a2c2e", "#1e2023"]}
        />
      ))}
      <Brick at={[-8, 38]} tone={["#515152", "#3e4042", "#2d3033"]} yaw={-0.24} />
    </>
  ),
};

export function Still({ tool }: { tool: Tool }) {
  return (
    <div className={s.still} aria-hidden="true">
      <svg viewBox="-200 -200 400 400" aria-hidden="true">
        {drawings[tool]}
      </svg>
    </div>
  );
}
