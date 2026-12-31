import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type MainProps = { label: string; dark?: boolean; off?: boolean; onPress: () => void };

/** The main button: square corners, amber on light pages and graphite on the amber one. */
export function Main({ label, dark, off, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        dark && { backgroundColor: colors.graphite },
        off && { backgroundColor: colors.line },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.word, dark && { color: colors.onGraphite }, off && { color: colors.muted }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  main: {
    minHeight: 60,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.amber,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
});
