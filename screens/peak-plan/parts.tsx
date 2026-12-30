import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ActionProps = { label: string; quiet?: boolean; onPress: () => void };

/** The wide orange button; quiet once its job is done. */
export function Action({ label, quiet, onPress }: ActionProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, quiet && styles.quiet, pressed && { opacity: 0.85 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, quiet && { color: colors.snow }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    minHeight: 60,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
  },
  quiet: { backgroundColor: colors.slateLight },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.onOrange },
});
