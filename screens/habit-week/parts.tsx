import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type RoundProps = {
  icon: LucideIcon;
  label: string;
  ground?: string;
  onPress: () => void;
};

export function RoundButton({
  icon: Icon,
  label,
  ground = "rgba(11, 46, 35, 0.1)",
  onPress,
}: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.round,
        { backgroundColor: ground },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon size={24} strokeWidth={2.6} color={colors.ink} />
    </Pressable>
  );
}

type ButtonProps = { word: string; off?: boolean; quiet?: boolean; onPress: () => void };

export function BigButton({ word, off = false, quiet = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && styles.quiet,
        off && styles.off,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.word, { color: off || quiet ? colors.ink : colors.cream }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
  },
  button: {
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.ink,
    borderRadius: 31,
  },
  quiet: { borderWidth: 2.5, borderColor: colors.ink, backgroundColor: "transparent" },
  off: { backgroundColor: "rgba(11, 46, 35, 0.14)" },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, textAlign: "center" },
});
