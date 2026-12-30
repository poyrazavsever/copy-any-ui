import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";

type Props = { icon: LucideIcon; label: string; color: string; onPress: () => void };

/** A bare icon with room for a thumb. */
export function IconButton({ icon: Icon, label, color, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.5 }]}
    >
      <Icon size={27} strokeWidth={2.2} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
