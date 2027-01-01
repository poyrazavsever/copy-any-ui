import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Button({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.orangeDeep }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.8 }]}
    >
      <ArrowLeft size={24} strokeWidth={2.6} color={colors.pine} />
    </Pressable>
  );
}

type ToggleProps = { word: string; icon: LucideIcon; on: boolean; onPress: () => void };

export function Toggle({ word, icon: Icon, on, onPress }: ToggleProps) {
  const color = on ? colors.paper : colors.pine;
  return (
    <Pressable
      role="switch"
      aria-checked={on}
      onPress={onPress}
      style={[styles.toggle, on && { backgroundColor: colors.pine }]}
    >
      <Icon size={19} strokeWidth={2.4} color={color} />
      <Text maxFontSizeMultiplier={1.15} style={[styles.toggleWord, { color }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.orange,
    borderRadius: 6,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    textAlign: "center",
    color: colors.pine,
  },
  back: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    borderRadius: 6,
  },
  toggle: {
    flexGrow: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 10,
    backgroundColor: colors.paper,
    borderRadius: 6,
  },
  toggleWord: { ...tight, fontFamily: fonts.strong, fontSize: 17 },
});
