import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; onPress: () => void };

export function IconButton({ icon: Icon, label, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
    >
      <Icon size={25} strokeWidth={2} color={colors.ink} />
    </Pressable>
  );
}

type ButtonProps = { label: string; off?: boolean; onPress: () => void };

export function Button({ label, off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        off && { backgroundColor: colors.soft },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.3}
        style={[styles.label, off && { color: colors.muted }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: colors.ink,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.page },
});
