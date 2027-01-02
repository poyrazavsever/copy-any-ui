import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { sizeIn, type Thing } from "./sizes";
import { colors, fonts, tight } from "./theme";
import { ThingArt, widthOf } from "./things";

const LABEL = 30;
const BAR = 44;

/** A thing and the baby's length side by side, in the same scale. The green grows with the week. */
export function Measure({ week, height }: { week: number; height: number }) {
  const still = useReducedMotion();
  const { thing, part, label } = sizeIn(week);
  const tall = height * part;
  const grown = useSharedValue(tall);

  useEffect(() => {
    grown.set(still ? tall : withSpring(tall, { stiffness: 190, damping: 22 }));
  }, [tall, still, grown]);

  // The bar moves as a whole behind a window, so its round top never gets squashed.
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: height - grown.get() }] }));

  return (
    <View aria-hidden style={[styles.both, { height }]}>
      {thing && <Entering key={thing.id} thing={thing.id} height={height} />}
      <View style={[styles.window, { height: height + LABEL, marginTop: -LABEL }]}>
        <Animated.View style={[styles.bar, { height: height + LABEL }, rise]}>
          <Text maxFontSizeMultiplier={1} style={styles.label}>
            {label}
          </Text>
          <View style={styles.green} />
        </Animated.View>
      </View>
    </View>
  );
}

function Entering({ thing, height }: { thing: Thing; height: number }) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);
  const come = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateY: (1 - at.get()) * 24 }],
  }));
  return (
    <Animated.View style={[{ width: widthOf(thing, height) }, come]}>
      <ThingArt thing={thing} height={height} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  both: {
    position: "absolute",
    top: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
  },
  window: { width: 54, overflow: "hidden" },
  bar: { alignItems: "center" },
  label: {
    ...tight,
    height: LABEL,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.plum,
  },
  green: {
    flex: 1,
    width: BAR,
    borderTopLeftRadius: BAR / 2,
    borderTopRightRadius: BAR / 2,
    backgroundColor: colors.green,
  },
});
