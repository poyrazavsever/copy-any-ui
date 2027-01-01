import Svg, { Path } from "react-native-svg";
import { type BirdId, SHAPES } from "./data";

/** How wide the bird gets at a height, and how far its tail hangs below its feet. */
export function sizeOf(id: BirdId, tall: number) {
  const { size, foot } = SHAPES[id];
  const scale = tall / foot;
  return { width: size[0] * scale, height: size[1] * scale, scale };
}

/** One bird, `tall` from its feet to the top of its head. */
export function BirdShape({ id, tall }: { id: BirdId; tall: number }) {
  const { size, shapes } = SHAPES[id];
  const { width, height } = sizeOf(id, tall);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${size[0]} ${size[1]}`}>
      {shapes.map(([color, d, line]) =>
        line ? (
          <Path
            key={d}
            d={d}
            stroke={color}
            strokeWidth={line}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : (
          <Path key={d} d={d} fill={color} />
        ),
      )}
    </Svg>
  );
}
