import s from "./tea-house.module.css";

/** The room the water has, up to its surface. */
export const GLASS_BODY =
  "M31 104A169 15 0 0 1 369 104L348.5 436Q346.500 458 324 458H76Q53.500 458 51.500 436Z";

/** The glass itself: walls, thick bottom and light. The water is painted between the two halves. */
export function GlassBack() {
  return (
    <svg className={s.glassBack} viewBox="0 0 400 520" aria-hidden="true">
      <defs>
        <linearGradient id="hp-wall" x1="0" x2="1">
          <stop offset="0" stopColor="#5f8f80" stopOpacity=".5" />
          <stop offset=".05" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".16" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".84" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".95" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#5f8f80" stopOpacity=".5" />
        </linearGradient>
      </defs>
      <path
        d="M12 26A188 17 0 0 1 388 26L360 480Q358 506 330 508Q200 520 70 508Q42 506 40 480Z"
        fill="url(#hp-wall)"
      />
      <path
        d="M12 26A188 17 0 0 1 388 26"
        fill="none"
        stroke="#3f7263"
        strokeOpacity=".45"
        strokeWidth="1.500"
      />
    </svg>
  );
}

export function GlassFront() {
  return (
    <svg className={s.glassFront} viewBox="0 0 400 520" aria-hidden="true">
      <defs>
        <linearGradient id="hp-shine" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hp-foot" x1="0" x2="1">
          <stop offset="0" stopColor="#2f6152" stopOpacity=".55" />
          <stop offset=".12" stopColor="#fff" stopOpacity=".75" />
          <stop offset=".4" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".93" stopColor="#fff" stopOpacity=".15" />
          <stop offset="1" stopColor="#2f6152" stopOpacity=".5" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="104" rx="169" ry="15" fill="#fff" fillOpacity=".2" />
      <path
        d="M31 104A169 15 0 0 0 369 104"
        fill="none"
        stroke="#fff"
        strokeOpacity=".75"
        strokeWidth="1.500"
      />
      <path
        d="M50 446Q54 460 76 460H324Q346 460 350 446L360 480Q358 506 330 508Q200 520 70 508Q42 506 40 480Z"
        fill="url(#hp-foot)"
      />
      <path
        d="M62 470Q200 482 338 470"
        fill="none"
        stroke="#fff"
        strokeOpacity=".7"
        strokeWidth="2"
      />
      <path d="M46 60L66 400Q67 420 74 420L78 418Q70 240 62 60Z" fill="url(#hp-shine)" />
      <path d="M350 70L336 380L342 380L358 70Z" fill="url(#hp-shine)" opacity=".7" />
      <path
        d="M12 26A188 17 0 0 0 388 26L360 480Q358 506 330 508Q200 520 70 508Q42 506 40 480Z"
        fill="none"
        stroke="#3f7263"
        strokeOpacity=".5"
        strokeWidth="1.500"
      />
      <path
        d="M22 28A178 13 0 0 0 378 28"
        fill="none"
        stroke="#fff"
        strokeOpacity=".9"
        strokeWidth="2.500"
      />
    </svg>
  );
}
