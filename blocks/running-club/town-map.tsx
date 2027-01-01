import { memo } from "react";
import s from "./running-club.module.css";
import { CONTOURS, MAP, ROUTES } from "./town";

const RIVER =
  "M842 -40C818 40 772 96 806 160C842 226 828 268 806 322C782 384 800 448 872 486C968 536 1066 532 1176 552C1290 572 1380 614 1500 700";

/* The quiet part of the picture: land, water, streets. It never changes, so it is drawn once. */
export const TownMap = memo(function TownMap() {
  return (
    <g>
      <rect x={-800} y={-400} width={MAP.w + 1600} height={MAP.h + 800} className={s.land} />
      <g className={s.hill}>
        {CONTOURS.map((c) => (
          <ellipse key={c.m} cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} />
        ))}
      </g>
      <path
        className={s.park}
        d="M620 236C650 214 700 226 706 262C712 300 690 350 654 356C616 362 588 330 590 296C591 268 602 249 620 236Z"
      />
      <path d={RIVER} className={s.river} />
      <g className={s.streets}>
        <path d="M540 760L620 486L782 462" />
        <path d="M860 184L1020 166L1122 150" />
        <path d="M560 -40L640 120L728 205L862 188" />
        <path d="M728 325L560 400L530 560L400 760" />
        <path d="M868 410L960 330L1072 282" />
        <path d="M912 276L1000 262L1084 214" />
        <path d="M960 330L940 172L956 116L930 -40" />
        <path d="M1000 262L976 440" />
        <path d="M1356 372L1500 400" />
        <path d="M1100 88L1180 20L1210 -40" />
        <path d="M782 462L740 560L760 700" />
        <path d="M1052 424L1090 350L1210 340L1300 440" />
        <path d="M856 500L880 600L860 700" />
      </g>
      <g className={s.streets}>
        {ROUTES.map((r) => (
          <path key={r.id} d={r.d} />
        ))}
      </g>
    </g>
  );
});
