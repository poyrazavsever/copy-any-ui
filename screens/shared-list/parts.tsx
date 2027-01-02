import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NAMES, type Who } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = {
  word: string;
  label?: string;
  disabled?: boolean;
  quiet?: boolean;
  onPress: () => void;
};

/** The one red button of a page, or its quiet way out. */
export function Button({ word, label, disabled, quiet, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label ?? word}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.pale },
        pressed && { opacity: 0.85 },
        disabled && { opacity: 0.4 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, quiet && { color: colors.ink }]}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back to the list"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={28} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

/** A person as one letter. Hollow means: not this one. */
export function Letter({ who, size, on = true }: { who: Who; size: number; on?: boolean }) {
  const color = who === "nell" ? colors.tomato : colors.spinach;
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View
      aria-hidden
      style={[
        styles.letter,
        round,
        on ? { backgroundColor: color, borderColor: colors.white } : { borderColor: colors.line },
      ]}
    >
      <Text
        allowFontScaling={false}
        style={[styles.name, { fontSize: size * 0.5, color: on ? colors.white : colors.muted }]}
      >
        {NAMES[who][0]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    borderRadius: 29,
    backgroundColor: colors.tomato,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.white },
  back: { width: 48, height: 48, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  letter: { alignItems: "center", justifyContent: "center", borderWidth: 2 },
  name: { ...tight, fontFamily: fonts.bold },
});
