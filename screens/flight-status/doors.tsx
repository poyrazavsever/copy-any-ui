import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { NEXT } from "./data";
import { colors, fonts, tight } from "./theme";

/** The front of the arrivals hall. Only your door opens. */
export function Doors({ height }: { height: number }) {
  const still = useReducedMotion();
  const open = useSharedValue(still ? 1 : 0.6);
  useEffect(() => {
    if (!still) {
      open.set(
        withDelay(350, withTiming(1, { duration: 900, easing: Easing.inOut(Easing.cubic) })),
      );
    }
  }, [still, open]);
  const left = useAnimatedStyle(() => ({ transform: [{ translateX: `${-open.get() * 82}%` }] }));
  const right = useAnimatedStyle(() => ({ transform: [{ translateX: `${open.get() * 82}%` }] }));

  return (
    <View role="img" aria-label={`Arrivals, door ${NEXT.door}`} style={[styles.hall, { height }]}>
      {["1", "2", "3"].map((door) => {
        const mine = door === NEXT.door;
        return (
          <View key={door} style={[styles.door, mine && styles.mine]}>
            {mine && (
              <Text maxFontSizeMultiplier={1} style={[styles.number, { fontSize: height * 0.56 }]}>
                {door}
              </Text>
            )}
            <Animated.View style={[styles.glass, { left: 0 }, mine && left]} />
            <Animated.View style={[styles.glass, { right: 0 }, mine && right]} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  hall: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 24,
    paddingHorizontal: 20,
    backgroundColor: colors.navy,
  },
  door: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: colors.navy,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  mine: { flex: 2.1, backgroundColor: colors.cloud },
  number: { ...tight, fontFamily: fonts.strong, letterSpacing: -4, color: colors.navy },
  glass: { position: "absolute", top: 0, bottom: 0, width: "49%", backgroundColor: "#5E7FA3" },
});
