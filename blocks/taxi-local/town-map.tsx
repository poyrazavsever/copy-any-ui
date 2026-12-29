import type { Ref } from "react";
import s from "./taxi-local.module.css";
import { carAt, PLACES, type PlaceId, spot, type Track, type View } from "./town";

/** Streets run far past the frame, so the map can fill any screen. */
const DRAWN: Record<
  View,
  { box: string; main: string; minor: string; river: string; park: string }
> = {
  wide: {
    box: "0 0 1200 480",
    main: "M-3000 280H4000M-3000 410H700V130H1110V280M520 280V410M280 280L410 410M100 280V410M880 280L1010 410H4000",
    minor:
      "M190 280V410M190 345H345M400 280V212H610V280M520 345H700M1010 130V280M1110 205H4000M1180 280V410M-60 280V2000",
    river:
      "M850 -900V40Q850 60 836 74L804 106Q790 120 790 140V330Q790 350 804 364L836 396Q850 410 850 430V1500",
    park: "M1032 152H1088V258H1032Z",
  },
  tall: {
    box: "0 0 360 330",
    main: "M-800 190H1200M-800 285H222V70H326V190M170 190V285M120 190V285M44 190V285M270 190L318 238V285H1200",
    minor: "M82 190V285M170 238H222M326 130H1200M120 238H82",
    river: "M246 -400V200Q246 214 256 224L262 230Q270 238 270 250V900",
    park: "M286 88H312V170H286Z",
  },
};

function Car() {
  return (
    <g className={s.car}>
      <path d="M8 -15V15M-14 -14V14" className={s.carWheels} />
      <rect x="-29" y="-13" width="58" height="26" rx="9" className={s.carBody} />
      <path d="M8 -9.5Q15 0 8 9.5L1 7.5Q4 0 1 -7.5ZM-18 -8.5Q-21 0 -18 8.5L-13 7Q-15 0 -13 -7Z" />
      <rect x="-9" y="-5.5" width="6" height="11" rx="2" className={s.carSign} />
    </g>
  );
}

type Props = {
  view: View;
  track: Track;
  from: PlaceId;
  to: PlaceId;
  lineRef: Ref<SVGPathElement>;
  carRef: Ref<SVGGElement>;
  onPick: (id: PlaceId) => void;
};

/** A picture of the ride. The two selects below it say and do the same for keyboard and screen reader. */
export function TownMap({ view, track, from, to, lineRef, carRef, onPick }: Props) {
  const drawn = DRAWN[view];
  const tall = view === "tall";
  return (
    <svg
      viewBox={drawn.box}
      preserveAspectRatio="xMaxYMid meet"
      className={`${s.map} ${tall ? s.mapTall : s.mapWide}`}
      aria-hidden="true"
    >
      <path d={drawn.park} className={s.park} />
      <path d={drawn.river} className={s.river} />
      <path d={drawn.minor} className={s.minor} />
      <path d={drawn.main} className={s.street} />
      <path d={track.d} className={s.planned} />
      <path
        ref={lineRef}
        d={track.d}
        pathLength={1}
        strokeDasharray="1 2"
        strokeDashoffset={0}
        className={s.route}
      />
      {PLACES.map((p) => {
        const [x, y] = spot(view, p.id);
        const end = p.id === from || p.id === to;
        const up = p.up[tall ? 1 : 0];
        const gap = (tall ? 16 : 24) + (up ? 0 : tall ? 2 : 9);
        return (
          // biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the select "To", hidden from the tree
          <g key={p.id} className={end ? s.placeOn : s.place} onClick={() => onPick(p.id)}>
            <circle cx={x} cy={y} r={tall ? 20 : 36} className={s.hit} />
            <circle cx={x} cy={y} r={(end ? 9 : 6) * (tall ? 0.7 : 1)} className={s.dot} />
            <text x={x} y={up ? y - gap : y + gap} dominantBaseline={up ? "auto" : "hanging"}>
              {p.name}
            </text>
          </g>
        );
      })}
      <g ref={carRef} transform={carAt(track, 1)}>
        <g transform={tall ? "scale(0.62)" : undefined}>
          <Car />
        </g>
      </g>
    </svg>
  );
}
