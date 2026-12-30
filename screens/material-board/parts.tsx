import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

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
        style={[styles.word, { color: quiet ? colors.ink : colors.onInk }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Back({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}
    >
      <ArrowLeft size={22} strokeWidth={2} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    backgroundColor: colors.ink,
    borderRadius: 28,
  },
  quiet: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: colors.ink },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.table,
    borderRadius: 24,
  },
});
