import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Button({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.freshDeep }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

type BarProps = { title: string; color: string; onBack: () => void };
export function Bar({ title, color, onBack }: BarProps) {
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={25} strokeWidth={2.2} color={color} />
      </Pressable>
      <Text maxFontSizeMultiplier={1.2} style={[styles.title, { color }]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.fresh,
    borderRadius: 14,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    textAlign: "center",
    color: colors.ink,
  },
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20 },
  back: { width: 44, height: 48, justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 17 },
});
