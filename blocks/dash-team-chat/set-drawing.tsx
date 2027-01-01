import s from "./dash-team-chat.module.css";

/** Front view of the set: 9 metres of harbour wall, 4.2 high, 50 units to a metre. */
export function SetDrawing() {
  return (
    <svg
      aria-label="Drawing of the set: a harbour wall 4.2 metres high with a round window, a shelf at 2.4 metres, a door and a stair of five steps."
      className={s.drawing}
      role="img"
      viewBox="0 0 640 306"
    >
      <rect fill="#f3e9dc" height="306" width="640" />
      <path d="M40 262H640V306H0Z" fill="#cdb9a8" />
      <path d="M70 52H520V262H70Z" fill="#28415f" />
      <path d="M70 52H520V142H70Z" fill="#33527a" />
      <circle cx="190" cy="122" fill="#f3e9dc" r="44" />
      <circle cx="190" cy="122" fill="#f0c9a0" r="36" />
      <path d="M187 86h6v72h-6zM154 119h72v6h-72z" fill="#f3e9dc" />
      <path d="M262 138H410V146H262Z" fill="#ff8166" />
      <path
        d="M280 104h13v34h-13zM295 112h10v26h-10zM307 100h15v38h-15zM356 138v-20l8-10h14l8 10v20z"
        fill="#f3e9dc"
      />
      <path d="M440 158H500V262H440Z" fill="#1a1020" />
      <path d="M440 158H492V262L440 262Z" fill="#a8432f" />
      <circle cx="484" cy="214" fill="#f3e9dc" r="3.5" />
      <path d="M528 262v-18h20v-18h20v-18h20v-18h20v-18h32v90z" fill="#8a5d4e" />
      <path
        d="M528 244h20v4h-20zM548 226h20v4h-20zM568 208h20v4h-20zM588 190h20v4h-20zM608 172h32v4h-32z"
        fill="#e7b48a"
      />
      <path d="M96 262v-30h74v30h-7v-23h-60v23zM118 232v-14h34v14z" fill="#e7b48a" />
      <g fill="none" stroke="#28415f" strokeWidth="1.5">
        <path d="M40 52V262M34 52h12M34 142h12M34 262h12" />
        <path d="M70 30H520M70 24v12M520 24v12" />
      </g>
      <g className={s.size} fill="#28415f">
        <text textAnchor="middle" transform="translate(28 202) rotate(-90)">
          2.4 m
        </text>
        <text textAnchor="middle" transform="translate(28 97) rotate(-90)">
          1.8 m
        </text>
        <text textAnchor="middle" x="295" y="21">
          9 m
        </text>
      </g>
    </svg>
  );
}
