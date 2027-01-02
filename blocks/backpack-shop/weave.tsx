import s from "./backpack-shop.module.css";

/** The cloth, close up: over one, under one. */
export function Weave() {
  return (
    <svg className={s.weave} aria-hidden="true">
      <defs>
        <linearGradient id="br-over" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--cloth-shade)" stopOpacity="0.34" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.24" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="var(--cloth-shade)" stopOpacity="0.44" />
        </linearGradient>
        <linearGradient id="br-up" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--cloth-shade)" stopOpacity="0.3" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.6" stopColor="var(--cloth-shade)" stopOpacity="0.04" />
          <stop offset="1" stopColor="var(--cloth-shade)" stopOpacity="0.5" />
        </linearGradient>
        <g id="br-weft">
          <rect x="-7" y="2" width="62" height="44" rx="15" fill="var(--cloth)" />
          <rect x="-7" y="2" width="62" height="44" rx="15" fill="url(#br-over)" />
          <path
            d="M2 15C16 9 32 9 46 15M0 25C16 20 32 20 48 25M2 35C16 32 32 32 46 35"
            fill="none"
            stroke="var(--cloth-shade)"
            strokeOpacity="0.15"
            strokeWidth="1.5"
          />
        </g>
        <g id="br-warp">
          <rect x="2" y="-7" width="44" height="62" rx="15" fill="var(--cloth)" />
          <rect x="2" y="-7" width="44" height="62" rx="15" fill="url(#br-up)" />
          <path
            d="M14 2C9 16 9 32 14 46M25 0C20 16 20 32 25 48M35 2C32 16 32 32 35 46"
            fill="none"
            stroke="var(--cloth-shade)"
            strokeOpacity="0.15"
            strokeWidth="1.5"
          />
        </g>
        <pattern id="br-close" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="var(--cloth-deep)" />
          <use href="#br-weft" />
          <use href="#br-weft" x="48" y="48" />
          <use href="#br-weft" x="96" />
          <use href="#br-weft" x="-48" y="48" />
          <use href="#br-warp" x="48" />
          <use href="#br-warp" y="48" />
          <use href="#br-warp" x="48" y="96" />
          <use href="#br-warp" y="-48" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#br-close)" />
    </svg>
  );
}
