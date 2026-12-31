import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; ground?: string; onPress: () => void };

export function IconButton({ icon: Icon, label, ground, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        ground !== undefined && { backgroundColor: ground },
        pressed && { opacity: 0.5 },
      ]}
    >
      <Icon size={24} strokeWidth={1.9} color={colors.ink} />
    </Pressable>
  );
}

type ButtonProps = { label: string; off?: boolean; light?: boolean; onPress: () => void };

export function Button({ label, off, light, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        light && { backgroundColor: colors.chalk },
        off && styles.off,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.word, light && { color: colors.moss }, off && { color: colors.muted }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.moss,
  },
  off: { backgroundColor: "rgba(38,48,26,0.08)" },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.white },
});
