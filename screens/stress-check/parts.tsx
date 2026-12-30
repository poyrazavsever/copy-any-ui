import { Pressable, StyleSheet, Text } from "react-native";
import { interpolateColor } from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

/** The ground goes from cool to warm sand as the level climbs. */
export function groundAt(level: number) {
  "worklet";
  return interpolateColor(level, [1, 5, 10], [colors.calm, colors.sand, colors.warm]);
}

type ButtonProps = { label: string; look: "coral" | "deep" | "line"; onPress: () => void };

/** The one button shape of the app: a full pill. */
export function PillButton({ label, look, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.pill, styles[look], pressed && { opacity: 0.8 }]}
    >
      <Text
        maxFontSizeMultiplier={1.4}
        style={[styles.word, look === "deep" && { color: colors.onDeep }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 58,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 29,
  },
  coral: { backgroundColor: colors.coral },
  deep: { backgroundColor: colors.deep },
  line: { borderWidth: 1.5, borderColor: colors.ink },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
});
