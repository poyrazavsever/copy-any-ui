import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type RoundProps = {
  icon: LucideIcon;
  label: string;
  size?: number;
  look?: "white" | "coral";
  off?: boolean;
  onPress: () => void;
};

export function Round({ icon: Icon, label, size = 52, look = "white", off, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.round,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors[look] },
        off && { opacity: 0.4 },
        pressed && styles.pressed,
      ]}
    >
      <Icon size={size * 0.44} strokeWidth={2.5} color={colors.blue} />
    </Pressable>
  );
}

type PillProps = {
  text: string;
  look?: "white" | "coral";
  label?: string;
  off?: boolean;
  onPress: () => void;
};

export function Pill({ text, look = "white", label, off, onPress }: PillProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: colors[look] },
        off && { opacity: 0.5 },
        pressed && styles.pressed,
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.pillText}>
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: { alignItems: "center", justifyContent: "center" },
  pressed: { transform: [{ scale: 0.95 }] },
  pill: {
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  pillText: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.blue },
});
