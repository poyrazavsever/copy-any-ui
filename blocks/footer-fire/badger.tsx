import type { Ref } from "react";
import s from "./footer-fire.module.css";

/** Drawn with the ground at y 0 and the nose at x 0. Two colours only: ink and fire. */
export function Badger({ ref }: { ref: Ref<SVGGElement> }) {
  return (
    <g ref={ref}>
      <g data-part="head">
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g data-part="ear">
              <circle cx="131" cy="-190" r="36" className={s.fire} />
              <circle cx="119" cy="-176" r="24" className={s.ink} />
            </g>
          </g>
        ))}
        <path d="M-176 90V-20C-176 -150 -122 -240 0 -240S176 -150 176 -20V90Z" className={s.ink} />
        <path
          d="M-92 90V6C-82 -34 -32 -62 -28 -108C-25 -146 -50 -172 -58 -206C-30 -229 30 -229 58 -206C50 -172 25 -146 28 -108C32 -62 82 -34 92 6V90Z"
          className={s.fire}
        />
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              d="M112 90C124 20 100 -50 104 -112C105 -138 112 -160 121 -172C151 -138 167 -84 167 -20V90Z"
              className={s.fire}
            />
          </g>
        ))}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 63} -98)`}>
            <g data-part="eye">
              <ellipse rx="20" ry="22" className={s.fire} />
              <g data-part="pupil">
                <circle r="11.5" className={s.ink} />
                <circle cx="4" cy="-4.5" r="3.6" className={s.fire} />
              </g>
            </g>
            <path data-part="glad" d="M-19 6Q0 -22 19 6" className={s.fireLine} />
          </g>
        ))}
        <path d="M-31 -36Q0 -50 31 -36Q31 -12 0 -3Q-31 -12 -31 -36Z" className={s.ink} />
        <path d="M-17 -34Q-6 -39 4 -37" className={s.glint} />
      </g>
    </g>
  );
}

/** It lies on the ground, so it is drawn after it. */
export function Mouth() {
  return (
    <g data-part="mouth">
      <path d="M0 -6V12M-36 8Q-18 28 0 12Q18 28 36 8" className={s.inkLine} />
    </g>
  );
}

/** Three claws over the edge. */
export function Paw({ x, ...rest }: { x: number; "data-part"?: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g {...rest}>
        <path
          d="M-52 2C-52 -34 -32 -54 0 -54S52 -34 52 2V18A17.3 19 0 0 1 17.4 24A17.4 19 0 0 1 -17.4 24A17.3 19 0 0 1 -52 18Z"
          className={s.paw}
        />
        <path d="M-34.5 16V25M0 21V30M34.5 16V25" className={s.claw} />
      </g>
    </g>
  );
}

export function Stick({ ref }: { ref: Ref<SVGGElement> }) {
  return (
    <g ref={ref}>
      <path d="M-14 62L0 0L30 -206" className={s.stick} />
      <g transform="translate(32 -224) rotate(8)">
        <g data-part="sweet">
          <rect x="-22" y="-26" width="44" height="50" rx="13" className={s.sweet} />
          <path d="M-9 -10Q0 -4 9 -10" className={s.sweetLine} />
        </g>
      </g>
    </g>
  );
}

export function Log({ ref }: { ref: Ref<SVGGElement> }) {
  return (
    <g ref={ref} opacity="0">
      <rect x="-64" y="-21" width="118" height="42" rx="12" className={s.log} />
      <ellipse cx="50" cy="0" rx="13" ry="21" className={s.log} />
      <ellipse cx="50" cy="0" rx="4.5" ry="8.5" className={s.logLine} />
      <path d="M-44 -6H-10M-26 8H18" className={s.logLine} />
    </g>
  );
}
