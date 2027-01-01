import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.clayDeep }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

type IconProps = {
  icon: LucideIcon;
  label: string;
  color: string;
  ground?: string;
  size?: number;
  off?: boolean;
  onPress: () => void;
};

export function IconButton(props: IconProps) {
  const { icon: Icon, label, color, ground, size = 48, off, onPress } = props;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        { width: size, height: size, backgroundColor: ground },
        off && { opacity: 0.35 },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon size={size > 60 ? 30 : 25} strokeWidth={1.5} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    backgroundColor: colors.clay,
  },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  icon: { alignItems: "center", justifyContent: "center" },
});
