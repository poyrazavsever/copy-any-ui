import type { LucideIcon } from "lucide-react-native";
import { type ReactNode, useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type IconButtonProps = {
  Icon: LucideIcon;
  label: string;
  color: string;
  disabled?: boolean;
  onPress: () => void;
};

export function IconButton({ Icon, label, color, disabled, onPress }: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        pressed && { opacity: 0.5 },
        disabled && { opacity: 0.35 },
      ]}
    >
      <Icon size={28} strokeWidth={2.5} color={color} />
    </Pressable>
  );
}

/** A page fades in over its own colour. Give it the page name as `key`. */
export function PageFade({ first, children }: { first: boolean; children: ReactNode }) {
  const still = useReducedMotion();
  const seen = useSharedValue(first || still ? 1 : 0);
  useEffect(() => {
    seen.set(still ? 1 : withTiming(1, { duration: 240 }));
  }, [still, seen]);
  const fade = useAnimatedStyle(() => ({ opacity: seen.get() }));
  return <Animated.View style={[styles.fill, fade]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
