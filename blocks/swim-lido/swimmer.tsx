import s from "./swim-lido.module.css";

const skins = ["#e8b48f", "#8a5636", "#c98d62", "#f0c6a6", "#6b3f28"];

/** Somebody doing crawl, seen from above, head up. */
export function Swimmer({ look, cap }: { look: number; cap: string }) {
  const skin = skins[look % skins.length];
  const suit = look % 3 === 1 ? "#d8262c" : look % 3 === 2 ? "#0a3c6e" : "#10254a";
  const bare = look % 2 === 1;
  return (
    <svg viewBox="-40 -62 80 150" aria-hidden="true">
      <path d="M-13 30Q-22 60-26 86M13 30Q22 60 26 86" className={s.wake} />
      <g className={s.legs}>
        <path d="M-10 26Q-12 46-8 68" stroke={skin} />
        <path d="M10 26Q12 46 8 68" stroke={skin} />
      </g>
      <g className={s.foam}>
        <circle cx="-9" cy="71" r="6" />
        <circle cx="8" cy="73" r="7.5" />
        <circle cx="0" cy="67" r="5" />
      </g>
      <path
        d="M-19-9C-19-16 19-16 19-9 18 4 14 14 13.500 30 7 35-7 35-13.500 30-14 14-18 4-19-9Z"
        fill={bare ? skin : suit}
      />
      {bare ? (
        <path d="M-13.800 19Q0 23 13.800 19L13.500 31C7 35-7 35-13.500 31Z" fill={suit} />
      ) : (
        <path d="M-9-14Q0 6 9-14Z" fill={skin} />
      )}
      <g transform="translate(-16-7)">
        <path d="M0 0Q-10-13-3-42" className={s.arm} stroke={skin} />
      </g>
      <g transform="translate(16-7)">
        <path d="M0 0Q10-13 3-42" className={s.arm} data-late="" stroke={skin} />
      </g>
      <ellipse cx="0" cy="-20" rx="10.500" ry="12.500" fill={cap} />
      <path d="M-6-27Q-1-32 4-29" className={s.gleam} />
    </svg>
  );
}
