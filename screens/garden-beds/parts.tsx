import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && { backgroundColor: colors.greenDeep },
        off && { backgroundColor: colors.cool },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, off && { color: colors.muted }]}>
        {word}
      </Text>
    </Pressable>
  );
}

type RoundProps = { label: string; icon: LucideIcon; off?: boolean; onPress: () => void };

export function Round({ label, icon: Icon, off = false, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.round,
        pressed && { backgroundColor: colors.coolDeep },
        off && { opacity: 0.4 },
      ]}
    >
      <Icon size={23} strokeWidth={2.6} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.green,
    borderRadius: 22,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    textAlign: "center",
    color: colors.white,
  },
  round: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cool,
    borderRadius: 24,
  },
});
