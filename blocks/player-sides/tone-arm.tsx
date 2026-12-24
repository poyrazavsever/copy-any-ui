import s from "./player-sides.module.css";

const tube = "M-2 0H26C58 0 66-10 92-9.5C112-9 120-3 131-1";

function Arm() {
  return (
    <>
      <rect x="-31" y="-7" width="17" height="14" rx="2.4" />
      <path d="M-16 0H0" fill="none" strokeWidth="3.4" />
      <path d={tube} fill="none" strokeWidth="4.2" />
      <g transform="translate(147 0) rotate(20)">
        <path d="M-20 -3.6 -15 -6.4H4.5L6.5 -4.6V4.6L4.5 6.4H-15L-20 3.6Z" />
      </g>
    </>
  );
}

/** Drawn in hundredths of the record's radius, with the pivot at nought. */
export function ToneArm() {
  return (
    <svg className={s.arm} viewBox="-60 -60 260 260" aria-hidden="true">
      <defs>
        <radialGradient id="ps-base" cx=".36" cy=".28" r=".9">
          <stop offset="0" stopColor="#fbfbfa" />
          <stop offset=".5" stopColor="#c6c7c8" />
          <stop offset="1" stopColor="#7e8083" />
        </radialGradient>
        <linearGradient id="ps-weight" x2="0" y2="1">
          <stop offset="0" stopColor="#5b5d60" />
          <stop offset=".3" stopColor="#d8d9da" />
          <stop offset=".55" stopColor="#6b6d70" />
          <stop offset="1" stopColor="#26272a" />
        </linearGradient>
      </defs>
      <circle cx="0" cy="1" r="17.5" className={s.armShade} stroke="none" />
      <circle r="17" fill="url(#ps-base)" />
      <circle r="12.4" fill="#2a2b2e" />
      <circle r="11.6" fill="#3a3c40" />
      <g className={s.armShade}>
        <g className={s.swing}>
          <Arm />
        </g>
      </g>
      <g className={s.swing}>
        <rect x="-31" y="-7" width="17" height="14" rx="2.4" fill="url(#ps-weight)" />
        <path d="M-26.5 -7V7M-23.5 -7V7" stroke="#1d1e20" strokeWidth=".7" />
        <g fill="none" strokeLinecap="round">
          <path d="M-15 0H0" stroke="#8f9194" strokeWidth="3.4" />
          <path d={tube} stroke="#55575a" strokeWidth="4.4" />
          <path d={tube} stroke="#c4c6c8" strokeWidth="3.3" />
          <path d={tube} stroke="#fff" strokeWidth="1.1" transform="translate(0 -.7)" />
        </g>
        <circle r="7.4" fill="url(#ps-base)" />
        <circle r="2.2" fill="#54565a" />
        <g transform="translate(147 0) rotate(20)">
          <path d="M-22 -1.500H-16V1.500H-22Z" fill="#b9bbbd" />
          <path
            d="M-20 -3.6 -15 -6.400H4.500L6.5 -4.600V4.600L4.5 6.400H-15L-20 3.600Z"
            fill="#1c1d1f"
          />
          <path d="M-15 -5.800H4.2" stroke="#6d7074" strokeWidth=".7" />
          <circle cx="-11" cy="-2.4" r="1.3" fill="#8d9094" />
          <circle cx="-11" cy="2.4" r="1.3" fill="#8d9094" />
          <path d="M-4 -3.400H5V3.400H-4Z" fill="var(--sec-accent)" />
          <path d="M-4 6.400C-4 11-1 12 3 12.6" stroke="#c4c6c8" strokeWidth="1.1" fill="none" />
        </g>
      </g>
    </svg>
  );
}
