import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

/** The one big action of a page, always in reach under the scrolling part. */
export function Foot({ word, onPress }: { word: string; onPress: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <Pressable
        role="button"
        onPress={onPress}
        style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.reedDown }]}
      >
        <Text maxFontSizeMultiplier={1.2} style={styles.word}>
          {word}
        </Text>
      </Pressable>
    </View>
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
      <ArrowLeft size={26} strokeWidth={2.4} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  foot: { paddingTop: 10, paddingHorizontal: 20 },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.reed,
    borderRadius: 6,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    textAlign: "center",
    color: colors.ink,
  },
  back: { width: 48, height: 48, justifyContent: "center" },
});
