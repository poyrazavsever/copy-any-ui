import { memo, useMemo } from "react";
import Svg, { Circle, ClipPath, Defs, G, Path } from "react-native-svg";
import type { Hole } from "./holes";
import { outline, type Spot, trees } from "./shapes";
import { colors } from "./theme";

/** Puts the field on the screen: `k` is its size, `turned` lays it down with the tee on the left. */
export type Place = { k: number; x: number; y: number; turned?: boolean };

export const onScreen = ({ k, x, y, turned }: Place, spot: Spot): Spot =>
  turned ? { x: x - spot.y * k, y: y + spot.x * k } : { x: x + spot.x * k, y: y + spot.y * k };

// Mown bands across the fairway.
const BANDS = Array.from({ length: 10 }, (_, row) => `M-20 ${row * 16}h140v8h-140Z`).join("");

type Props = { hole: Hole; place: Place; width: number; height: number };

/** One hole from above. */
export const Course = memo(function Course({ hole, place, width, height }: Props) {
  const wood = useMemo(() => trees(hole.number, hole.clear), [hole]);
  const { k, x, y, turned } = place;
  const matrix = turned ? `matrix(0 ${k} ${-k} 0 ${x} ${y})` : `matrix(${k} 0 0 ${k} ${x} ${y})`;
  const fairway = outline(hole.fairway);
  const green = outline(hole.green);
  const clip = `mown-${hole.number}-${turned ? "flat" : "up"}`;
  const flag = onScreen(place, hole.flag);
  const tall = Math.max(22, k * 10);

  return (
    <Svg width={width} height={height}>
      <Defs>
        <ClipPath id={clip}>
          <Path d={fairway} />
        </ClipPath>
      </Defs>
      <G transform={matrix}>
        <Path d={wood} fill={colors.trees} />
        {hole.water && <Path d={outline(hole.water)} fill={colors.water} />}
        <Path d={fairway} fill={colors.fairway} />
        <G clipPath={`url(#${clip})`}>
          <Path d={BANDS} fill={colors.stripe} transform="rotate(-14 50 75)" />
        </G>
        <Circle cx={hole.tee.x} cy={hole.tee.y} r={5.5} fill={colors.fairway} />
        <Path d={green} fill={colors.green} stroke={colors.fairway} strokeWidth={5} />
        <Path d={green} fill={colors.green} />
        {hole.sand.map((one) => (
          <Path key={`${one[0]?.x}`} d={outline(one)} fill={colors.sand} />
        ))}
      </G>
      <Path
        d={`M${flag.x} ${flag.y}v${-tall}l${tall * 0.62} ${tall * 0.24}l${-tall * 0.62} ${tall * 0.24}`}
        fill={colors.red}
      />
      <Path
        d={`M${flag.x} ${flag.y}v${-tall}`}
        stroke={colors.ink}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
});
