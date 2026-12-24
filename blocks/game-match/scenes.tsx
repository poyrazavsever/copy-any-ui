import type { ReactNode } from "react";
import s from "./scenes.module.css";

/*
 * Eight scenes on a 168 x 200 card. Each one rests in the pose its attributes describe, moves only through CSS,
 * and ends where it began, so a card can be turned over at any moment.
 */

export type SceneId = "toast" | "date" | "jump" | "clock" | "bath" | "egg" | "moth" | "snail";

const blue = "var(--pm-blue)";
const deep = "var(--pm-deep)";
const ink = "var(--sec-fg)";
const sky = "var(--pm-sky)";
const butter = "var(--sec-accent)";
const yolk = "var(--pm-yolk)";
const paper = "var(--pm-card)";

/** Four petals round (x, y). */
const flower = (x: number, y: number) =>
  `M${x} ${y}v-9a9 9 0 0 0-9-9h-9v9a9 9 0 0 0 9 9zM${x} ${y}h9a9 9 0 0 0 9-9v-9h-9a9 9 0 0 0-9 9zM${x} ${y}v9a9 9 0 0 0 9 9h9v-9a9 9 0 0 0-9-9zM${x} ${y}h-9a9 9 0 0 0-9 9v9h9a9 9 0 0 0 9-9z`;

/** Shared by every scene, and copied into the picture of a card while it turns. */
export function Paints() {
  return (
    <>
      <linearGradient id="pm-shade-down" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.35" stopColor={deep} stopOpacity="0" />
        <stop offset="1" stopColor={deep} stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="pm-shade-side" x1="0" y1="0" x2="1" y2="0.25">
        <stop offset="0.4" stopColor={deep} stopOpacity="0" />
        <stop offset="1" stopColor={deep} stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id="pm-warm" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0.35" stopColor={yolk} stopOpacity="0" />
        <stop offset="1" stopColor={yolk} />
      </linearGradient>
      <radialGradient id="pm-glow">
        <stop offset="0.2" stopColor={butter} stopOpacity="0.75" />
        <stop offset="1" stopColor={butter} stopOpacity="0" />
      </radialGradient>
      <pattern id="pm-petals" x="12" y="10" width="72" height="72" patternUnits="userSpaceOnUse">
        <path d={flower(18, 18) + flower(54, 54)} fill={butter} />
        <path d={flower(54, 18) + flower(18, 54)} fill={blue} />
      </pattern>
    </>
  );
}

function Face({ x, y, gap = 7, r = 2.4 }: { x: number; y: number; gap?: number; r?: number }) {
  return (
    <>
      <g className={s.blink} style={{ transformOrigin: `${x}px ${y}px` }}>
        <ellipse cx={x - gap} cy={y} rx={r} ry={r * 1.45} fill={ink} />
        <ellipse cx={x + gap} cy={y} rx={r} ry={r * 1.45} fill={ink} />
      </g>
      <path
        d={`M${x - gap * 0.8} ${y + r * 2.9}q${gap * 0.8} ${gap * 0.85} ${gap * 1.6} 0`}
        fill="none"
        stroke={ink}
        strokeLinecap="round"
        strokeWidth={r * 0.85}
      />
    </>
  );
}

const bread = "M53 88c-11-4-12-25 8-27h46c20 2 19 23 8 27v54H53z";
const house = "M44 90L84 54l40 36v70H44z";
const crack = "48.5 104 57 97 66 106 75 97 84 106 93 97 102 106 111 97 119.5 104";

export const scenes: Record<SceneId, { title: string; ground: string; art: ReactNode }> = {
  toast: {
    title: "Toast",
    ground: "paper",
    art: (
      <>
        <g className={s.toast}>
          <path d={bread} fill={yolk} />
          <path d="M58 86c-9-4-8-19 5-20h42c13 1 14 16 5 20v52H58z" fill={butter} />
          <Face x={84} y={90} gap={9} r={2.8} />
        </g>
        <g className={s.toaster}>
          <g className={s.lever}>
            <rect x="142" y="136" width="16" height="9" rx="4.5" fill={ink} />
          </g>
          <rect x="18" y="118" width="128" height="100" rx="26" fill={blue} />
          <rect x="18" y="118" width="128" height="100" rx="26" fill="url(#pm-shade-side)" />
          <rect x="42" y="118" width="84" height="7" rx="3.5" fill={ink} />
          <path d="M32 152v48" stroke={sky} strokeLinecap="round" strokeWidth="5" />
          <circle cx="114" cy="170" r="12" fill={butter} />
          <path
            className={s.dial}
            d="M114 170v-8"
            stroke={ink}
            strokeLinecap="round"
            strokeWidth="3"
          />
        </g>
      </>
    ),
  },
  date: {
    title: "Bad date",
    ground: "paper",
    art: (
      <>
        <g className={s.balloon}>
          <path
            d="M120 122c-9 14 9 20 0 36s4 20 2 30"
            fill="none"
            stroke={deep}
            strokeLinecap="round"
            strokeWidth="1.8"
          />
          <g className={s.rubber}>
            <path d="M120 114l-6 10h12z" fill={yolk} />
            <ellipse cx="120" cy="85" rx="29" ry="33" fill={butter} />
            <ellipse cx="120" cy="85" rx="29" ry="33" fill="url(#pm-warm)" />
            <path
              d="M102 78c1-7 5-12 10-14"
              fill="none"
              stroke={paper}
              strokeLinecap="round"
              strokeWidth="4"
            />
            <Face x={118} y={86} gap={8} />
          </g>
        </g>
        <g className={s.burst} opacity="0" stroke={ink} strokeLinecap="round" strokeWidth="3.4">
          <path d="M92 62l-8-10M108 54l-1-13M124 62l9-10M130 80h13M124 98l9 9M90 96l-8 8" />
        </g>
        <g className={s.cactus}>
          <path
            d="M50 146H36q-14 0-14-14v-12M50 134h14q12 0 12-12v-6"
            fill="none"
            stroke={deep}
            strokeLinecap="round"
            strokeWidth="14"
          />
          <rect x="31" y="78" width="38" height="104" rx="19" fill={blue} />
          <rect x="31" y="78" width="38" height="104" rx="19" fill="url(#pm-shade-side)" />
          <Face x={50} y={103} gap={7} />
          <path
            d="M40 128v9M60 126v9M50 138v9M22 112v-5M29 121h5M76 108v-5M69 118h-4M44 78l-2-6M57 78l2-6M31 92l-6-1M69 92l6-1"
            stroke={sky}
            strokeLinecap="round"
            strokeWidth="2.2"
          />
        </g>
        <path d="M18 164h64l-7 42H25z" fill={butter} />
        <path d="M18 164h64l-7 42H25z" fill="url(#pm-warm)" />
        <rect x="13" y="158" width="74" height="13" rx="4" fill={yolk} />
      </>
    ),
  },
  jump: {
    title: "Big jump",
    ground: "blue",
    art: (
      <>
        <path d="M0 184h168v16H0z" fill={deep} opacity="0.55" />
        <path d="M51.5 104A50 50 0 1 0 116.5 104z" fill={paper} opacity="0.45" />
        <path d="M38.2 122A50 50 0 1 0 129.8 122z" fill={sky} />
        <g className={s.fish}>
          <path d="M66 146l-19-13c-4 9-4 17 0 26z" fill={yolk} />
          <path d="M82 128q8-12 20-9l-4 14z" fill={yolk} />
          <ellipse cx="86" cy="146" rx="26" ry="18" fill={butter} />
          <path d="M92 130q-9 15 0 32" fill="none" stroke={yolk} strokeWidth="3" />
          <circle cx="101" cy="142" r="3" fill={ink} />
          <path
            d="M102 152q4 1 7-2"
            fill="none"
            stroke={ink}
            strokeLinecap="round"
            strokeWidth="2.2"
          />
        </g>
        <path
          className={s.water}
          d="M36.5 126.5h95A50 50 0 1 1 36.5 126.5z"
          fill={sky}
          opacity="0.16"
        />
        <g className={s.drops} fill={paper} opacity="0">
          <circle cx="58" cy="92" r="4" />
          <circle cx="72" cy="82" r="3" />
          <circle cx="96" cy="84" r="4.5" />
          <circle cx="112" cy="94" r="3" />
        </g>
        <path
          d="M45 158q7 17 24 23"
          fill="none"
          stroke={paper}
          strokeLinecap="round"
          strokeWidth="4"
        />
        <rect x="45" y="98" width="78" height="8" rx="4" fill={paper} />
      </>
    ),
  },
  clock: {
    title: "Overslept",
    ground: "butter",
    art: (
      <>
        <g className={s.pendulum}>
          <path d="M84 158v28" stroke={deep} strokeWidth="3" />
          <circle cx="84" cy="188" r="9" fill={deep} />
        </g>
        <path d={house} fill={blue} />
        <path d={house} fill="url(#pm-shade-side)" />
        <path d="M38 156h92v9H38z" fill={deep} />
        <circle cx="84" cy="128" r="24" fill={paper} />
        <path
          d="M84 108v4M84 144v4M64 128h4M100 128h4"
          stroke={blue}
          strokeLinecap="round"
          strokeWidth="2.6"
        />
        <g stroke={ink} strokeLinecap="round" strokeWidth="3.4">
          <path className={s.hour} d="M84 128l-9 7" />
          <path className={s.minute} d="M84 128V113" />
        </g>
        <path d="M73 98V84a11 11 0 0 1 22 0v14z" fill={ink} />
        <g className={s.door}>
          <path d="M73 98V84a11 11 0 0 1 22 0v14z" fill={sky} />
          <circle cx="91" cy="89" r="1.8" fill={ink} />
        </g>
        <path
          d="M30 98l54-49 54 49"
          fill="none"
          stroke={deep}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="11"
        />
        <g className={s.cuckoo}>
          <path
            className={s.spring}
            d="M84 88l4-7 6 14 6-14 6 14 6-14 6 14 5-9"
            fill="none"
            opacity="0"
            stroke={deep}
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
          <g className={s.bird} opacity="0">
            <path d="M67 72l5-9 5 7 6-8 3 10z" fill={ink} />
            <circle cx="78" cy="84" r="15" fill={sky} />
            <path d="M92 79l14 6-14 5z" fill={ink} />
            <circle cx="84" cy="80" r="2.6" fill={ink} />
            <path d="M66 86q7 9 15 3" fill="none" stroke={blue} strokeWidth="3" />
          </g>
        </g>
      </>
    ),
  },
  bath: {
    title: "Bath night",
    ground: "paper",
    art: (
      <>
        <g className={s.tail}>
          <path
            d="M118 134c12-6 17-18 17-34-12 0-18-7-18-17 9-1 17 2 21 9 3-8 10-13 20-13 1 11-5 19-14 21 1 20-4 30-10 36z"
            fill={deep}
          />
        </g>
        <path
          className={s.spout}
          d="M60 92c3-8 1-60-10-62 10-4 21-1 24 6 3-7 14-10 24-6-11 2-13 54-10 62z"
          fill={sky}
          opacity="0"
        />
        <g className={s.whale}>
          <path d="M20 140c-2-40 28-58 58-56 32 2 48 24 48 56z" fill={blue} />
          <path d="M20 140c-2-40 28-58 58-56 32 2 48 24 48 56z" fill="url(#pm-shade-side)" />
          <Face x={50} y={110} gap={11} r={2.8} />
        </g>
        <g className={s.duck}>
          <path d="M54 72c0 11 8 15 19 15s20-5 20-17l-9 4c-4-2-7-4-9-4z" fill={butter} />
          <circle cx="66" cy="64" r="11" fill={butter} />
          <path d="M56 63l-11 4 11 4z" fill={deep} />
          <circle cx="63" cy="61" r="1.9" fill={ink} />
          <path
            d="M72 76q7 4 13-1"
            fill="none"
            stroke={yolk}
            strokeLinecap="round"
            strokeWidth="3"
          />
        </g>
        <path d="M34 180l-7 16M134 180l7 16" stroke={deep} strokeLinecap="round" strokeWidth="8" />
        <path d="M14 134h140l-5 28q-5 24-29 24H48q-24 0-29-24z" fill={sky} />
        <path
          d="M14 134h140l-5 28q-5 24-29 24H48q-24 0-29-24z"
          fill="url(#pm-shade-side)"
          opacity="0.7"
        />
        <rect x="7" y="129" width="154" height="13" rx="6.5" fill={butter} />
        <g className={s.foam} fill={paper} opacity="0">
          <circle cx="26" cy="128" r="8" />
          <circle cx="40" cy="124" r="6" />
          <circle cx="132" cy="126" r="8" />
        </g>
      </>
    ),
  },
  egg: {
    title: "Too early",
    ground: "sky",
    art: (
      <>
        <g className={s.egg}>
          <ellipse cx="84" cy="102" rx="34" ry="24" fill={ink} />
          <g className={s.peek}>
            <circle cx="73" cy="94" r="6.5" fill={paper} />
            <circle cx="95" cy="94" r="6.5" fill={paper} />
            <g className={s.pupils} fill={ink}>
              <circle cx="73" cy="94" r="3" />
              <circle cx="95" cy="94" r="3" />
            </g>
          </g>
          <path d={`M${crack}A36 46 0 1 1 48.5 104z`} fill={butter} />
          <path d={`M${crack}A36 46 0 1 1 48.5 104z`} fill="url(#pm-warm)" />
          <g className={s.cap}>
            <path d={`M${crack}A36 46 0 0 0 48.5 104z`} fill={butter} />
            <path
              d="M62 88c3-8 8-12 14-14"
              fill="none"
              stroke={paper}
              strokeLinecap="round"
              strokeWidth="4.5"
            />
            <path
              d={`M${crack}`}
              fill="none"
              stroke={yolk}
              strokeLinejoin="round"
              strokeWidth="2.2"
            />
          </g>
        </g>
        <path
          d="M40 128h88c0 26-16 38-33 41v11h19q8 0 8 9v11H46v-11q0-9 8-9h19v-11c-17-3-33-15-33-41z"
          fill={deep}
        />
        <path d="M40 128h88c0 4 0 7-1 10H41c-1-3-1-6-1-10z" fill={blue} />
      </>
    ),
  },
  moth: {
    title: "Moth",
    ground: "deep",
    art: (
      <>
        <circle className={s.glow} cx="112" cy="98" r="86" fill="url(#pm-glow)" opacity="0.3" />
        <g className={s.lamp}>
          <path d="M112 0v58" stroke={sky} strokeWidth="2.6" />
          <rect x="101" y="54" width="22" height="19" rx="4" fill={sky} />
          <path d="M101 61h22M101 67h22" stroke={deep} strokeWidth="1.8" />
          <path d="M101 73h22c2 9 13 13 13 27a24 24 0 0 1-48 0c0-14 11-18 13-27z" fill={butter} />
          <path
            d="M104 106l4-14 4 9 4-9 4 14"
            fill="none"
            stroke={deep}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
          />
        </g>
        <g className={s.orbit}>
          <g className={s.moth}>
            <g className={s.wingL}>
              <path
                d="M44 156C32 136 14 134 10 142c-3 9 6 18 16 20-10 2-13 12-6 17 8 5 20-4 24-16z"
                fill={paper}
              />
              <circle cx="24" cy="150" r="4.5" fill={blue} />
            </g>
            <g className={s.wingR}>
              <path
                d="M48 156c12-20 30-22 34-14 3 9-6 18-16 20 10 2 13 12 6 17-8 5-20-4-24-16z"
                fill={paper}
              />
              <circle cx="68" cy="150" r="4.5" fill={blue} />
            </g>
            <path
              d="M43 144q-2-10-9-12M49 144q2-10 9-12"
              fill="none"
              stroke={sky}
              strokeLinecap="round"
              strokeWidth="2.2"
            />
            <rect x="39.5" y="142" width="13" height="36" rx="6.5" fill={sky} />
            <circle cx="43.5" cy="149" r="1.7" fill={ink} />
            <circle cx="48.5" cy="149" r="1.7" fill={ink} />
          </g>
        </g>
      </>
    ),
  },
  snail: {
    title: "Rush hour",
    ground: "paper",
    art: (
      <>
        <path d="M0 176h168v24H0z" fill={sky} />
        <g className={s.wind} opacity="0" stroke={blue} strokeLinecap="round" strokeWidth="4">
          <path d="M8 108h30M0 128h24M12 148h22" />
        </g>
        <g className={s.snail}>
          <path
            d="M10 176c14-15 34-18 56-18h36c10 0 15-6 15-18v-12a14 14 0 0 1 28 0v24c0 15-8 24-24 24z"
            fill={butter}
          />
          <path
            d="M126 118l-5-20M137 118l6-19"
            stroke={butter}
            strokeLinecap="round"
            strokeWidth="5"
          />
          <circle cx="121" cy="96" r="5" fill={ink} />
          <circle cx="143.5" cy="97" r="5" fill={ink} />
          <path
            d="M131 137q5 3 9-1"
            fill="none"
            stroke={ink}
            strokeLinecap="round"
            strokeWidth="2.4"
          />
          <g className={s.shell}>
            <circle cx="70" cy="122" r="41" fill={blue} />
            <path
              d="M70 122c0-8 12-8 12 2 0 13-24 14-25-3-1-20 37-22 38 4 0 27-47 29-50 0"
              fill="none"
              stroke={ink}
              strokeLinecap="round"
              strokeWidth="5"
            />
          </g>
          <circle cx="70" cy="122" r="41" fill="url(#pm-shade-down)" />
        </g>
      </>
    ),
  },
};

/** The side everybody sees: petals in two colours and somebody who is asleep. */
export function Back() {
  return (
    <>
      <rect x="12" y="10" width="144" height="180" fill="url(#pm-petals)" />
      <circle cx="84" cy="100" r="27" fill={paper} />
      <circle cx="84" cy="100" r="20" fill={butter} />
      <path
        d="M72 98q4 4 8 0M88 98q4 4 8 0M78 107q6 5 12 0"
        fill="none"
        stroke={ink}
        strokeLinecap="round"
        strokeWidth="2.2"
      />
    </>
  );
}
