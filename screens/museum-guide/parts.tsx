import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { fonts, type Paint, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; paint: Paint; onPress: () => void };

export function IconButton({ icon: Icon, label, paint, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.6 }]}
    >
      <Icon size={26} strokeWidth={1.8} color={paint.ink} />
    </Pressable>
  );
}

type ButtonProps = { label: string; icon: LucideIcon; paint: Paint; onPress: () => void };

/** The one thing to do on a page: the wall turned inside out. */
export function Button({ label, icon: Icon, paint, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: paint.ink },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color: paint.wall }]}>
        {label}
      </Text>
      <Icon size={24} strokeWidth={2} color={paint.wall} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 22,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 18 },
});
