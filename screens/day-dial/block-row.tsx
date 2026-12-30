import { useEffect } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { type Block, clock } from "./data";
import { colors, fonts, tight } from "./theme";

/** Points for one hour, so that half an hour is still a full touch target. */
export const HOUR = 96;

/** One block, as tall as its time. A `fresh` one grows into its place. */
export function BlockRow({
  block,
  fresh,
  onPress,
}: {
  block: Block;
  fresh: boolean;
  onPress: () => void;
}) {
  const still = useReducedMotion();
  const grown = useSharedValue(fresh && !still ? 0 : 1);
  const tall = ((block.to - block.from) / 60) * HOUR - 4;
  const dark = block.tone === "dark";
  const time = `${clock(block.from)} to ${clock(block.to)}`;

  useEffect(() => {
    grown.set(withDelay(180, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })));
  }, [grown]);
  const grow = useAnimatedStyle(() => ({ height: Math.max(0.01, grown.get() * tall) }));

  return (
    <Animated.View
      style={[
        styles.block,
        { top: (block.from / 60) * HOUR + 22, backgroundColor: colors[TONES[block.tone]] },
        grow,
      ]}
    >
      <Pressable
        role="button"
        aria-label={`${block.name}, ${time}. Change`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.press,
          { height: tall },
          tall < 60 && styles.oneLine,
          pressed && { opacity: 0.6 },
        ]}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[styles.name, dark && { color: colors.onDark }]}
        >
          {block.name}
        </Text>
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.time, dark && { color: colors.onDarkMuted }]}
        >
          {tall < 60 ? clock(block.from) : time}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const TONES = { white: "white", blush: "blush", dark: "aubergine" } as const;

const styles = StyleSheet.create({
  block: { position: "absolute", left: 72, right: 16, overflow: "hidden", borderRadius: 18 },
  press: { paddingHorizontal: 18, paddingTop: 13, gap: 3 },
  oneLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 0,
    gap: 10,
  },
  name: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 23,
    color: colors.aubergine,
  },
  time: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 19, color: colors.muted },
});
