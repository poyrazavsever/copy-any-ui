import Svg, { Path } from "react-native-svg";
import { draw, PLANTS } from "./leaves";
import type { VegId } from "./vegetables";

/** One plant from above, as large as you like. */
export function Plant({ id, size }: { id: VegId; size: number }) {
  const perCm = size / 2 / PLANTS[id].reach;
  return (
    <Svg width={size} height={size}>
      {draw(id, [[size / 2, size / 2]], perCm).map(
        ({ key, d, color }) => d !== "" && <Path key={key} d={d} fill={color} />,
      )}
    </Svg>
  );
}
