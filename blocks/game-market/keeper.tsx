import s from "./keeper.module.css";

export type Mood = "calm" | "happy" | "cross" | "think";

/* Burdock, a toad who has kept this stall longer than he admits. His mood is one attribute; CSS does the rest. */

const mouths: Record<Mood, string> = {
  calm: "M66 148Q150 176 234 148",
  happy: "M62 142Q150 204 238 142",
  cross: "M80 162Q150 136 220 162",
  think: "M84 158Q150 156 216 148",
};
const hat =
  "M104 66c-8-34 12-58 44-60 34-2 66 14 78 40 4 9-6 14-12 7-8-9-18-10-24-6 6 6 9 12 10 19z";

function Eye({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x} cy="84" r="31" fill="var(--gk-skin)" />
      <circle cx={x} cy="84" r="21" fill="var(--gk-eye)" />
      <g className={s.pupil}>
        <ellipse cx={x} cy="85" rx="12" ry="7.5" fill="var(--gk-ink)" />
        <circle cx={x - 5} cy="82" r="2.6" fill="var(--gk-shine)" />
      </g>
      <clipPath id={`gk-eye-${x}`}>
        <circle cx={x} cy="84" r="22" />
      </clipPath>
      <g clipPath={`url(#gk-eye-${x})`}>
        <rect className={s.lid} x={x - 24} y="38" width="48" height="46" fill="var(--gk-lid)" />
        <rect className={s.under} x={x - 24} y="106" width="48" height="30" fill="var(--gk-skin)" />
      </g>
    </g>
  );
}

export function Keeper({ mood }: { mood: Mood }) {
  return (
    <svg className={s.keeper} data-mood={mood} viewBox="0 0 300 310" aria-hidden="true">
      <g className={s.body}>
        <path d="M14 320c0-80 46-128 136-128s136 48 136 128z" fill="var(--gk-coat)" />
        <path d="M206 201c54 18 80 60 80 119h-62c8-44 4-86-18-119z" fill="var(--gk-coat-dark)" />
        <path d="M112 200h76l-12 120h-52z" fill="var(--gk-shirt)" />
        <circle cx="150" cy="262" r="5" fill="var(--gk-ink)" />
        <circle cx="150" cy="288" r="5" fill="var(--gk-ink)" />
      </g>
      <g className={s.head}>
        <path
          className={s.throat}
          d="M66 158c4 44 36 66 84 66s80-22 84-66z"
          fill="var(--gk-belly)"
        />
        <Eye x={92} />
        <Eye x={208} />
        <path
          d="M34 142c0-40 48-56 116-56s116 16 116 56c0 34-48 54-116 54S34 176 34 142z"
          fill="var(--gk-skin)"
        />
        <path
          d="M34 146c0 32 48 50 116 50s116-18 116-50c-20 18-62 28-116 28S54 164 34 146z"
          fill="var(--gk-belly)"
        />
        <path
          d="M236 104c20 8 30 20 30 38 0 26-28 44-70 51 34-20 50-54 40-89z"
          fill="var(--gk-ink)"
          opacity="0.14"
        />
        <g fill="var(--gk-lid)">
          <circle cx="54" cy="128" r="5" />
          <circle cx="68" cy="116" r="3.5" />
          <circle cx="246" cy="126" r="5" />
          <circle cx="232" cy="114" r="3.5" />
          <circle cx="150" cy="108" r="3.5" />
        </g>
        <path
          d="M140 126q3-4 6-1M154 125q3-3 6 1"
          fill="none"
          stroke="var(--gk-ink)"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          className={s.mouth}
          d={mouths[mood]}
          fill="none"
          stroke="var(--gk-ink)"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <Eyefront x={92} />
        <Eyefront x={208} />
        <g className={s.hat}>
          <path d={hat} fill="var(--gk-hat)" />
          <path
            d="M160 6c30 0 56 16 66 40 4 9-6 14-12 7-8-9-18-10-24-6 6 6 9 12 10 19h-26c8-20 4-44-14-60z"
            fill="var(--gk-hat-dark)"
          />
          <path d="M98 74q52-22 106 0l-3-15q-50-18-100 0z" fill="var(--gk-band)" />
          <circle cx="219" cy="51" r="9" fill="var(--gk-band)" />
        </g>
      </g>
    </svg>
  );
}

/** The lower lids sit in front of the face, so the eyes look set into it. */
function Eyefront({ x }: { x: number }) {
  return (
    <path
      d={`M${x - 24} 100q24 16 48 0`}
      fill="none"
      stroke="var(--gk-lid)"
      strokeLinecap="round"
      strokeWidth="4"
    />
  );
}

/** His arm lies on the counter, in front of everything. */
export function Hand({ sweep }: { sweep: number }) {
  return (
    <svg
      className={s.hand}
      key={sweep}
      data-sweep={sweep || undefined}
      viewBox="0 0 150 60"
      aria-hidden="true"
    >
      <path
        d="M88 14c14-6 26-4 34 4l20 4c7 2 7 11 0 11h-12l9 4c6 4 1 11-6 8l-17-6-22 2z"
        fill="var(--gk-skin)"
      />
      <path d="M94 41l22-2 17 6c7 3 12-4 6-8 1 3-3 3-6 2l-16-6-23 2z" fill="var(--gk-lid)" />
      <path d="M0 0h52c22 0 40 6 46 14v30c-14 8-40 10-66 8C18 48 5 28 0 0z" fill="var(--gk-coat)" />
      <path
        d="M9 26c18 11 54 14 89 6v12c-14 8-40 10-66 8C23 47 14 38 9 26z"
        fill="var(--gk-coat-dark)"
      />
      <path d="M88 11c6 2 9 4 10 6v26q-5 4-10 5z" fill="var(--gk-shirt)" />
    </svg>
  );
}
