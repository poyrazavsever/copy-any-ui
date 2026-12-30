import { memo } from "react";
import Svg, { G, Path, Rect } from "react-native-svg";
import { land } from "./theme";

/** The drawing is this big; places on the map use the same numbers. */
export const TOWN_SIZE = { width: 600, height: 900 };

const STREETS = [
  "M-20 130 L620 90",
  "M-20 292 L620 262",
  "M-20 612 L620 566",
  "M-20 760 L620 735",
  "M112 -20 L150 920",
  "M318 -20 L300 920",
  "M520 -20 L500 920",
];
const LANES = [
  "M-20 210 L312 186",
  "M306 400 L620 372",
  "M-20 690 L303 676",
  "M412 268 L402 920",
  "M214 -20 L222 290",
];

/** A small invented town: one river, two parks, a few streets. */
export const Town = memo(function Town({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 600 900">
      <Rect width={600} height={900} fill={land.ground} />
      <Path d="M320 100 L508 90 L506 258 L314 268 Z" fill={land.park} />
      <Path d="M146 622 L298 612 L296 746 L150 752 Z" fill={land.park} />
      <G fill="none" stroke={land.street} strokeLinecap="round">
        {STREETS.map((d) => (
          <Path key={d} d={d} strokeWidth={13} />
        ))}
        {LANES.map((d) => (
          <Path key={d} d={d} strokeWidth={6} />
        ))}
      </G>
      <Path
        d="M-40 360 C120 330 170 420 300 432 S470 420 640 470"
        fill="none"
        stroke={land.river}
        strokeWidth={62}
      />
      {/* The bridges are the streets, drawn once more over the water. */}
      <G stroke={land.street} strokeWidth={13}>
        <Path d="M125 300 L131 440" />
        <Path d="M310 380 L308 490" />
        <Path d="M511 380 L508 510" />
      </G>
    </Svg>
  );
});
