import type { ThingId } from "./data";
import s from "./insurance-agent.module.css";

const INK = "#14254f";
const MINT = "#46e3ae";
const PALE = "#e3eafa";
const CORAL = "#ff6f5b";
const WATER = "#6c9bff";
const LEAF = "#12b885";

/** The cut-open flat, 1600 x 500. The touched thing gets the class `on`; CSS does the rest. */
export function Flat({ active }: { active: ThingId }) {
  const g = (id: ThingId) => `${s.thing} ${s[id]} ${active === id ? s.on : ""}`;
  return (
    <svg
      viewBox="0 0 1600 500"
      className={s.flat}
      aria-hidden="true"
      fill="none"
      stroke={INK}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Rooms */}
      <g stroke="none">
        <path d="M54 50H275V500H54Z" fill={PALE} />
        <path d="M275 50H555V412H275Z" fill={MINT} />
        <path d="M555 50H805V412H555Z" fill={PALE} />
        <path d="M805 50H1296V412H805Z" fill={MINT} />
        {/* The cut: roof, walls, floor and stairs are one solid shape */}
        <path
          fill={INK}
          d="M40 36H1304V206H1290V54H812V180H798V54H562V180H548V54H282V180H268V54H54V250H40Z"
        />
        <path fill={INK} d="M110 500V482H142V464H174V446H206V428H238V410H1412V426H1304V500Z" />
      </g>

      {/* Quiet furniture */}
      <path d="M416 54V104" />
      <path d="M380 136a36 32 0 0 1 72 0Z" fill="#fff" />
      <path d="M1297 206V408" strokeWidth={4} />

      {/* Visitor with a cake */}
      <g className={g("visitor")}>
        <g className={s.body}>
          <g className={s.legs}>
            <path d="M170 352L156 456H170" strokeWidth={17} />
            <path d="M184 352L190 438H204" strokeWidth={17} />
          </g>
          <path d="M148 292a29 29 0 0 1 58 0V366H148Z" fill={CORAL} />
          <circle cx="178" cy="234" r="23" fill="#fff" />
          <path d="M155 234a23 23 0 0 1 44-9C184 230 170 226 155 234Z" fill={INK} />
          <path className={s.arm} d="M172 298L190 328H216" strokeWidth={13} />
        </g>
        <g className={s.cake}>
          <path d="M202 318H254" />
          <path d="M209 316V290H247V316Z" fill="#fff" />
          <path d="M209 300q6 9 12 0t13 0t13 0V290H209Z" fill={MINT} />
          <circle cx="228" cy="282" r="6" fill={CORAL} />
        </g>
      </g>

      {/* Bike */}
      <g className={g("bike")}>
        <path
          className={s.ghost}
          d="M296 351a56 56 0 1 1 112 0a56 56 0 1 1-112 0M352 351L392 284H462L410 354H352M388 268L410 354M370 268H404M484 351L456 262H478"
        />
        <g className={s.frame}>
          <circle cx="352" cy="351" r="56" />
          <path
            d="M352 351L392 284H462L410 354H352M388 270L410 354"
            stroke={CORAL}
            strokeWidth={9}
          />
          <path d="M456 262L484 351" strokeWidth={8} />
          <path d="M456 262H478q10 2 6 14" strokeWidth={7} />
          <path d="M370 268H404" strokeWidth={11} />
          <circle cx="410" cy="354" r="11" fill="#fff" />
        </g>
        <g className={s.wheel}>
          <circle cx="484" cy="351" r="56" />
          <path d="M484 295V407M428 351H540M444 311L524 391M524 311L444 391" strokeWidth={2} />
          <circle cx="484" cy="351" r="6" fill="#fff" />
        </g>
        <path d="M536 300V330" strokeWidth={9} />
        <rect x="506" y="306" width="36" height="20" rx="10" strokeWidth={6} />
      </g>

      {/* Counter */}
      <path d="M712 286H796V410H712Z" fill="#fff" />
      <path d="M754 286V410M744 306V322M764 306V322" strokeWidth={4} />

      {/* Washing machine */}
      <g className={g("washer")}>
        <g className={s.drum}>
          <rect x="576" y="286" width="128" height="122" rx="5" fill="#fff" />
          <path d="M576 312H704M588 299H612" strokeWidth={4} />
          <circle cx="686" cy="299" r="5" fill={INK} strokeWidth={0} />
          <circle cx="640" cy="360" r="35" fill={PALE} />
          <path d="M610 360q15-10 30 0t30 0a30 30 0 0 1-60 0Z" fill={WATER} strokeWidth={0} />
          <g className={s.sock}>
            <path d="M632 352l16-6 4 14 12 6-6 12-24-8Z" fill={CORAL} strokeWidth={3} />
          </g>
        </g>
        <path
          className={s.puddle}
          d="M562 410c6-14 30-12 44-10 20-12 44-6 58-2 26-8 50-4 64 2 24-6 52-2 62 10Z"
          fill={WATER}
          strokeWidth={0}
        />
        <g className={s.duck}>
          <path
            d="M716 384c12 4 20 2 24-8a13 13 0 1 1 22 6c6 14-4 24-18 24-16 0-28-8-28-22Z"
            fill={CORAL}
            strokeWidth={4}
          />
          <path d="M764 372l12 3-11 5" fill="#fff" strokeWidth={3} />
        </g>
        <g className={s.bubbles} fill="#fff" strokeWidth={3}>
          <circle cx="594" cy="380" r="10" />
          <circle cx="612" cy="392" r="14" />
          <circle cx="684" cy="390" r="12" />
        </g>
      </g>
      <path d="M566 282H798" strokeWidth={9} />

      {/* Pipe */}
      <g className={g("pipe")}>
        <path d="M600 54V146q0 12 12 12H740q12 0 12 12V212" strokeWidth={24} strokeLinecap="butt" />
        <path
          d="M600 54V146q0 12 12 12H740q12 0 12 12V212"
          strokeWidth={14}
          stroke="#fff"
          strokeLinecap="butt"
        />
        <path d="M740 212H764V226H740Z" fill={INK} />
        <g className={s.jets} stroke={WATER} strokeWidth={8}>
          <path d="M676 146C666 104 640 96 622 118" />
          <path d="M680 144C680 110 684 96 690 84" />
          <path d="M686 146C700 108 728 104 736 134" />
          <path d="M670 172C660 200 656 220 656 262" />
          <path d="M688 172C698 198 704 224 704 262" />
        </g>
        <rect className={s.collar} x="664" y="142" width="30" height="32" rx="4" fill={MINT} />
        <path d="M640 250H722V270q0 8-8 8H648q-8 0-8-8ZM722 256H744" fill="#fff" />
      </g>

      {/* Desk and laptop */}
      <path d="M838 326V408M952 326V408" strokeWidth={7} />
      <g className={g("laptop")}>
        <g className={s.lid}>
          <rect x="868" y="254" width="90" height="62" rx="5" fill="#fff" />
          <path className={s.fine} d="M882 272H930M882 285H944M882 298H916" strokeWidth={4} />
          <path
            className={s.zap}
            d="M878 286h14l8-16 12 32 12-26 8 10h16"
            stroke={CORAL}
            strokeWidth={5}
          />
        </g>
        <path
          className={s.spill}
          d="M850 318c20-8 60-6 104 0v24a5 5 0 0 1-10 0v-12h-16v34a6 6 0 0 1-12 0v-34H850Z"
          fill={INK}
          strokeWidth={0}
        />
        <g className={s.mug}>
          <path d="M832 292H856V318H832Z" fill={CORAL} />
          <path d="M832 298h-6q-6 7 0 13h6" strokeWidth={4} />
        </g>
      </g>
      <path d="M824 322H966" strokeWidth={9} />

      {/* Window */}
      <g className={g("window")}>
        <rect x="984" y="110" width="146" height="156" fill="#fff" strokeWidth={6} />
        <path d="M998 124H1051V252H998ZM1063 124H1116V252H1063Z" fill={PALE} strokeWidth={4} />
        <path d="M976 270H1138" strokeWidth={9} />
        <g className={s.crack}>
          <path
            d="M1090 188L1078 160 1088 168 1096 138 1100 170 1114 160 1106 184 1115 200 1102 202 1108 232 1092 208 1078 226 1080 200 1065 194Z"
            fill={INK}
            strokeWidth={3}
          />
        </g>
        <g className={s.ball}>
          <circle cx="1091" cy="188" r="23" fill="#fff" />
          <path d="M1091 178l10 7-4 12h-12l-4-12Z" fill={INK} strokeWidth={2} />
          <path
            d="M1091 178V166M1101 185l11-4M1097 197l7 9M1085 197l-7 9M1081 185l-11-4"
            strokeWidth={3}
          />
        </g>
      </g>

      {/* Dog */}
      <g className={g("dog")}>
        <path className={s.tail} d="M1004 344q-14-14-8-34" strokeWidth={9} />
        <g className={s.hound}>
          <path
            d="M1002 408V350q0-18 18-18h52l10-28q4-10 16-10h12q8 0 12 8l16 6q6 14-8 18l-22 3v79h-16v-34h-74v34Z"
            fill="#fff"
          />
          <path d="M1084 298q-14 8-12 34 14 4 20-8l4-28Z" fill={INK} strokeWidth={3} />
          <circle cx="1110" cy="308" r="3.5" fill={INK} strokeWidth={0} />
          <circle cx="1137" cy="309" r="4.5" fill={INK} strokeWidth={0} />
          <path d="M1078 340H1106" stroke={CORAL} strokeWidth={7} strokeLinecap="butt" />
        </g>
        <path
          className={s.eaten}
          d="M1118 324h15v24l14 8q7 10-5 13-12 1-24-13Z"
          fill={CORAL}
          strokeWidth={4}
        />
      </g>

      {/* Curtain and candle */}
      <path d="M970 90H1204" strokeWidth={6} />
      <g className={g("candle")}>
        <path d="M1146 92H1196V384q-12 8-25 0-13 8-25 0Z" fill="#fff" />
        <path d="M1163 100V376M1180 100V376" strokeWidth={3} />
        <g className={s.scorch}>
          <path
            d="M1199 226q-22 2-20 20-16 8-6 26-6 20 12 22 2 10 14 10Z"
            fill={INK}
            stroke={CORAL}
            strokeWidth={6}
          />
        </g>
        <path d="M1218 338V404M1200 407H1236" strokeWidth={7} />
        <path d="M1188 334H1248" strokeWidth={9} />
        <path d="M1210 296H1226V330H1210Z" fill="#fff" strokeWidth={4} />
        <g className={s.flame}>
          <path
            d="M1218 292q-13-8-6-22 5-6 6-16 14 14 12 26-2 9-12 12Z"
            fill={CORAL}
            strokeWidth={4}
          />
        </g>
      </g>

      {/* Balcony, plant and a parked car */}
      <g className={g("plant")}>
        <g className={s.car}>
          <path
            d="M1424 470v-34q0-12 14-14l16-32q5-10 18-10h54q12 0 18 10l18 32 16 4q12 4 12 16v28Z"
            fill={WATER}
          />
          <path
            d="M1462 420l12-24h22v24ZM1508 396h16q6 0 9 6l10 18h-35Z"
            fill="#fff"
            strokeWidth={4}
          />
          <circle cx="1460" cy="472" r="21" fill={INK} />
          <circle cx="1554" cy="472" r="21" fill={INK} />
          <circle cx="1460" cy="472" r="7" fill="#fff" strokeWidth={0} />
          <circle cx="1554" cy="472" r="7" fill="#fff" strokeWidth={0} />
        </g>
        <path
          d="M1312 312V408M1336 312V408M1360 312V408M1384 312V408M1407 312V408"
          strokeWidth={4}
        />
        <path d="M1308 308H1410" strokeWidth={8} />
        <g className={s.flyX}>
          <g className={s.flyY}>
            <path
              d="M1374 262q-34-8-32-40 30 2 32 40ZM1374 262q-10-34 10-56 18 26-10 56ZM1374 262q4-32 34-34 0 30-34 34Z"
              fill={LEAF}
              strokeWidth={4}
            />
            <path d="M1354 262H1396L1388 303H1362Z" fill={CORAL} />
          </g>
        </g>
      </g>
    </svg>
  );
}
