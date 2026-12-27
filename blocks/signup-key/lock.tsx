import { memo, type RefObject } from "react";
import {
  bladePath,
  chipCount,
  cutAt,
  driver,
  face,
  keyHome,
  pinAt,
  pins,
  restingPin,
  shear,
  wheel,
} from "./locksmith";
import s from "./signup-key.module.css";

const blank = pins.map(() => 0);
const coil = Array.from({ length: 8 }, (_, i) => `L${i % 2 ? -8 : 8} ${6 + i * 12.5}`).join("");
const teeth = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const at = (r: number, by: number) =>
    `${(Math.cos(a + by) * r).toFixed(1)} ${(Math.sin(a + by) * r).toFixed(1)}`;
  return `${i ? "L" : "M"}${at(wheel - 5, 0)}L${at(wheel, 0.26)}`;
}).join("");
const chipNames = Array.from({ length: chipCount }, (_, i) => `chip-${i}`);

/** The key, the cutter above it and the lock cut open from the side. */
export const Lock = memo(function Lock({ svg }: { svg: RefObject<SVGSVGElement | null> }) {
  return (
    <svg ref={svg} className={s.lock} viewBox="0 0 900 900" aria-hidden="true">
      <defs>
        <linearGradient id="key-brass" x2="0" y2="1">
          <stop offset="0" stopColor="var(--brass-light)" />
          <stop offset="1" stopColor="var(--brass)" />
        </linearGradient>
        <linearGradient id="key-pin">
          <stop offset="0" stopColor="var(--brass)" />
          <stop offset=".35" stopColor="var(--brass-light)" />
          <stop offset="1" stopColor="var(--brass-dark)" />
        </linearGradient>
        <linearGradient id="key-steel">
          <stop offset="0" stopColor="#b9c4de" />
          <stop offset=".35" stopColor="#f4f7ff" />
          <stop offset="1" stopColor="#8d9abb" />
        </linearGradient>
        <linearGradient id="key-plug" x2="0" y2="1">
          <stop offset="0" stopColor="var(--plug)" />
          <stop offset=".4" stopColor="var(--plug-light)" />
          <stop offset="1" stopColor="var(--plug)" />
        </linearGradient>
      </defs>

      {/* What the lock is for: the drawer behind it. */}
      <path className={s.drawer} d={`M${face} -900H2400V1800H${face}Z`} />
      <g className={s.papers}>
        <g transform="translate(700 372) rotate(7)">
          <path className={s.sheet} d="M-116-128H116V128H-116Z" />
          <path
            className={s.ink}
            d="M-82-92H20M-82-66H78M-82-46H78M-82-26H52M-82 6H78M-82 26H64M-82 46H78M-82 66H10"
          />
        </g>
        <g transform="translate(646 432) rotate(-9)">
          <path className={s.sheet} d="M-112-78H112V78H-112Z" />
          <path className={s.envelope} d="M-112-78L0 14L112-78M-112 78L-34-14M112 78L34-14" />
          <circle className={s.seal} cy="14" r="17" />
        </g>
        <g transform="translate(728 500) rotate(-2)">
          <path className={s.sheet} d="M-104-62H104V62H-104Z" />
          <path className={s.frame} d="M-90-48H90V48H-90Z" />
          <path className={s.hill} d="M-90 48V14L-44-16L-8 12L34-26L90 20V48Z" />
          <circle className={s.sun} cx="52" cy="-24" r="10" />
        </g>
      </g>

      <g data-part="door">
        <path className={s.body} d={`M${face} -900H2400V1800H${face}Z`} />
        <path className={s.rim} d={`M${face + 1} -900V1800`} />
        {pins.map((i) => (
          <path
            key={i}
            className={s.shaft}
            d={`M${pinAt(i) - 13} ${shear}V236a13 13 0 0 1 26 0V${shear}Z`}
          />
        ))}
        <path fill="url(#key-plug)" d={`M${face - 10} ${shear}H858V520H${face - 10}Z`} />
        <g data-part="inside">
          <path className={s.keyway} d={`M${face - 10} 402H842V498H${face - 10}Z`} />
          {pins.map((i) => (
            <path key={i} className={s.shaft} d={`M${pinAt(i) - 13} ${shear}h26V410h-26Z`} />
          ))}
        </g>
        {pins.map((i) => {
          const { top } = restingPin(i);
          return (
            <g key={i}>
              <g
                data-part="spring"
                transform={`translate(${pinAt(i)} 236) scale(1 ${(top - driver - 236) / 100})`}
              >
                <path className={s.spring} d={`M0 0${coil}L0 100`} />
              </g>
              <rect
                data-part="driver"
                transform={`translate(${pinAt(i)} ${top - driver})`}
                x="-10"
                width="20"
                height={driver}
                rx="2"
                fill="url(#key-steel)"
              />
            </g>
          );
        })}
      </g>

      <g data-part="key" transform={`translate(${keyHome} 0)`}>
        <path
          className={s.brass}
          d="M6 410V494H-8Q-24 520-56 520Q-112 520-112 450T-56 380Q-24 380-8 410ZM-74 428a22 22 0 1 0 0 44a22 22 0 1 0 0-44Z"
        />
        <path className={s.brass} data-part="blade" d={bladePath(blank)} />
        <path className={s.groove} d="M14 474H334" />
        <path className={s.shine} d="M-56 387Q-105 387-105 450" />
      </g>

      <g data-part="door">
        <g data-part="inside">
          {pins.map((i) => {
            const { long, top } = restingPin(i);
            return (
              <g
                key={i}
                className={s.pin}
                data-part="pin"
                transform={`translate(${pinAt(i)} ${top})`}
              >
                <path
                  d={`M-10 0H10V${long - 9}L3 ${long}H-3L-10 ${long - 9}Z`}
                  fill="url(#key-pin)"
                />
              </g>
            );
          })}
        </g>
        <path className={s.shear} d={`M${face} ${shear}H858`} />
      </g>

      <path className={s.rail} data-part="rail" d="M120 300H456" />
      <g data-part="cutter" transform={`translate(${keyHome + cutAt(0)} 0)`}>
        <g data-part="head">
          <path className={s.arm} d="M0 226V363" />
          <g transform="translate(0 363)">
            <path className={s.wheel} data-part="teeth" d={`${teeth}Z`} />
            <circle className={s.hub} r="5" />
          </g>
        </g>
        <rect className={s.steel} x="-20" y="288" width="40" height="24" rx="4" />
      </g>
      {chipNames.map((name) => (
        <path key={name} className={s.chip} data-part="chip" opacity="0" d="M-4 2L0-4L5 1Z" />
      ))}
    </svg>
  );
});
