import { Image } from "expo-image";
import Svg, { Path, Rect } from "react-native-svg";
import type { Thing } from "./data";
import { colors } from "./theme";

/** One thing, standing on the lower edge of its square. Frozen things are in a box. */
export function Item({ thing, size }: { thing: Thing; size: number }) {
  if (!thing.picture || thing.shelf === "freezer") {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d="M8 32H92L87 92Q86 100 78 100H22Q14 100 13 92Z" fill={colors.ice} />
        <Path d="M15 54H85L82 89Q81.500 94 76 94H24Q18.500 94 18 89Z" fill={thing.color} />
        <Rect x={3} y={20} width={94} height={15} rx={6} fill={colors.lid} />
      </Svg>
    );
  }
  return (
    <Image
      source={thing.picture}
      contentFit="contain"
      contentPosition="bottom"
      alt=""
      style={{ width: size, height: size }}
    />
  );
}
