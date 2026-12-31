import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors } from "./theme";

/** Somebody is typing. */
export function Dots() {
  const still = useReducedMotion();
  const beat = useSharedValue(0);

  useEffect(() => {
    if (!still) beat.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1));
    return () => cancelAnimation(beat);
  }, [still, beat]);

  return (
    <Animated.View entering={still ? undefined : FadeIn.duration(160)} style={styles.box}>
      {[0, 1, 2].map((index) => (
        <Dot key={index} index={index} beat={beat} />
      ))}
    </Animated.View>
  );
}

function Dot({ index, beat }: { index: number; beat: SharedValue<number> }) {
  const hop = useAnimatedStyle(() => {
    const at = (beat.get() - index * 0.14 + 1) % 1;
    const up = at < 0.45 ? Math.sin((at / 0.45) * Math.PI) : 0;
    return { transform: [{ translateY: -5 * up }] };
  });
  return <Animated.View style={[styles.dot, hop]} />;
}

const styles = StyleSheet.create({
  box: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 44,
    marginTop: 14,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderBottomLeftRadius: 6,
    backgroundColor: colors.white,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.tealSoft },
});
