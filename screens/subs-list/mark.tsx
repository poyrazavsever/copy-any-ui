import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import type { MarkName } from "./data";

type Props = { name: MarkName; size: number; color: string; ground: string };

/** Six plain shapes, one for each subscription. */
export function Mark({ name, size, color, ground }: Props) {
  return (
    <Svg aria-hidden width={size} height={size} viewBox="0 0 24 24">
      <G fill={color}>{shape(name, color, ground)}</G>
    </Svg>
  );
}

function shape(name: MarkName, color: string, ground: string) {
  switch (name) {
    case "bars":
      return (
        <Path d="M0 8H4V16H0Z M5 3H9V21H5Z M9 10.500H15V13.500H9Z M15 3H19V21H15Z M20 8H24V16H20Z" />
      );
    case "moon":
      return (
        <>
          <Circle cx={12} cy={12} r={12} />
          <Circle cx={16.5} cy={9} r={8} fill={ground} />
        </>
      );
    case "waves":
      return (
        <Path d="M0 9H4V15H0Z M5 3H9V21H5Z M10 0H14V24H10Z M15 6H19V18H15Z M20 10H24V14H20Z" />
      );
    case "fold":
      return (
        <>
          <Path d="M2 0H15L22 7V24H2Z" />
          <Path
            d="M5.5 10H18.5V12.5H5.5Z M5.5 15H18.5V16.5H5.5Z M5.5 19H13V20.5H5.5Z"
            fill={ground}
          />
        </>
      );
    case "rings":
      return (
        <G fill="none" stroke={color} strokeWidth={2.6}>
          <Circle cx={12} cy={12} r={10.7} />
          <Circle cx={12} cy={12} r={5.7} />
          <Circle cx={12} cy={12} r={1.5} fill={color} stroke="none" />
        </G>
      );
    case "roof":
      return (
        <>
          <Path d="M12 1L24 12H0Z" />
          <Rect x={3} y={13.5} width={18} height={9.5} />
        </>
      );
  }
}
