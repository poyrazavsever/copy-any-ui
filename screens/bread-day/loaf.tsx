import Animated, { interpolate, type SharedValue, useAnimatedProps } from "react-native-reanimated";
import Svg, { Ellipse, G, Path } from "react-native-svg";
import { LID_OFF } from "./data";
import { colors, crusts } from "./theme";

const Layer = Animated.createAnimatedComponent(G);
const BODY =
  "M14 176C6 92 84 22 190 22C296 22 374 92 366 176C363 202 330 210 190 210C50 210 17 202 14 176Z";
/** Three cuts that opened in the oven, from the middle to the sides. */
const CUTS = [
  "M196 30C160 62 150 120 168 172C202 136 214 84 196 30Z",
  "M112 52C76 82 64 128 78 172C110 142 126 98 112 52Z",
  "M290 56C258 86 248 130 262 172C294 144 306 100 290 56Z",
];

type Props = { minutes: SharedValue<number>; width: number };

/** One loaf in three crusts on top of each other; the darker ones fade in with the minutes. */
export function Loaf({ minutes, width }: Props) {
  const { least, usual, most } = LID_OFF;
  const golden = useAnimatedProps(() => ({
    opacity: interpolate(minutes.get(), [least, usual], [0, 1], "clamp"),
  }));
  const dark = useAnimatedProps(() => ({
    opacity: interpolate(minutes.get(), [usual, most], [0, 1], "clamp"),
  }));
  return (
    <Svg aria-hidden width={width} height={width * (222 / 380)} viewBox="0 0 380 222">
      <Ellipse cx={190} cy={208} rx={176} ry={12} fill={colors.ryeDeep} />
      <Path d={BODY} fill={crusts.pale} />
      <Layer animatedProps={golden}>
        <Path d={BODY} fill={crusts.golden} />
      </Layer>
      <Layer animatedProps={dark}>
        <Path d={BODY} fill={crusts.dark} />
      </Layer>
      {CUTS.map((cut) => (
        <Path key={cut} d={cut} fill={crusts.cut} />
      ))}
      <Layer animatedProps={dark}>
        {CUTS.map((cut) => (
          <Path key={cut} d={cut} fill={crusts.golden} fillOpacity={0.75} />
        ))}
      </Layer>
    </Svg>
  );
}
