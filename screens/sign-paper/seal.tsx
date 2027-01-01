import { useEffect } from "react";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

/** The uneven edge of pressed wax, worked out once. */
const WAX = `${Array.from({ length: 48 }, (_, i) => {
  const turn = (i / 48) * Math.PI * 2;
  const r = 30 + Math.sin(turn * 5) * 1.5 + Math.sin(turn * 3 + 1) * 1.3;
  return `${i ? "L" : "M"}${(34 + Math.cos(turn) * r).toFixed(1)} ${(34 + Math.sin(turn) * r).toFixed(1)}`;
}).join("")}Z`;

/** A red seal for a name that is on the paper. A fresh one is pressed down. */
export function Seal({ fresh, size }: { fresh: boolean; size: number }) {
  const still = useReducedMotion();
  const press = useSharedValue(fresh && !still ? 0 : 1);
  useEffect(() => {
    if (fresh && !still)
      press.set(withDelay(1150, withSpring(1, { stiffness: 300, damping: 17, mass: 0.8 })));
  }, [fresh, still, press]);
  const down = useAnimatedStyle(() => ({
    opacity: Math.min(1, press.get() * 3),
    transform: [{ scale: interpolate(press.get(), [0, 1], [1.9, 1]) }, { rotate: "-9deg" }],
  }));
  return (
    <Animated.View aria-hidden style={down}>
      <Svg width={size} height={size} viewBox="0 0 68 68">
        <Path d={WAX} fill={colors.red} />
        <Circle cx={34} cy={34} r={21.5} fill="none" stroke={colors.paper} strokeWidth={1.6} />
        <Path
          d="M25 35L31.500 41.500L44 27.500"
          fill="none"
          stroke={colors.paper}
          strokeWidth={4}
        />
      </Svg>
    </Animated.View>
  );
}
