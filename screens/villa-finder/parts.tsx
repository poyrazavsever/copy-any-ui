import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, RADIUS, tight } from "./theme";

type ButtonProps = { label: string; onPress: () => void; quiet?: boolean };

export function Button({ label, onPress, quiet = false }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, quiet && styles.quiet, pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={1.25}
        style={[styles.word, { color: quiet ? colors.words : colors.onClay }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type RoundProps = {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  /** For a button that stays on, like a heart. */
  on?: boolean;
};

/** A round button that stays readable on any photo. */
export function Round({ label, icon: Icon, onPress, on }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-pressed={on}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}
    >
      <Icon
        size={22}
        strokeWidth={2}
        color={on ? colors.clay : colors.words}
        fill={on ? colors.clay : "none"}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    backgroundColor: colors.clay,
    borderRadius: RADIUS,
  },
  quiet: { backgroundColor: colors.raised },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  round: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.veil,
    borderRadius: 24,
  },
});
