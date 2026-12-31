import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type RoundProps = { icon: LucideIcon; label: string; onPress: () => void };

export function RoundButton({ icon: Icon, label, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.6 }]}
    >
      <Icon size={22} strokeWidth={1.8} color={colors.oxblood} />
    </Pressable>
  );
}

type ButtonProps = {
  word: string;
  look?: "full" | "line" | "bare";
  off?: boolean;
  onPress: () => void;
};

export function BigButton({ word, look = "full", off = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        off ? styles.off : styles[look],
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.word, look === "full" && !off && { color: colors.chalk }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.chalk,
    borderRadius: 24,
  },
  button: {
    minHeight: 58,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 29,
  },
  full: { backgroundColor: colors.oxblood },
  line: { borderWidth: 1.5, borderColor: colors.oxblood },
  bare: {},
  off: { backgroundColor: colors.blush },
  word: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    textAlign: "center",
    color: colors.oxblood,
  },
});
