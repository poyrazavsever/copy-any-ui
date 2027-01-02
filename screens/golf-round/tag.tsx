import { StyleSheet, Text } from "react-native";
import Animated, { type useAnimatedStyle } from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

/** Room for the widest label, so it can be centred without measuring. */
export const TAG = 120;

type TagProps = { metres: number; style: ReturnType<typeof useAnimatedStyle>; off?: boolean };

/** Metres on a white label in the middle of a line. */
export function Tag({ metres, style, off }: TagProps) {
  return (
    <Animated.View aria-hidden style={[styles.tag, style, off && { opacity: 0 }]}>
      <Text maxFontSizeMultiplier={1.1} style={styles.metres}>
        {metres}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tag: {
    position: "absolute",
    top: 0,
    left: 0,
    width: TAG,
    alignItems: "center",
    pointerEvents: "none",
  },
  metres: {
    ...tight,
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontFamily: fonts.heavy,
    fontSize: 27,
    lineHeight: 32,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
    backgroundColor: colors.white,
    borderRadius: 4,
  },
});
