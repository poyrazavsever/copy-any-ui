import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";

type BackProps = { color: string; onPress: () => void };
export function Back({ color, onPress }: BackProps) {
  return (
    <Pressable
      role="button"
      aria-label="Back to the day"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={28} strokeWidth={2.2} color={color} />
    </Pressable>
  );
}

type StepProps = {
  more?: boolean;
  label: string;
  off: boolean;
  color: string;
  ground: string;
  onPress: () => void;
};
export function Step({ more, label, off, color, ground, onPress }: StepProps) {
  const Icon = more ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.step,
        { backgroundColor: ground },
        (pressed || off) && { opacity: 0.45 },
      ]}
    >
      <Icon size={22} strokeWidth={2.6} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: 48, height: 48, justifyContent: "center" },
  step: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
