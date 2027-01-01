import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

const LOOKS = {
  forest: [colors.forest, colors.white],
  apricot: [colors.apricot, colors.forest],
  fog: [colors.fog, colors.forest],
  clear: ["transparent", colors.white],
} as const;

type ButtonProps = {
  word: string;
  look?: keyof typeof LOOKS;
  off?: boolean;
  onPress: () => void;
};

export function Button({ word, look = "forest", off, onPress }: ButtonProps) {
  const [ground, words] = LOOKS[look];
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: off ? colors.dusk : ground },
        look === "clear" && styles.outline,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.word, { color: off ? colors.muted : words }]}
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
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
    >
      <ArrowLeft size={22} strokeWidth={2.2} color={colors.forest} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  outline: { borderWidth: 1.5, borderColor: colors.onForest },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 16 },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 16,
  },
});
