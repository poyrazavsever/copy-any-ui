import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; off?: boolean; onPress: () => void };

export function IconButton({ icon: Icon, label, off, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, (pressed || off) && { opacity: off ? 0.35 : 0.6 }]}
    >
      <Icon size={25} strokeWidth={2.2} color={colors.ink} />
    </Pressable>
  );
}

type ButtonProps = { label: string; icon?: LucideIcon; quiet?: boolean; onPress: () => void };

export function Button({ label, icon: Icon, quiet, onPress }: ButtonProps) {
  const color = quiet ? colors.ink : colors.card;
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.card },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {Icon && <Icon size={22} strokeWidth={2.6} color={color} />}
      <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    flex: 1,
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 31,
    backgroundColor: colors.blue,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 18 },
});
