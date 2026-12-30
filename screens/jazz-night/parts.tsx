import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";
import { colors } from "./theme";

/** Square back button; it lies on photos, so it brings its own ground. */
export function Back({ label, top, onPress }: { label: string; top: number; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.back, { top }, pressed && { opacity: 0.7 }]}
    >
      <ArrowLeft size={24} color={colors.cream} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: {
    position: "absolute",
    left: 20,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.oxblood,
  },
});
