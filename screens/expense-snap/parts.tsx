import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; look?: "violet" | "yellow" | "line"; onPress: () => void };

export function Button({ word, look = "violet", onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[look], pressed && { opacity: 0.8 }]}
    >
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.word, look === "yellow" && { color: colors.ink }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={24} strokeWidth={2} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 4,
  },
  violet: { backgroundColor: colors.violet },
  yellow: { backgroundColor: colors.yellow },
  line: { flexGrow: 0, borderWidth: 1.5, borderColor: colors.thread },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.white },
  back: { width: 48, height: 48, justifyContent: "center" },
});
