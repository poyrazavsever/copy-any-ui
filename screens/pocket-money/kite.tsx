import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

/** How far it can climb, as a part of its own height. */
const RISE = 0.24;

/** The wish itself. It stands higher the more is saved, and jumps when a coin lands. */
export function Kite({ part, room }: { part: number; room: number }) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const tall = Math.max(room - insets.top, 190) / (1 + RISE);
  const low = (1 - part) * tall * RISE;
  const y = useSharedValue(low);
  const turn = useSharedValue(0);

  useEffect(() => {
    if (still) {
      y.set(low);
      return;
    }
    if (Math.abs(y.get() - low) < 1) return;
    y.set(withSpring(low, { stiffness: 60, damping: 9 }));
    turn.set(
      withSequence(withTiming(7, { duration: 180 }), withSpring(0, { stiffness: 50, damping: 5 })),
    );
  }, [low, still, y, turn]);

  const fly = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() }, { rotate: `${turn.get()}deg` }],
  }));

  return (
    <Animated.View
      aria-hidden
      style={[styles.kite, { top: insets.top + 6, width: tall * 0.9, height: tall }, fly]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 240 266">
        <Path
          d="M92 190C72 208 98 226 76 240S40 236 18 260"
          stroke={colors.white}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
        <Path d="M87 214l-24-6 8 23ZM87 214l21 10-4-23Z" fill={colors.gold} />
        <Path d="M172 8 228 92 92 190 84 62Z" fill={colors.red} />
        <Path d="M172 8 228 92 139 91Z" fill={colors.white} />
        <Path d="M84 62 139 91 92 190Z" fill={colors.gold} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ kite: { position: "absolute", right: 4 } });
