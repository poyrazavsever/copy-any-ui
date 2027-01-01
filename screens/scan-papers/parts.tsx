import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = {
  word: string;
  /** Takes the most room: the button that goes on. */
  wide?: boolean;
  dark?: boolean;
  off?: boolean;
  onPress: () => void;
};

export function Button({ word, wide, dark, off, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        wide && styles.wide,
        dark && { backgroundColor: colors.table },
        off && { backgroundColor: colors.deskDark },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.word, off && { color: colors.muted }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.green,
    borderRadius: 6,
  },
  wide: { flex: 2 },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: "#FFFFFF" },
});
