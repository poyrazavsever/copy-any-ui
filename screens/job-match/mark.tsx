import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { MarkName } from "./data";
import { colors } from "./theme";

/** One flat shape each. Put the pictures of real employers here instead. */
const SHAPES: Record<MarkName, string> = {
  loaf: "M8 34V27Q8 15 24 15T40 27V34ZM17 19L14 27H18L21 18ZM26 17.500L25 27H29L30.500 18ZM35 20.500L36 27H39.500Q39 23 35 20.500Z",
  joint: "M8 10H40V21H29V38H19V21H8ZM22 13V18H26V13Z",
  cross: "M18 8H30V18H40V30H30V40H18V30H8V18H18Z",
  road: "M8 12H27Q40 12 40 24T27 36H8V28H26Q31 28 31 24T26 20H8Z",
  leaf: "M10 38V26Q10 10 38 10Q38 34 20 34L29 20L14 38Z",
  bowl: "M7 22H41Q41 38 24 38T7 22ZM22 8H26V18H22ZM13 11H17V18H13ZM31 11H35V18H31Z",
  wheel: "",
  roof: "M24 8L42 24V40H28V29H20V40H6V24Z",
};

const GREEN: MarkName[] = ["loaf", "leaf", "road", "roof"];

export function Mark({ name, size }: { name: MarkName; size: number }) {
  const green = GREEN.includes(name);
  const shape = green ? colors.ink : colors.green;
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <Rect width={48} height={48} rx={4} fill={green ? colors.green : colors.ink} />
      {name === "wheel" ? (
        <>
          <Circle cx={24} cy={24} r={13.5} fill="none" stroke={shape} strokeWidth={5} />
          <Circle cx={24} cy={24} r={4.5} fill={shape} />
        </>
      ) : (
        <Path d={SHAPES[name]} fill={shape} fillRule="evenodd" />
      )}
    </Svg>
  );
}
