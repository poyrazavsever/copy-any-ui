import type { ReactNode } from "react";
import { CIRCUITS } from "./circuits";
import s from "./electrician-home.module.css";

/** Plan units to percent, with the 8 units of outer wall on each side. */
const at = ([x, y]: [number, number]) => ({
  left: `${((x + 8) / 10.76).toFixed(2)}%`,
  top: `${((y + 8) / 5.16).toFixed(2)}%`,
});

/** What stands in each room, seen from above. Drawn twice: once in the dark, once in the light. */
const FURNITURE: Record<string, ReactNode> = {
  kitchen: (
    <>
      <path d="M8 8H312V70H70V271H8Z" />
      <rect x={112} y={20} width={64} height={38} rx={6} />
      <circle cx={226} cy={28} r={8} />
      <circle cx={254} cy={28} r={8} />
      <circle cx={226} cy={51} r={8} />
      <circle cx={254} cy={51} r={8} />
    </>
  ),
  living: (
    <>
      <rect x={100} y={424} width={210} height={68} rx={10} />
      <path d="M122 424V466H288V424M205 424V466" />
      <rect x={8} y={330} width={28} height={104} />
    </>
  ),
  hall: <rect x={422} y={452} width={56} height={34} />,
  bath: (
    <>
      <rect x={328} y={8} width={56} height={150} />
      <rect x={336} y={16} width={40} height={134} rx={18} />
    </>
  ),
  bed1: (
    <>
      <rect x={630} y={34} width={132} height={132} rx={6} />
      <rect x={724} y={44} width={30} height={50} rx={8} />
      <rect x={724} y={106} width={30} height={50} rx={8} />
      <path d="M706 34V166" />
    </>
  ),
  bed2: (
    <>
      <rect x={648} y={392} width={114} height={84} rx={6} />
      <rect x={724} y={406} width={30} height={56} rx={8} />
      <path d="M706 392V476" />
    </>
  ),
  study: (
    <>
      <rect x={830} y={8} width={170} height={62} />
      <rect x={880} y={18} width={70} height={10} />
      <circle cx={915} cy={98} r={22} />
    </>
  ),
  garage: (
    <>
      <rect x={790} y={360} width={246} height={108} rx={30} />
      <path d="M866 374Q850 414 866 454L896 444V384ZM980 380Q990 414 980 448L960 440V388Z" />
      <path d="M896 384L960 388M896 444L960 440" />
    </>
  ),
};

export function House({ dark }: { dark: string[] }) {
  return (
    <div className={s.house}>
      <svg viewBox="-8 -8 1076 516" aria-hidden="true">
        <defs>
          {CIRCUITS.map(({ id, lamp: [cx, cy] }) => (
            <radialGradient
              key={id}
              id={`eh-lit-${id}`}
              gradientUnits="userSpaceOnUse"
              cx={cx}
              cy={cy}
              r={250}
            >
              <stop offset="0" stopColor="#fffbe6" />
              <stop offset="0.35" stopColor="#fff0b8" />
              <stop offset="1" stopColor="#ffdf8c" />
            </radialGradient>
          ))}
          {CIRCUITS.map(({ id, lamp: [cx, cy] }) => (
            <radialGradient
              key={id}
              id={`eh-ember-${id}`}
              gradientUnits="userSpaceOnUse"
              cx={cx}
              cy={cy}
              r={200}
            >
              <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.95" />
              <stop offset="0.4" stopColor="#d9641c" stopOpacity="0.5" />
              <stop offset="1" stopColor="#8a3a12" stopOpacity="0.12" />
            </radialGradient>
          ))}
        </defs>
        {CIRCUITS.map((c) => (
          <g key={c.id} className={s.room} data-dark={dark.includes(c.id) || undefined}>
            <path d={c.shape} fill="#39404b" />
            <g className={s.dim}>{FURNITURE[c.id]}</g>
            <path className={s.ember} d={c.shape} fill={`url(#eh-ember-${c.id})`} />
            <g className={s.lit}>
              <path d={c.shape} fill={`url(#eh-lit-${c.id})`} />
              <g className={s.bright}>{FURNITURE[c.id]}</g>
            </g>
            <circle className={s.bulb} cx={c.lamp[0]} cy={c.lamp[1]} r={10} />
          </g>
        ))}
        {/* Walls between the rooms, with a gap for every door. */}
        <path
          className={s.inner}
          d="M320 0V218M320 266V275M0 275H400M400 271V300M400 350V500M316 210H410M460 210H500M550 210H770M480 0V210M770 0V218M770 266V500M770 275H1060M500 275H520M570 275H770M500 271V500"
        />
        <path className={s.outer} d="M424 500H0V0H1060V500H476" />
        <path
          className={s.window}
          d="M90 0H210M0 340V430M385 0H435M560 0H690M850 0H980M590 500H690M130 500H270M1060 326V474"
        />
      </svg>
      {CIRCUITS.map((c) => (
        <span
          key={c.id}
          aria-hidden="true"
          className={s.tag}
          style={at(c.tag)}
          data-dark={dark.includes(c.id) || undefined}
        >
          {c.label}
        </span>
      ))}
    </div>
  );
}
