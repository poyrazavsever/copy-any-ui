import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { label: string; look?: "forest" | "mist" | "line"; onPress: () => void };

export function Button({ label, look = "forest", onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[look], pressed && { opacity: 0.8 }]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.word, look === "mist" && { color: colors.ink }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
  forest: { backgroundColor: colors.forest },
  mist: { backgroundColor: colors.mist },
  line: { borderWidth: 1.5, borderColor: colors.onForestMuted },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onForest },
});
