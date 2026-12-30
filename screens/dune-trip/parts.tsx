import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type PillProps = { label: string; light?: boolean; onPress: () => void };

/** The one wide button of each page. */
export function Pill({ label, light, onPress }: PillProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        light && { backgroundColor: colors.cream },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.pillWord, light && { color: colors.rustDeep }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type RoundProps = {
  label: string;
  icon: LucideIcon;
  color?: string;
  off?: boolean;
  onPress: () => void;
};

export function Round({ label, icon: Icon, color = colors.ink, off, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.round, (off || pressed) && { opacity: 0.35 }]}
    >
      <Icon size={26} strokeWidth={1.7} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 60,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.rust,
    borderRadius: 30,
  },
  pillWord: { ...tight, fontFamily: fonts.medium, fontSize: 19, color: colors.cream },
  round: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
