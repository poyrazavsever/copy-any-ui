import Svg, { Circle, Path } from "react-native-svg";
import type { Mood } from "./data";
import { colors } from "./theme";

const CLOUD = "M17 46A11.500 11.500 0 0 1 16 23.200A16 16 0 0 1 46 20A13.200 13.200 0 0 1 47 46Z";

/** How the day felt, as weather. */
export function MoodMark({ mood, size }: { mood: Mood; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      {mood === "bright" && (
        <>
          <Circle cx={32} cy={32} r={13} fill={colors.amber} />
          <Path
            d="M32 6V11M32 53V58M6 32H11M53 32H58M13.600 13.600L17.200 17.200M46.800 46.800L50.400 50.400M13.600 50.400L17.200 46.800M46.800 17.200L50.400 13.600"
            stroke={colors.amber}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </>
      )}
      {mood === "breezy" && (
        <Path
          d="M8 26H39A8 8 0 1 0 31.500 15.500M8 38H50A7.500 7.500 0 1 1 43 48M8 50H27"
          fill="none"
          stroke={colors.mauve}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      )}
      {mood === "cloudy" && <Path d={CLOUD} transform="translate(0 2)" fill={colors.mauve} />}
      {mood === "stormy" && (
        <>
          <Path d={CLOUD} transform="translate(0 -7)" fill={colors.plum} />
          <Path d="M35 30L21 47H30L26 61L42 42H33L38 30Z" fill={colors.amber} />
        </>
      )}
    </Svg>
  );
}
