import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = { label: string; look?: "red" | "white" | "line"; onPress: () => void };

/** Tall on purpose: it has to work with a wet thumb. */
export function Action({ label, look = "red", onPress }: Props) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, styles[look], pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.text, look === "white" && { color: colors.ink }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    minHeight: 66,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 22,
  },
  red: { backgroundColor: colors.red },
  white: { backgroundColor: colors.white },
  line: { borderWidth: 2, borderColor: colors.onInk },
  pressed: { transform: [{ scale: 0.97 }] },
  text: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
});
