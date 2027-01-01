import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; quiet?: boolean; onPress: () => void };

export function Button({ word, quiet, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.mist },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, quiet && { color: colors.petrol }]}>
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
      <ArrowLeft size={28} strokeWidth={2.4} color={colors.petrol} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 30,
    backgroundColor: colors.copper,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.white },
  back: { width: 48, height: 48, justifyContent: "center" },
});
