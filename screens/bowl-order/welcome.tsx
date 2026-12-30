import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DISHES } from "./data";
import { Plate } from "./parts";
import { colors, fonts, tight } from "./theme";

export function Welcome({ onStart }: { onStart: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.152, height * 0.082);
  const plate = Math.min(width * 1.16, height * 0.48);

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 20, paddingBottom: Math.max(insets.bottom, 16) + 8 },
      ]}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.title, { fontSize: title, lineHeight: title * 1.06 }]}
      >
        {"Lunch is\nin the bowl"}
      </Text>

      <View style={styles.stage}>
        <RollingPlate size={plate} left={width - plate * 0.84} />
      </View>

      <Text style={styles.note}>Four bowls, made when you order.</Text>
      <Pressable
        role="button"
        onPress={onStart}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.word}>
          See the menu
        </Text>
      </Pressable>
    </View>
  );
}

/** Rolls in from the right edge. It turns exactly as far as it travels, so it never seems to slide. */
function RollingPlate({ size, left }: { size: number; left: number }) {
  const still = useReducedMotion();
  // The rim already shows on the first frame.
  const away = useSharedValue(still ? 0 : size * 0.62);

  useEffect(() => {
    away.set(still ? 0 : withTiming(0, { duration: 1300, easing: Easing.out(Easing.cubic) }));
  }, [still, away]);

  const roll = useAnimatedStyle(() => ({
    transform: [{ translateX: away.get() }, { rotate: `${away.get() / (size / 2)}rad` }],
  }));
  return (
    <Animated.View style={[{ width: size, height: size, marginLeft: left }, roll]}>
      <Plate dish={DISHES[0]} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24, overflow: "hidden", backgroundColor: colors.leaf },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1, color: colors.onLeaf },
  stage: { flex: 1, justifyContent: "center", marginHorizontal: -24 },
  note: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onLeafMuted,
  },
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    paddingVertical: 12,
    backgroundColor: colors.cream,
    borderRadius: 30,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.leaf },
});
