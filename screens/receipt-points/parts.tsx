import { ArrowLeft, ScanLine } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { label: string; scan?: boolean; onPress: () => void };

export function MainButton({ label, scan = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      {scan && <ScanLine size={22} strokeWidth={2.4} color={colors.white} />}
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} strokeWidth={2.6} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 24,
    backgroundColor: colors.ink,
    borderRadius: 30,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, color: colors.white },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
});
