import Svg, { G, Path } from "react-native-svg";
import type { KindId } from "./data";
import { SHAPES } from "./shapes";

const LONG = 302;

/** How tall a fish of this length is in the picture, and how high its mouth sits (0 to 1). */
export function sizeOf(id: KindId, long: number) {
  const { tall, mouth } = SHAPES[id];
  return { height: (long * tall) / LONG, mouth: mouth / tall };
}

type Props = {
  id: KindId;
  long: number;
  /** "up" hangs the fish by its mouth. */
  faces?: "left" | "right" | "up";
};

/** One fish, `long` from nose to tail. */
export function Fish({ id, long, faces = "right" }: Props) {
  const { tall, shapes } = SHAPES[id];
  const { height } = sizeOf(id, long);
  const up = faces === "up";
  const turn = {
    right: undefined,
    left: `translate(${LONG} 0) scale(-1 1)`,
    up: `translate(0 ${LONG}) rotate(-90)`,
  }[faces];
  return (
    <Svg
      width={up ? height : long}
      height={up ? long : height}
      viewBox={up ? `0 0 ${tall} ${LONG}` : `0 0 ${LONG} ${tall}`}
    >
      <G transform={turn}>
        {shapes.map(([color, d, line]) => (
          <Path
            key={`${color} ${d}`}
            d={d}
            fill={line ? "none" : color}
            stroke={line ? color : undefined}
            strokeWidth={line}
            strokeLinecap="round"
          />
        ))}
      </G>
    </Svg>
  );
}
