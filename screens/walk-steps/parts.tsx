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
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.6 }]}
    >
      <Icon size={24} strokeWidth={2.2} color={colors.ink} />
    </Pressable>
  );
}

type ButtonProps = { label: string; icon?: LucideIcon; dark?: boolean; onPress: () => void };

export function Button({ label, icon: Icon, dark, onPress }: ButtonProps) {
  const color = dark ? colors.path : colors.ink;
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        dark && { backgroundColor: colors.forest },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {Icon && <Icon size={22} strokeWidth={2.4} color={color} />}
      <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.path,
  },
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: colors.path,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 19 },
});
